<?php

namespace App\Http\Controllers;


use App\Models\JobType;
use App\Models\JobTypeProcedure;
use App\Models\JobOrderProcedureProgress;
use App\Models\RepairJob;
use App\Models\RepairRequest;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RepairJobController extends Controller
{
    /**
     * Display the assign jobs page.
     */
    public function index()
    {
        $repairJobs = RepairJob::with(['vehicle', 'users', 'user'])->get();
        $vehicles = Vehicle::all();
        $jobTypes = JobType::with('category')->where('status', 'active')->get();
        $workers = User::all();
        $customerRequests = RepairRequest::with(['vehicle'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($request) {
                $request->job_types = $request->jobTypes()->get();
                return $request;
            });

        return Inertia::render('AssignJobsPage', [
            'repairJobs' => $repairJobs,
            'vehicles' => $vehicles,
            'jobTypes' => $jobTypes,
            'workers' => $workers,
            'customerRequests' => $customerRequests,
        ]);
    }

    /**
     * Store a newly created repair job in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'vehicle_id' => 'required|exists:vehicles,id',
            'job_type_ids' => 'required|array|min:1',
            'job_type_ids.*' => 'exists:job_types,id',
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
            'source_type' => 'required|string|max:255',
            'status' => 'required|string|max:255',
            'notes' => 'nullable|string',
            'repair_request_id' => 'nullable|exists:repair_requests,id',
        ]);

        $repairJob = RepairJob::create([
            'vehicle_id' => $validated['vehicle_id'],
            'job_type_id' => $validated['job_type_ids'],
            'user_id' => $validated['user_ids'][0] ?? null,
            'source_type' => $validated['source_type'],
            'status' => $validated['status'],
            'notes' => $validated['notes'],
            'repair_request_id' => $validated['repair_request_id'] ?? null,
        ]);

        $repairJob->users()->sync($validated['user_ids']);

        if (isset($validated['repair_request_id'])) {
            $repairRequest = \App\Models\RepairRequest::find($validated['repair_request_id']);
            if ($repairRequest) {
                $repairRequest->status = 'assigned';
                $repairRequest->save();
            }
        }

        // Set assigned_at timestamp if status is assigned or higher
        if (in_array($validated['status'], ['assigned', 'accepted', 'in_progress', 'completed'])) {
            $repairJob->assigned_at = now();
            $repairJob->save();
        }

        // Set accepted_at timestamp if status is accepted or higher
        if (in_array($validated['status'], ['accepted', 'in_progress', 'completed'])) {
            $repairJob->accepted_at = now();
            $repairJob->save();
        }

        // Set started_at timestamp if status is in_progress or completed
        if (in_array($validated['status'], ['in_progress', 'completed'])) {
            $repairJob->started_at = now();
            $repairJob->save();
        }

        // Set completed_at timestamp if status is completed
        if ($validated['status'] === 'completed') {
            $repairJob->completed_at = now();
            $repairJob->save();
        }

        return redirect()->back();
    }

    /**
     * Update the specified repair job in storage.
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|string|max:255',
        ]);

        $repairJob = RepairJob::findOrFail($id);
        $repairJob->status = $validated['status'];

        // Update timestamps based on status change
        if (in_array($validated['status'], ['assigned', 'accepted', 'in_progress', 'completed']) && !$repairJob->assigned_at) {
            $repairJob->assigned_at = now();
        }

        if (in_array($validated['status'], ['accepted', 'in_progress', 'completed']) && !$repairJob->accepted_at) {
            $repairJob->accepted_at = now();
        }

        if (in_array($validated['status'], ['in_progress', 'completed']) && !$repairJob->started_at) {
            $repairJob->started_at = now();
        }

        if ($validated['status'] === 'completed' && !$repairJob->completed_at) {
            $repairJob->completed_at = now();
        }

        $repairJob->save();

        return redirect()->back();
    }

    /**
     * Remove the specified repair job from storage.
     */
    public function destroy($id)
    {
        $repairJob = RepairJob::findOrFail($id);
        $repairJob->delete();
        return redirect()->back();
    }

    /**
     * Show the job flow timeline for a specific repair job.
     */
    public function showFlow($id)
    {
        $repairJob = RepairJob::with(['vehicle', 'users', 'user', 'procedureProgress.jobTypeProcedure', 'procedureProgress.user'])
            ->findOrFail($id);

        // Get all job types for this repair job
        $jobTypeIds = $repairJob->job_type_id;

        // Get all procedures for these job types, ordered by step
        $allProcedures = JobTypeProcedure::whereIn('job_type_id', $jobTypeIds)
            ->orderBy('step')
            ->get()
            ->groupBy('job_type_id');

        // Get existing progress records
        $existingProgress = $repairJob->procedureProgress->keyBy('job_type_procedure_id');

        // Build the timeline data
        $timelineData = [];
        foreach ($jobTypeIds as $jobTypeId) {
            $jobType = JobType::find($jobTypeId);
            if (!$jobType) continue;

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
                }),
            ];
        }

        return Inertia::render('JobFlowTimeline', [
            'repairJob' => $repairJob,
            'timelineData' => $timelineData,
        ]);
    }
}
