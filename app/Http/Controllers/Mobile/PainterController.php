<?php

namespace App\Http\Controllers\Mobile;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\InventoryCategory;
use App\Models\InventoryItem;
use App\Models\InventoryRequest;
use App\Models\InventoryTransaction;
use App\Models\JobOrderProcedureProgress;
use App\Models\JobType;
use App\Models\JobTypeProcedure;
use App\Models\RepairJob;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class PainterController extends Controller
{
    /**
     * Get painter's assigned jobs using RepairJob model
     */
  public function getPainterJobs(Request $request)
{
    Log::info('=== PAINTER GET JOBS DEBUG START ===');

    try {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User not authenticated'
            ], 401);
        }

        // Ensure user is painter
        if (strtolower($user->role) !== 'painter') {
            return response()->json([
                'success' => false,
                'message' => 'Access denied. Only painters can access jobs.'
            ], 403);
        }

        $jobs = RepairJob::where('user_id', $user->id)
            ->with([
                'vehicle.user',
                'repairRequest.vehicle.user'
            ])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($repairJob) {

                $repairRequest = $repairJob->repairRequest;

                $vehicle = $repairJob->vehicle
                    ?? ($repairRequest ? $repairRequest->vehicle : null);

                // Handle JSON job_type_id
                $jobTypeIds = $repairJob->job_type_id ?? [];

                // Ensure array
                if (!is_array($jobTypeIds)) {
                    $jobTypeIds = json_decode($jobTypeIds, true) ?? [];
                }

                // Fetch job types
                $jobTypes = JobType::whereIn('id', $jobTypeIds)
                    ->pluck('name')
                    ->toArray();

                return [
                    'id' => $repairJob->id,

                    'customer_name' => $vehicle && $vehicle->user
                        ? ($vehicle->user->name
                            ?? $vehicle->user->username
                            ?? 'Unknown Customer')
                        : 'Unknown Customer',

                    'vehicle_brand' => $vehicle
                        ? ($vehicle->brand ?? 'Unknown')
                        : 'Unknown',

                    'vehicle_model' => $vehicle
                        ? ($vehicle->model ?? 'Unknown')
                        : 'Unknown',

                    'status' => $repairJob->status ?? 'Pending',

                    'due_date' => $repairJob->assigned_at
                        ?? $repairJob->created_at,

                    // Convert array to readable string
                    'job_type' => !empty($jobTypes)
                        ? implode(', ', $jobTypes)
                        : 'General',

                    'job_source' => 'repair_job',

                    'repair_request_id' => $repairJob->repair_request_id,

                    'notes' => $repairJob->notes,

                    'created_at' => $repairJob->created_at,

                    'updated_at' => $repairJob->updated_at,
                ];
            });

        return response()->json([
            'success' => true,
            'jobs' => $jobs,
            'painter' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ]
        ]);

    } catch (\Throwable $e) {

        Log::error('Error getting painter jobs', [
            'message' => $e->getMessage(),
            'line' => $e->getLine(),
            'file' => $e->getFile(),
            'trace' => $e->getTraceAsString(),
        ]);

        return response()->json([
            'success' => false,
            'message' => 'Failed to load jobs',
            'error' => $e->getMessage(),
        ], 500);
    }
}

    /**
     * Get painter profile information
     */
    public function getPainterProfile(Request $request)
    {
        Log::info('=== PAINTER GET PROFILE DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                Log::error('User not authenticated');
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                Log::error('User is not a painter:', ['role' => $user->role]);
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can access profile.'
                ], 403);
            }

            // Get job statistics
            $repairJobs = RepairJob::where('user_id', $user->id);
            $totalJobs = $repairJobs->count();
            $completedJobs = $repairJobs->where('status', 'completed')->count();
            $inProgressJobs = $repairJobs->where('status', 'in_progress')->count();
            $pendingJobs = $repairJobs->where('status', 'pending')->count();

            // Get painter profile data
            $profileData = [
                'id' => $user->id,
                'name' => $user->name ?? $user->username,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone ?? null,
                'role' => $user->role,
                'specialization' => $user->specialization ?? 'General Painting',
                'experience' => $user->experience ?? 'Entry Level',
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
                'job_statistics' => [
                    'total_jobs' => $totalJobs,
                    'completed_jobs' => $completedJobs,
                    'in_progress_jobs' => $inProgressJobs,
                    'pending_jobs' => $pendingJobs,
                    'completion_rate' => $totalJobs > 0 ? round(($completedJobs / $totalJobs) * 100, 1) : 0,
                ],
                'recent_activity' => [
                    'last_job_completed' => $repairJobs->where('status', 'completed')->orderBy('updated_at', 'desc')->first()?->updated_at,
                    'current_jobs_count' => $inProgressJobs,
                    'pending_jobs_count' => $pendingJobs,
                ]
            ];

            Log::info('Painter profile retrieved:', [
                'painter_id' => $user->id,
                'name' => $profileData['name']
            ]);
            Log::info('=== PAINTER GET PROFILE DEBUG END ===');

            return response()->json([
                'success' => true,
                'profile' => $profileData
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting painter profile:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load profile',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Update painter profile information
     */
    public function updatePainterProfile(Request $request)
    {
        Log::info('=== PAINTER UPDATE PROFILE DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                Log::error('User not authenticated');
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                Log::error('User is not a painter:', ['role' => $user->role]);
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can update profile.'
                ], 403);
            }

            // Validate request
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|email|max:255|unique:users,email,' . $user->id,
                'phone' => 'nullable|string|max:20',
                'specialization' => 'nullable|string|max:255',
                'experience' => 'nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                Log::error('Profile update validation failed:', $validator->errors()->toArray());
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Update user profile
            $user->update([
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'specialization' => $request->specialization,
                'experience' => $request->experience,
            ]);

            Log::info('Painter profile updated:', [
                'painter_id' => $user->id,
                'name' => $request->name
            ]);
            Log::info('=== PAINTER UPDATE PROFILE DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'specialization' => $user->specialization,
                    'experience' => $user->experience,
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error updating painter profile:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get job details for painter using RepairJob model
     */
    public function getJobDetails(Request $request, $jobId)
    {
        Log::info('=== PAINTER GET JOB DETAILS DEBUG START ===');
        Log::info('Job ID:', ['job_id' => $jobId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied'
                ], 403);
            }

            // Get job through RepairJob model
            $job = RepairJob::where('id', $jobId)
                ->where('user_id', $user->id)
                ->with(['vehicle', 'repairRequest.vehicle'])
                ->first();

            if (!$job) {
                Log::warning('RepairJob not found:', ['job_id' => $jobId, 'painter_id' => $user->id]);
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            $repairRequest = $job->repairRequest;
            $vehicle = $job->vehicle ?? ($repairRequest ? $repairRequest->vehicle : null);
            
            // Handle JSON job_type_id
            $jobTypeIds = $job->job_type_id ?? [];
            if (!is_array($jobTypeIds)) {
                $jobTypeIds = json_decode($jobTypeIds, true) ?? [];
            }
            
            $jobTypes = JobType::whereIn('id', $jobTypeIds)->get();
            $jobTypeName = $jobTypes->isNotEmpty() ? $jobTypes->first()->name : 'General';

            $jobDetails = [
                'id' => $job->id,
                'customer_name' => $repairRequest && $repairRequest->vehicle ? ($repairRequest->vehicle->user->name ?? $repairRequest->vehicle->user->username ?? 'Unknown Customer') : 'Unknown Customer',
                'vehicle_make' => $vehicle ? ($vehicle->brand ?? 'Unknown') : 'Unknown',
                'vehicle_model' => $vehicle ? ($vehicle->model ?? 'Unknown') : 'Unknown',
                'status' => $job->status ?? 'Pending',
                'due_date' => $job->assigned_at ?? $job->created_at,
                'job_type' => $jobTypeName,
                'job_source' => 'repair_job',
                'repair_request_id' => $job->repair_request_id,
                'notes' => $job->notes,
                'created_at' => $job->created_at,
                'updated_at' => $job->updated_at,
            ];

            Log::info('Job details retrieved:', ['job_id' => $jobId, 'job_source' => $jobDetails['job_source']]);
            Log::info('=== PAINTER GET JOB DETAILS DEBUG END ===');

            return response()->json([
                'success' => true,
                'job' => $jobDetails
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting job details:', [
                'error' => $e->getMessage(),
                'job_id' => $jobId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load job details',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get job details with steps/procedures using RepairJob model
     */
    public function getJobSteps(Request $request, $jobId)
    {
        Log::info('=== PAINTER GET JOB STEPS DEBUG START ===');
        Log::info('Job ID:', ['job_id' => $jobId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can access job steps.'
                ], 403);
            }

            // Get job through RepairJob model
            $job = RepairJob::where('id', $jobId)
                ->where('user_id', $user->id)
                ->with(['vehicle'])
                ->first();
                    
            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            // Check and update job completion status
            $this->checkAndUpdateJobCompletion($job, $user);

            // Get job type for procedures
            $jobTypeIds = $job->job_type_id ?? [];
            if (!is_array($jobTypeIds)) {
                $jobTypeIds = json_decode($jobTypeIds, true) ?? [];
            }

            Log::info('Job type IDs:', ['job_id' => $jobId, 'job_type_ids' => $jobTypeIds]);

            if (empty($jobTypeIds)) {
                return response()->json([
                    'success' => true,
                    'job' => [
                        'id' => $job->id,
                        'status' => $job->status,
                    ],
                    'procedures' => []
                ]);
            }

            // Get all job types
            $jobTypes = JobType::whereIn('id', $jobTypeIds)->get();
            Log::info('Job types found:', ['job_id' => $jobId, 'job_types' => $jobTypes->pluck('name')->toArray()]);

            // Get procedures for all job types
            $allProcedures = collect();
            $proceduresByJobType = [];

            foreach ($jobTypes as $jobType) {
                $procedures = JobTypeProcedure::where('job_type_id', $jobType->id)
                    ->orderBy('step')
                    ->get();

                $proceduresWithProgress = $procedures->map(function ($procedure) use ($job, $jobType) {
                    $progress = JobOrderProcedureProgress::where('repair_job_id', $job->id)
                        ->where('job_type_procedure_id', $procedure->id)
                        ->first();

                    return [
                        'id' => $procedure->id,
                        'step' => $procedure->step,
                        'name' => $procedure->name,
                        'description' => $procedure->description,
                        
                        'job_type_name' => $jobType->name,
                        'job_type_id' => $jobType->id,
                        'is_completed' => $progress ? $progress->is_completed : false,
                        'completed_at' => $progress ? $progress->completed_at : null,
                        'status' => $progress ? $progress->status : null,

                        
                    ];
                });

                $proceduresByJobType[$jobType->name] = $proceduresWithProgress;
                $allProcedures = $allProcedures->concat($proceduresWithProgress);
            }

            Log::info('Job steps retrieved:', [
                'job_id' => $jobId,
                'painter_id' => $user->id,
                'job_type_count' => count($jobTypeIds),
                'job_types' => $jobTypes->pluck('name')->toArray(),
                'total_steps_count' => $allProcedures->count(),
                'steps_by_job_type' => array_map(fn($procedures) => $procedures->count(), $proceduresByJobType)
            ]);
            Log::info('=== PAINTER GET JOB STEPS DEBUG END ===');

            return response()->json([
                'success' => true,
                'job' => [
                    'id' => $job->id,
                    'status' => $job->status,
                ],
                'procedures' => $allProcedures,
                'procedures_by_job_type' => $proceduresByJobType,
                'job_types' => $jobTypes->pluck('name')->toArray()
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting job steps:', [
                'error' => $e->getMessage(),
                'job_id' => $jobId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load job steps',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Check if all procedures are completed and update job status accordingly
     */
    private function checkAndUpdateJobCompletion($job, $user)
    {
        Log::info('=== CHECKING JOB COMPLETION ===');
        
        // Get all procedures assigned to this user for this job
        $allProcedures = JobOrderProcedureProgress::where([
            'repair_job_id' => $job->id,
            'user_id' => $user->id
        ])->get();
        
        if (!$allProcedures) {
            Log::info('No procedures found for job completion check');
            return;
        }
        
        // Check if all procedures are completed or skipped
        $allCompleted = $allProcedures->every(function ($procedure) {
            return in_array($procedure->status, ['completed', 'skipped']);
        });
        
        Log::info('Job completion check:', [
            'job_id' => $job->id,
            'total_procedures' => $allProcedures->count(),
            'completed_procedures' => $allProcedures->where('status', 'completed')->count(),
            'skipped_procedures' => $allProcedures->where('status', 'skipped')->count(),
            'all_completed' => $allCompleted
        ]);
        
        if ($allCompleted && $job->status !== 'completed') {
            // Mark the entire job as completed
            $job->status = 'completed';
            $job->completed_at = now();
            $job->save();
            
            Log::info('Job marked as completed:', [
                'job_id' => $job->id,
                'completed_at' => $job->completed_at
            ]);
            
            // Update vehicle status to Available
            if ($job->vehicle_id) {
                $vehicle = Vehicle::find($job->vehicle_id);
                if ($vehicle) {
                    $vehicle->status = 'Available';
                    $vehicle->save();
                    
                    Log::info('Vehicle status updated to Available:', [
                        'vehicle_id' => $vehicle->id,
                        'job_id' => $job->id,
                        'previous_status' => $vehicle->getOriginal('status'),
                        'new_status' => 'Available'
                    ]);
                }
            }
        }
        
        Log::info('=== JOB COMPLETION CHECK END ===');
    }

    /**
     * Accept a job (handles RepairJob)
     */
    public function acceptJob(Request $request, $jobId)
    {
        Log::info('=== PAINTER ACCEPT JOB DEBUG START ===');
        Log::info('Job ID:', ['job_id' => $jobId]);
        
        $validator = Validator::make($request->all(), [
            'notes' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            Log::error('Validation failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can accept jobs.'
                ], 403);
            }

            // Handle RepairJob
            $job = RepairJob::where('id', $jobId)
                ->where('user_id', $user->id)
                ->first();

            if (!$job) {
                Log::error('Job not found:', ['job_id' => $jobId, 'user_id' => $user->id]);
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            Log::info('Job status check:', ['job_id' => $job->id, 'status' => $job->status]);

            if (strtolower($job->status) !== 'pending' && strtolower($job->status) !== 'assigned') {
                Log::error('Job not in pending or assigned status:', ['job_id' => $job->id, 'status' => $job->status]);
                return response()->json([
                    'success' => false,
                    'message' => 'Only pending or assigned jobs can be accepted'
                ], 400);
            }

            // Update job status to In Progress
            $job->status = 'inprogress';
            $job->started_at = now();
            $job->save();

            // Create job procedures for this job
            $jobTypeIds = $job->job_type_id ?? [];
            if (!is_array($jobTypeIds)) {
                $jobTypeIds = json_decode($jobTypeIds, true) ?? [];
            }

            if (!empty($jobTypeIds)) {
                $totalProceduresCreated = 0;
                
                foreach ($jobTypeIds as $jobTypeId) {
                    $jobTypeProcedures = JobTypeProcedure::where('job_type_id', $jobTypeId)->get();
                    
                    foreach ($jobTypeProcedures as $procedure) {
                        JobOrderProcedureProgress::create([
                            'repair_job_id' => $job->id,
                            'job_type_procedure_id' => $procedure->id,
                            'user_id' => $user->id,
                            'status' => 'pending', // Procedures start as pending
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        $totalProceduresCreated++;
                    }
                }
                
                Log::info('Job procedures created:', [
                    'job_id' => $job->id,
                    'job_type_count' => count($jobTypeIds),
                    'procedures_count' => $totalProceduresCreated
                ]);
            }
            
            $jobType = 'RepairJob';

            Log::info('Job accepted:', [
                'job_id' => $jobId,
                'painter_id' => $user->id,
                'job_type' => $jobType,
                'new_status' => 'in_progress'
            ]);
            Log::info('=== PAINTER ACCEPT JOB DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Job accepted successfully',
                'job' => [
                    'id' => $job->id,
                    'status' => $job->status,
                    'started_at' => $job->started_at,
                    'job_type' => $jobType
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error accepting job:', [
                'error' => $e->getMessage(),
                'job_id' => $jobId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to accept job',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Decline a job
     */
    public function declineJob(Request $request, $jobId)
    {
        Log::info('=== PAINTER DECLINE JOB DEBUG START ===');
        Log::info('Job ID:', ['job_id' => $jobId]);
        
        $validator = Validator::make($request->all(), [
            'reason' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            Log::error('Validation failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can decline jobs.'
                ], 403);
            }

            // Get assigned job through RepairJob model
            $assignJob = RepairJob::where('id', $jobId)
                ->where('user_id', $user->id)
                ->first();

            if (!$assignJob) {
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            // Check if job is in pending status
            if (strtolower($assignJob->status) !== 'pending') {
                return response()->json([
                    'success' => false,
                    'message' => 'Only pending jobs can be declined'
                ], 400);
            }

            // Update job status to Cancelled/Declined
            $assignJob->status = 'Cancelled';
            $assignJob->notes = $request->reason ?? 'Job declined by painter';
            $assignJob->save();

            Log::info('Job declined:', [
                'job_id' => $jobId,
                'painter_id' => $user->id,
                'new_status' => 'Cancelled',
                'reason' => $request->reason
            ]);
            Log::info('=== PAINTER DECLINE JOB DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Job declined successfully',
                'job' => [
                    'id' => $assignJob->id,
                    'status' => $assignJob->status,
                    'notes' => $assignJob->notes
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error declining job:', [
                'error' => $e->getMessage(),
                'job_id' => $jobId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to decline job',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Request inventory for a job
     */
    public function requestInventory(Request $request, $jobId)
    {
        Log::info('=== PAINTER REQUEST INVENTORY DEBUG START ===');
        Log::info('Job ID:', ['job_id' => $jobId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can request inventory.'
                ], 403);
            }

            // Get assigned job
            $assignJob = RepairJob::where('id', $jobId)
                ->where('user_id', $user->id)
                ->first();

            if (!$assignJob) {
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            // Validate request
       $validator = Validator::make($request->all(), [
    'items' => 'required|array|min:1',

    'items.*.inventory_id' => 'required|integer',
    'items.*.name' => 'required|string',
    'items.*.quantity' => 'required|integer|min:1',

    'step_id' => 'nullable|integer'
]);

            if ($validator->fails()) {
                Log::error('Inventory request validation failed:', $validator->errors()->toArray());
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            Log::info('Inventory request received:', [
                'job_id' => $jobId,
                'painter_id' => $user->id,
                'items' => $request->items
            ]);
            Log::info('=== PAINTER REQUEST INVENTORY DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Inventory request received successfully',
                'job' => [
                    'id' => $assignJob->id,
                    'status' => $assignJob->status
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error requesting inventory:', [
                'error' => $e->getMessage(),
                'job_id' => $jobId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to request inventory',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get inventory categories
     */
    public function getInventoryCategories(Request $request)
    {
        Log::info('=== PAINTER GET INVENTORY CATEGORIES DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can access inventory.'
                ], 403);
            }

            // Get inventory categories from database
            $categories = InventoryCategory::select('id', 'name', 'description')
                ->get();

            Log::info('Inventory categories retrieved:', ['count' => count($categories)]);
            Log::info('=== PAINTER GET INVENTORY CATEGORIES DEBUG END ===');

            return response()->json([
                'success' => true,
                'categories' => $categories
            ]);
        } catch (\Exception $e) {
            Log::error('Error getting inventory categories:', [
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load inventory categories',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get inventory items by category
     */
    public function getInventoryByCategory(Request $request, $categoryId)
    {
        Log::info('=== PAINTER GET INVENTORY BY CATEGORY DEBUG START ===');
        Log::info('Category ID:', ['category_id' => $categoryId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can access inventory.'
                ], 403);
            }

            // Mock inventory items based on category - in real app, these would come from database
            $inventoryItems = $this->getMockInventoryItems($categoryId);

            Log::info('Inventory items retrieved:', [
                'category_id' => $categoryId,
                'items_count' => count($inventoryItems)
            ]);
            Log::info('=== PAINTER GET INVENTORY BY CATEGORY DEBUG END ===');

            return response()->json([
                'success' => true,
                'inventory' => $inventoryItems
            ]);
        } catch (\Exception $e) {
            Log::error('Error getting inventory items:', [
                'error' => $e->getMessage(),
                'category_id' => $categoryId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load inventory items',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Update step status (mark as done/in progress)
     */
    public function updateStepStatus(Request $request, $jobId, $stepId)
    {
        Log::info('=== PAINTER UPDATE STEP STATUS DEBUG START ===');
        Log::info('Job ID:', ['job_id' => $jobId]);
        Log::info('Step ID:', ['step_id' => $stepId]);
        Log::info('Status:', ['status' => $request->status]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can update step status.'
                ], 403);
            }

            // Validate request
            $validator = Validator::make($request->all(), [
                'status' => 'required|in:in_progress,completed,skipped'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid status provided',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Get assigned job
            $assignJob = RepairJob::where('id', $jobId)
                ->where('user_id', $user->id)
                ->first();
                
            if (!$assignJob) {
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            // Find existing procedure progress (do not create new)
            $procedureProgress = JobOrderProcedureProgress::where([
                'repair_job_id' => $assignJob->id,
                'job_type_procedure_id' => $stepId,
                'user_id' => $user->id
            ])->first();

            if (!$procedureProgress) {
                return response()->json([
                    'success' => false,
                    'message' => 'Procedure progress not found. Cannot update status.'
                ], 404);
            }

            // Update status based on request
            switch ($request->status) {
                case 'in_progress':
                    $procedureProgress->start();
                    $message = 'Step started successfully';
                    break;
                case 'completed':
                    $procedureProgress->complete();
                    $message = 'Step marked as completed';
                    
                    // Check if all procedures for this job are now completed
                    $this->checkAndUpdateJobCompletion($assignJob, $user);
                    break;
                case 'skipped':
                    $procedureProgress->skip();
                    $message = 'Step skipped successfully';
                    
                    // Check if all remaining procedures are now completed
                    $this->checkAndUpdateJobCompletion($assignJob, $user);
                    break;
            }

            Log::info('Step status updated:', [
                'step_id' => $stepId,
                'status' => $procedureProgress->status,
                'completed_at' => $procedureProgress->completed_at
            ]);
            Log::info('=== PAINTER UPDATE STEP STATUS DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => $message,
                'step' => [
                    'id' => $procedureProgress->id,
                    'job_type_procedure_id' => $procedureProgress->job_type_procedure_id,
                    'status' => $procedureProgress->status,
                    'completed_at' => $procedureProgress->completed_at,
                    'progress_percentage' => $procedureProgress->getProgressPercentage()
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error updating step status:', [
                'error' => $e->getMessage(),
                'job_id' => $jobId,
                'step_id' => $stepId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update step status',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get inventory items by category
     */
    private function getMockInventoryItems($categoryId)
{
    try {

        $items = InventoryItem::where('category_id', $categoryId)
            ->where('status', 'available')
            ->where('quantity', '>', 0)
            ->select(
                'id',
                'name',
                'description',
                'quantity',
                'unit_type as unit',
                'price',
                'status'
            )
            ->get();

        return $items;

    } catch (\Exception $e) {

        Log::error('Error getting inventory items by category:', [
            'category_id' => $categoryId,
            'error' => $e->getMessage()
        ]);

        return [];
    }
}

    /**
     * Request inventory item
     */
    public function requestInventoryItem(Request $request)
    {
        Log::info('=== PAINTER REQUEST INVENTORY ITEM DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can request inventory.'
                ], 403);
            }

            $validated = $request->validate([
                'job_id' => 'required|integer',
                'inventory_id' => 'required|integer',
                'step_id' => 'nullable|integer',
                'quantity' => 'required|integer|min:1'
            ]);

            Log::info('Inventory request data:', $validated);

            // Check if job exists and is assigned to user
            $job = RepairJob::where('id', $validated['job_id'])
                ->where('user_id', $user->id)
                ->first();

            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            // Check if inventory item exists
            $inventory = InventoryItem::find($validated['inventory_id']);
            if (!$inventory) {
                return response()->json([
                    'success' => false,
                    'message' => 'Inventory item not found'
                ], 404);
            }

            // Determine status based on item_type
            $status = strtolower($inventory->item_type) === 'consumable' ? 'consumable' : 'used';

            // Check if enough stock is available
            $availableQuantity = $inventory->quantity;
            $requestedQuantity = $validated['quantity'];
            
            if ($availableQuantity < $requestedQuantity) {
                return response()->json([
                    'success' => false,
                    'message' => 'Insufficient stock. Only ' . $availableQuantity . ' items available, but ' . $requestedQuantity . ' requested.'
                ], 400);
            }

            // Create inventory request record
            $inventoryRequest = InventoryRequest::create([
                'repair_job_id' => $validated['job_id'],
                'inventory_id' => $validated['inventory_id'],
                'user_id' => $user->id,
                'step_id' => $validated['step_id'] ?? null,
                'status' => 'pending', // Requests start as pending
                'quantity_requested' => $requestedQuantity,
                'notes' => 'Requested for job step - Item type: ' . $inventory->item_type . ', Quantity: ' . $requestedQuantity . ', Available: ' . $availableQuantity,
            ]);

            // Update inventory stock level
            $inventory->update([
                'quantity' => $availableQuantity - $requestedQuantity,
                'updated_at' => now(),
            ]);

            Log::info('Inventory request created successfully:', [
                'request_id' => $inventoryRequest->id,
                'job_id' => $validated['job_id'],
                'inventory_id' => $validated['inventory_id'],
                'quantity_requested' => $requestedQuantity,
                'quantity_available' => $availableQuantity,
                'remaining_quantity' => $availableQuantity - $requestedQuantity,
            ]);

            Log::info('=== PAINTER REQUEST INVENTORY ITEM DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Inventory item requested successfully',
                'request_id' => $inventoryRequest->id
            ]);

        } catch (\Exception $e) {
            Log::error('Error requesting inventory item:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to request inventory item',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get painter's work history (completed jobs)
     */
    public function getWorkHistory(Request $request)
    {
        Log::info('=== PAINTER GET WORK HISTORY DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                Log::error('User not authenticated');
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                Log::error('User is not a painter:', ['role' => $user->role]);
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can access work history.'
                ], 403);
            }

            // Get completed jobs through RepairJob model
            $completedJobs = RepairJob::where('user_id', $user->id)
                ->where('status', 'completed')
                ->with(['vehicle', 'jobType'])
                ->orderBy('completed_at', 'desc')
                ->get()
                ->map(function ($assignJob) {
                    return [
                        'id' => $assignJob->id,
                        'vehicle_make' => $assignJob->vehicle->make ?? 'Unknown',
                        'vehicle_model' => $assignJob->vehicle->model ?? 'Unknown',
                        'vehicle_brand' => $assignJob->vehicle->brand ?? 'Unknown',
                        'status' => $assignJob->status,
                        'job_type' => $assignJob->jobType->name ?? 'General',
                        'completed_at' => $assignJob->completed_at,
                        'created_at' => $assignJob->created_at,
                        'updated_at' => $assignJob->updated_at,
                    ];
                });

            Log::info('Painter work history retrieved:', [
                'painter_id' => $user->id,
                'completed_jobs_count' => $completedJobs->count()
            ]);
            Log::info('=== PAINTER GET WORK HISTORY DEBUG END ===');

            return response()->json([
                'success' => true,
                'workHistory' => $completedJobs,
                'painter' => [
                    'id' => $user->id,
                    'name' => $user->name ?? $user->username,
                    'username' => $user->username,
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting painter work history:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load work history',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get work history job details with procedures and inventory
     */
    public function getWorkHistoryJobDetails(Request $request, $jobId)
    {
        Log::info('=== PAINTER GET WORK HISTORY JOB DETAILS DEBUG START ===');
        Log::info('Job ID:', ['job_id' => $jobId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a painter
            if (strtolower($user->role) !== 'painter' && $user->role !== 'Painter') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only painters can access work history details.'
                ], 403);
            }

            // Get completed job through RepairJob model
            $assignJob = RepairJob::where('id', $jobId)
                ->where('user_id', $user->id)
                ->where('status', 'completed')
                ->with(['vehicle', 'jobType'])
                ->first();

            if (!$assignJob) {
                Log::warning('Work history job not found:', ['job_id' => $jobId, 'painter_id' => $user->id]);
                return response()->json([
                    'success' => false,
                    'message' => 'Job not found or access denied'
                ], 404);
            }

            // Get completed procedures for this job
            try {
                $completedProcedures = JobOrderProcedureProgress::where([
                    'repair_job_id' => $assignJob->id,
                    'user_id' => $user->id,
                    'status' => 'completed'
                ])->with(['jobTypeProcedure'])->get()
                ->map(function ($procedureProgress) {
                    $procedure = $procedureProgress->jobTypeProcedure;
                    if (!$procedure) {
                        Log::warning('Procedure not found for procedure progress:', ['procedure_progress_id' => $procedureProgress->id]);
                        return null;
                    }
                    return [
                        'id' => $procedure->id,
                        'name' => $procedure->name ?? 'Unknown Procedure',
                        'description' => $procedure->description ?? '',
                        'status' => $procedureProgress->status,
                        'completed_at' => $procedureProgress->completed_at,
                        'started_at' => $procedureProgress->started_at,
                        'notes' => $procedureProgress->notes ?? '',
                        'estimated_duration_minutes' => $procedureProgress->estimated_duration_minutes,
                        'actual_duration_minutes' => $procedureProgress->actual_duration_minutes
                    ];
                })->filter()->values();
            } catch (\Exception $e) {
                Log::error('Error fetching completed procedures:', [
                    'error' => $e->getMessage(),
                    'repair_job_id' => $assignJob->id,
                    'user_id' => $user->id
                ]);
                $completedProcedures = collect([]);
            }

            // Get inventory transactions for this job
            try {
                Log::info('Fetching inventory transactions:', [
                    'repair_job_id' => $assignJob->id,
                    'user_id' => $user->id
                ]);
                
                // First try without user_id filter to see if transactions exist
                $allTransactions = InventoryTransaction::where('repair_job_id', $assignJob->id)->get();
                Log::info('All transactions for job:', ['count' => $allTransactions->count()]);
                
                // Then try with user_id filter (include transactions with NULL user_id)
                $inventoryQuery = InventoryTransaction::where('repair_job_id', $assignJob->id)
                    ->where(function($query) use ($user) {
                        $query->where('user_id', $user->id)
                              ->orWhereNull('user_id');
                    });
                
                Log::info('Inventory query SQL:', ['sql' => $inventoryQuery->toSql()]);
                Log::info('Inventory query bindings:', ['bindings' => $inventoryQuery->getBindings()]);
                
                $inventoryTransactions = $inventoryQuery->with(['inventory', 'inventory.category'])->get();
                
                Log::info('Raw inventory transactions loaded:', ['count' => $inventoryTransactions->count()]);
                
                $inventoryTransactions = $inventoryTransactions->map(function ($transaction) {
                    Log::info('Processing transaction:', [
                        'id' => $transaction->id,
                        'inventory_id' => $transaction->inventory_id,
                        'quantity' => $transaction->quantity,
                        'inventory_loaded' => isset($transaction->inventory),
                        'inventory_data' => $transaction->inventory ? [
                            'id' => $transaction->inventory->id,
                            'item_name' => $transaction->inventory->item_name,
                            'unit' => $transaction->inventory->unit,
                            'category_id' => $transaction->inventory->inventory_category_id
                        ] : null
                    ]);
                    
                    try {
                        $result = [
                            'id' => $transaction->id,
                            'name' => $transaction->inventory->item_name ?? 'Unknown Item',
                            'category' => $transaction->inventory->category->category_name ?? 'Unknown Category',
                            'quantity' => $transaction->quantity ?? 0,
                            'unit' => $transaction->inventory->unit ?? 'units',
                            'status' => $transaction->status ?? 'unknown',
                            'notes' => $transaction->notes ?? '',
                            'created_at' => $transaction->created_at
                        ];
                        Log::info('Transaction processed successfully:', ['result' => $result]);
                        return $result;
                    } catch (\Exception $e) {
                        Log::error('Error processing transaction:', [
                            'transaction_id' => $transaction->id,
                            'error' => $e->getMessage()
                        ]);
                        return null;
                    }
                })->filter();
                
                Log::info('Final inventory transactions:', ['count' => $inventoryTransactions->count()]);
            } catch (\Exception $e) {
                Log::error('Error fetching inventory transactions:', [
                    'error' => $e->getMessage(),
                    'repair_job_id' => $assignJob->id,
                    'user_id' => $user->id
                ]);
                $inventoryTransactions = collect([]);
            }

            $jobDetails = [
                'id' => $assignJob->id,
                'vehicle_brand' => $assignJob->vehicle->brand ?? 'Unknown',
                'vehicle_model' => $assignJob->vehicle->model ?? 'Unknown',
                'status' => $assignJob->status,
                'job_type' => $assignJob->jobType->name ?? 'General',
                'completed_at' => $assignJob->completed_at,
                'created_at' => $assignJob->created_at,
                'updated_at' => $assignJob->updated_at,
                'procedures' => $completedProcedures,
                'inventory_used' => $inventoryTransactions
            ];

            Log::info('Work history job details retrieved:', [
                'job_id' => $jobId,
                'painter_id' => $user->id,
                'procedures_count' => $completedProcedures->count(),
                'inventory_items_count' => $inventoryTransactions->count()
            ]);
            Log::info('=== PAINTER GET WORK HISTORY JOB DETAILS DEBUG END ===');

            return response()->json([
                'success' => true,
                'jobDetails' => $jobDetails
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting work history job details:', [
                'error' => $e->getMessage(),
                'job_id' => $jobId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load job details',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }
}
