<?php

namespace App\Http\Controllers;

use App\Models\JobType;
use App\Models\JobTypeProcedure;
use App\Models\RepairJob;
use App\Models\RepairRequest;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class RepairRequestController extends Controller
{
    /**
     * Display the repair request form with vehicles and job types.
     */
    public function index()
    {
        $vehicles = Vehicle::where('user_id', Auth::id())->get();
        $jobTypes = JobType::with('category')->where('status', 'active')->get();
        $repairRequests = RepairRequest::with(['vehicle', 'invoice', 'repairJobs'])
            ->whereHas('vehicle', function ($query) {
                $query->where('user_id', Auth::id());
            })
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($request) {
                // If there are associated repair jobs, use the status of the first job for display
                if ($request->repairJobs && $request->repairJobs->isNotEmpty()) {
                    $request->status = $request->repairJobs->first()->status;
                }
                return $request;
            });

        return inertia('Customer/RequestRepair', [
            'vehicles' => $vehicles,
            'jobTypes' => $jobTypes,
            'repairRequests' => $repairRequests,
        ]);
    }

    /**
     * Store a newly created repair request in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'job_type_ids' => 'required|array|min:1',
            'job_type_ids.*' => 'exists:job_types,id',
            'description' => 'required|string|max:1000',
        ]);

        // Verify the vehicle belongs to the authenticated user
        $vehicle = Vehicle::where('id', $validated['vehicle_id'])
            ->where('user_id', Auth::id())
            ->firstOrFail();

        // Generate unique request number
        $requestNumber = 'REQ-' . date('Ymd') . '-' . str_pad(mt_rand(1, 999999), 6, '0', STR_PAD_LEFT);

        // Create the repair request
        $repairRequest = RepairRequest::create([
            'customer_vehicle_id' => $vehicle->id,
            'request_number' => $requestNumber,
            'job_type_id' => $validated['job_type_ids'],
            'description' => $validated['description'],
            'status' => 'pending',
        ]);

        // Only create repair jobs when not a JSON payment request
        if (!$request->wantsJson()) {
            // Create repair jobs for each selected job type
            foreach ($validated['job_type_ids'] as $jobTypeId) {
                RepairJob::create([
                    'repair_request_id' => $repairRequest->id,
                    'vehicle_id' => $vehicle->id,
                    'job_type_id' => $jobTypeId,
                    'user_id' => Auth::id(),
                    'source_type' => 'customer_request',
                    'status' => 'pending',
                ]);
            }
        }

        // Check if request expects JSON (from payment page)
        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'repair_request' => $repairRequest,
            ]);
        }

        return back()->with('success', 'Repair request submitted successfully!')->with('repair_request', $repairRequest);
    }

    /**
     * Get repair requests with workflow progress for tracking.
     */
public function track()
{
    $repairRequests = RepairRequest::with([
        'vehicle',
        'repairJobs.vehicle',
        'repairJobs.user',
        'repairJobs.procedureProgress.jobTypeProcedure',
        'repairJobs.procedureProgress.user',
    ])
    ->whereHas('vehicle', function ($query) {
        $query->where('user_id', Auth::id());
    })
    ->orderBy('created_at', 'desc')
    ->get();

    $repairRequests->transform(function ($request) {
$request->repairJobs->transform(function ($job) {

            $jobTypeIds = collect($job->job_type_id ?? [])
                ->map(fn ($id) => (int) $id)
                ->filter()
                ->unique()
                ->values()
                ->all();

            $allProcedures = JobTypeProcedure::whereIn('job_type_id', $jobTypeIds)
                ->orderBy('step')
                ->get()
                ->groupBy('job_type_id');

            $existingProgress = $job->procedureProgress
                ->keyBy('job_type_procedure_id');

            $timelineData = [];

            foreach ($jobTypeIds as $jobTypeId) {

                $jobType = JobType::find($jobTypeId);

                if (!$jobType) {
                    continue;
                }

                $procedures = $allProcedures->get($jobTypeId, collect());

                $timelineData[] = [
                    'job_type' => $jobType,
                    'procedures' => $procedures->map(function ($procedure) use ($existingProgress) {

                        $progress = $existingProgress->get($procedure->id);

                        return [
                            'procedure' => $procedure,
                            'progress' => $progress,
                            'status' => $progress ? $progress->status : 'pending',
                            'started_at' => $progress ? $progress->started_at : null,
                            'completed_at' => $progress ? $progress->completed_at : null,
                            'notes' => $progress ? $progress->notes : null,
                            'worker' => $progress ? $progress->user : null,
                        ];
                    })->values(),
                ];
            }

            $job->timelineData = $timelineData;

            return $job;
        });

        return $request;
    });

    return inertia('Customer/TrackWorkflow', [
        'repairRequests' => $repairRequests,
    ]);
}
}