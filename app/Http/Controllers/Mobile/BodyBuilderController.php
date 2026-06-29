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

class BodyBuilderController extends Controller
{
    /**
     * Get body builder profile information
     */
    public function getBodyBuilderProfile(Request $request)
    {
        Log::info('=== BODY BUILDER GET PROFILE DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                Log::error('User not authenticated');
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                Log::error('User is not a body builder:', ['role' => $user->role]);
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can access profile.'
                ], 403);
            }

            // Get project statistics
            $assignedProjects = RepairJob::where('user_id', $user->id);
            $totalProjects = $assignedProjects->count();
            $completedProjects = $assignedProjects->where('status', 'completed')->count();
            $inProgressProjects = $assignedProjects->where('status', 'in_progress')->count();
            $pendingProjects = $assignedProjects->where('status', 'pending')->count();

            // Get body builder profile data
            $profileData = [
                'id' => $user->id,
                'name' => $user->name ?? $user->username,
                'username' => $user->username,
                'email' => $user->email,
                'phone' => $user->phone ?? null,
                'role' => $user->role,
                'specialization' => $user->specialization ?? 'General Body Building',
                'experience' => $user->experience ?? 'Entry Level',
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
                'job_statistics' => [
                    'total_projects' => $totalProjects,
                    'completed_projects' => $completedProjects,
                    'in_progress_projects' => $inProgressProjects,
                    'pending_projects' => $pendingProjects,
                    'completion_rate' => $totalProjects > 0 ? round(($completedProjects / $totalProjects) * 100, 1) : 0,
                ],
                'recent_activity' => [
                    'last_project_completed' => $assignedProjects->where('status', 'completed')->orderBy('updated_at', 'desc')->first()?->updated_at,
                    'current_projects_count' => $inProgressProjects,
                    'pending_projects_count' => $pendingProjects,
                ]
            ];

            Log::info('Body builder profile retrieved:', [
                'body_builder_id' => $user->id,
                'name' => $profileData['name']
            ]);
            Log::info('=== BODY BUILDER GET PROFILE DEBUG END ===');

            return response()->json([
                'success' => true,
                'profile' => $profileData
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting body builder profile:', [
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
     * Get body builder's assigned projects using RepairJob model
     */
    public function getBodyBuilderProjects(Request $request)
    {
        Log::info('=== BODY BUILDER GET PROJECTS DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (stripos($user->role, 'builder') === false) {
                Log::error('User is not a body builder:', ['role' => $user->role]);
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can access projects.'
                ], 403);
            }

            // Get repair jobs assigned to this body builder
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
                    'project_name' => 'Repair Job ' . $repairJob->id,
                    'customer_name' => $vehicle && $vehicle->user ? ($vehicle->user->name ?? $vehicle->user->username ?? 'Unknown Customer') : 'Unknown Customer',
                    'vehicle_brand' => $vehicle ? ($vehicle->brand ?? 'Unknown') : 'Unknown',
                    'vehicle_model' => $vehicle ? ($vehicle->model ?? 'Unknown') : 'Unknown',
                    'status' => $repairJob->status ?? 'Pending',
                    'start_date' => $repairJob->assigned_at ?? $repairJob->created_at,
                    'end_date' => $repairJob->completed_at ?? $repairJob->created_at,
                    'estimated_cost' => 0,
                    'actual_cost' => 0,

                    // Convert array to readable string
                    'job_type' => !empty($jobTypes)
                        ? implode(', ', $jobTypes)
                        : 'General',

                    'repair_request_id' => $repairJob->repair_request_id,
                    'notes' => $repairJob->notes,
                    'created_at' => $repairJob->created_at,
                    'updated_at' => $repairJob->updated_at,
                ];
                });

            Log::info('Body builder projects retrieved:', [
                'body_builder_id' => $user->id,
                'project_count' => $jobs->count()
            ]);
            Log::info('=== BODY BUILDER GET PROJECTS DEBUG END ===');

            return response()->json([
                'success' => true,
                'projects' => $jobs,
                'body_builder' => [
                    'id' => $user->id,
                    'name' => $user->name ?? $user->username,
                    'username' => $user->username,
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting body builder projects:', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load projects',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get project details for body builder
     */
    public function getProjectDetails(Request $request, $projectId)
    {
        Log::info('=== BODY BUILDER GET PROJECT DETAILS DEBUG START ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied'
                ], 403);
            }

            // Get project through RepairJob model
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->with(['vehicle', 'repairRequest.vehicle'])
                ->first();

            if (!$job) {
                Log::warning('Project not found:', ['project_id' => $projectId, 'body_builder_id' => $user->id]);
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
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

            $projectDetails = [
                'id' => $job->id,
                'customer_name' => $vehicle && $vehicle->user ? ($vehicle->user->name ?? $vehicle->user->username ?? 'Unknown Customer') : 'Unknown Customer',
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

            Log::info('Project details retrieved:', ['project_id' => $projectId]);
            Log::info('=== BODY BUILDER GET PROJECT DETAILS DEBUG END ===');

            return response()->json([
                'success' => true,
                'job' => $projectDetails
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting project details:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load project details',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Get project steps/procedures for body builder
     */
    public function getProjectSteps(Request $request, $projectId)
    {
        Log::info('=== BODY BUILDER GET PROJECT STEPS DEBUG START ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (stripos($user->role, 'builder') === false) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can access project steps.'
                ], 403);
            }

            // Get assigned project through RepairJob model
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->with(['vehicle'])
                ->first();

            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
                ], 404);
            }

            // Check and update project completion status
            $this->checkAndUpdateProjectCompletion($job, $user);

            // Get job type for procedures
            $jobTypeIds = $job->job_type_id ?? [];
            if (!is_array($jobTypeIds)) {
                $jobTypeIds = json_decode($jobTypeIds, true) ?? [];
            }

            Log::info('Job type IDs:', ['job_id' => $projectId, 'job_type_ids' => $jobTypeIds]);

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
            Log::info('Job types found:', ['job_id' => $projectId, 'job_types' => $jobTypes->pluck('name')->toArray()]);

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

            Log::info('Project steps retrieved:', [
                'project_id' => $projectId,
                'body_builder_id' => $user->id,
                'job_type_count' => count($jobTypeIds),
                'job_types' => $jobTypes->pluck('name')->toArray(),
                'total_steps_count' => $allProcedures->count(),
                'steps_by_job_type' => array_map(fn($procedures) => $procedures->count(), $proceduresByJobType)
            ]);
            Log::info('=== BODY BUILDER GET PROJECT STEPS DEBUG END ===');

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
            Log::error('Error getting project steps:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load project steps',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Check if all procedures are completed and update project status accordingly
     */
    private function checkAndUpdateProjectCompletion($job, $user)
    {
        Log::info('=== CHECKING PROJECT COMPLETION ===');
        
        // Get all procedures assigned to this user for this project
        $allProcedures = JobOrderProcedureProgress::where([
            'repair_job_id' => $job->id,
            'user_id' => $user->id
        ])->get();
        
        // Check if all procedures are completed or skipped
        $allCompleted = $allProcedures->every(function ($procedure) {
            return in_array($procedure->status, ['completed', 'skipped']);
        });
        
        Log::info('Project completion check:', [
            'project_id' => $job->id,
            'total_procedures' => $allProcedures->count(),
            'completed_procedures' => $allProcedures->where('status', 'completed')->count(),
            'skipped_procedures' => $allProcedures->where('status', 'skipped')->count(),
            'all_completed' => $allCompleted
        ]);
        
        if ($allCompleted && $job->status !== 'completed') {
            // Mark the entire project as completed
            $job->status = 'completed';
            $job->completed_at = now();
            $job->save();
            
            Log::info('Project marked as completed:', [
                'project_id' => $job->id,
                'completed_at' => $job->completed_at
            ]);
        }
        
        Log::info('=== PROJECT COMPLETION CHECK END ===');
    }

    /**
     * Update step status (mark as done/in progress)
     */
    public function updateStepStatus(Request $request, $projectId, $stepId)
    {
        Log::info('=== BODY BUILDER UPDATE STEP STATUS DEBUG START ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        Log::info('Step ID:', ['step_id' => $stepId]);
        
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,in_progress,completed,skipped'
        ]);

        if ($validator->fails()) {
            Log::error('Status validation failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Invalid status',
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

            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can update step status.'
                ], 403);
            }

            // Get assigned project through RepairJob model
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->first();

            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
                ], 404);
            }

            // Find procedure progress record
            $procedureProgress = JobOrderProcedureProgress::where([
                'repair_job_id' => $job->id,
                'user_id' => $user->id,
                'job_type_procedure_id' => $stepId
            ])->first();

            if (!$procedureProgress) {
                return response()->json([
                    'success' => false,
                    'message' => 'Step not found or access denied'
                ], 404);
            }

            $oldStatus = $procedureProgress->status;
            $newStatus = $request->status;

            // Update procedure progress
            $procedureProgress->status = $newStatus;
            
            // Set timestamps based on status
            if ($newStatus === 'in_progress' && $oldStatus !== 'in_progress') {
                $procedureProgress->started_at = now();
            } elseif ($newStatus === 'completed' && $oldStatus !== 'completed') {
                $procedureProgress->completed_at = now();
                // Calculate actual duration if started_at is set
                if ($procedureProgress->started_at) {
                    $startTime = new \DateTime($procedureProgress->started_at);
                    $endTime = new \DateTime($procedureProgress->completed_at);
                    $interval = $startTime->diff($endTime);
                        }
            }
            
            $procedureProgress->save();

            // Check and update project completion status
            $this->checkAndUpdateProjectCompletion($job, $user);

            Log::info('Step status updated:', [
                'project_id' => $projectId,
                'step_id' => $stepId,
                'old_status' => $oldStatus,
                'new_status' => $newStatus
            ]);
            Log::info('=== BODY BUILDER UPDATE STEP STATUS DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Step status updated successfully',
                'step' => [
                    'id' => $procedureProgress->id,
                    'status' => $procedureProgress->status,
                    'started_at' => $procedureProgress->started_at,
                    'completed_at' => $procedureProgress->completed_at,
                            ],
                'project_status' => $job->fresh()->status
            ]);

        } catch (\Exception $e) {
            Log::error('Error updating step status:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId,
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
     * Create job order procedure progress records for a project
     */
    private function createJobOrderProcedures($projectId, $userId)
    {
        Log::info('=== CREATING JOB ORDER PROCEDURES ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        Log::info('User ID:', ['user_id' => $userId]);
        
        try {
            // Get the assigned project
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $userId)
                ->first();

            if (!$job) {
                Log::error('Project not found for procedure creation:', [
                    'project_id' => $projectId,
                    'user_id' => $userId
                ]);
                return;
            }

            // Handle JSON job_type_id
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
                            'user_id' => $userId,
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

            Log::info('=== JOB ORDER PROCEDURES CREATION COMPLETE ===');
            
        } catch (\Exception $e) {
            Log::error('Error creating job order procedures:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId,
                'user_id' => $userId
            ]);
        }
    }

    /**
     * Accept a project
     */
    public function acceptProject(Request $request, $projectId)
    {
        Log::info('=== BODY BUILDER ACCEPT PROJECT DEBUG START ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }
            
            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied'
                ], 403);
            }
            
            // Get project through RepairJob model
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->first();

            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
                ], 404);
            }
            
            // Update project status to in_progress and set started_at
            $job->status = 'in_progress';
            $job->started_at = now();
            $job->save();
            
            // Create job order procedure progress records
            $this->createJobOrderProcedures($projectId, $user->id);
            
            Log::info('=== BODY BUILDER ACCEPT PROJECT DEBUG END ===');
            
            return response()->json([
                'success' => true,
                'message' => 'Project accepted successfully',
                'project' => [
                    'id' => $job->id,
                    'status' => $job->status,
                    'started_at' => $job->started_at
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error accepting project:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to accept project',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Decline a project
     */
    public function declineProject(Request $request, $projectId)
    {
        Log::info('=== BODY BUILDER DECLINE PROJECT DEBUG START ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }
            
            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied'
                ], 403);
            }
            
            // Get project through RepairJob model
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->first();

            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
                ], 404);
            }
            
            // Update project status to cancelled and set completed_at
            $job->status = 'cancelled';
            $job->completed_at = now();
            $job->save();
            
            Log::info('=== BODY BUILDER DECLINE PROJECT DEBUG END ===');
            
            return response()->json([
                'success' => true,
                'message' => 'Project declined successfully',
                'project' => [
                    'id' => $job->id,
                    'status' => $job->status,
                    'completed_at' => $job->completed_at
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error declining project:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to decline project',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

    /**
     * Request inventory for a project
     */
    public function requestInventory(Request $request, $projectId)
    {
        Log::info('=== BODY BUILDER REQUEST INVENTORY DEBUG START ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (stripos($user->role, 'builder') === false) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can request inventory.'
                ], 403);
            }

            // Get assigned project
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->first();

            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
                ], 404);
            }

            // Validate request
            $validator = Validator::make($request->all(), [
                'inventory_id' => 'required|integer',
                'quantity' => 'required|integer|min:1'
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
                'project_id' => $projectId,
                'body_builder_id' => $user->id,
                'inventory_id' => $request->inventory_id,
                'quantity' => $request->quantity
            ]);

            // Create inventory request record
            $inventoryRequest = InventoryRequest::create([
                'repair_job_id' => $projectId,
                'inventory_id' => $request->inventory_id,
                'user_id' => $user->id,
                'step_id' => $request->step_id,
                'quantity_requested' => $request->quantity,
                'status' => 'pending',
                'notes' => 'Inventory requested by body builder for project',
            ]);

            Log::info('=== BODY BUILDER REQUEST INVENTORY DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Inventory request received successfully',
                'project' => [
                    'id' => $job->id,
                    'status' => $job->status
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Error requesting inventory:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId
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
        Log::info('=== BODY BUILDER GET INVENTORY CATEGORIES DEBUG START ===');

        try {
            $user = $request->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Ensure user is a body builder
            if (stripos($user->role, 'builder') === false) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can access inventory.'
                ], 403);
            }

            // Retrieve active inventory categories safely. Use all columns to avoid missing fields.
            $categories = InventoryCategory::all();

            Log::info('Inventory categories retrieved:', ['count' => $categories->count()]);
            Log::info('=== BODY BUILDER GET INVENTORY CATEGORIES DEBUG END ===');

            return response()->json([
                'success' => true,
                // Frontend expects `categories`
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
        Log::info('=== BODY BUILDER GET INVENTORY BY CATEGORY DEBUG START ===');
        Log::info('Category ID:', ['category_id' => $categoryId]);

        try {
            $user = $request->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Ensure user is a body builder
            if (stripos($user->role, 'builder') === false) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can access inventory.'
                ], 403);
            }

            // Validate category exists
            $category = InventoryCategory::find($categoryId);
            if (!$category) {
                return response()->json([
                    'success' => false,
                    'message' => 'Category not found'
                ], 404);
            }

            // Retrieve inventory items for the category safely.
            $inventoryItems = InventoryItem::where('category_id', $categoryId)
                ->where('status', 'available')
                ->where('quantity', '>', 0)
                ->get();

            Log::info('Inventory items retrieved:', [
                'category_id' => $categoryId,
                'items_count' => $inventoryItems->count()
            ]);
            Log::info('=== BODY BUILDER GET INVENTORY BY CATEGORY DEBUG END ===');

            return response()->json([
                'success' => true,
                // Frontend expects `inventory`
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
     * Update body builder profile information
     */
    public function updateBodyBuilderProfile(Request $request)
    {
        Log::info('=== BODY BUILDER UPDATE PROFILE DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                Log::error('User not authenticated');
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                Log::error('User is not a body builder:', ['role' => $user->role]);
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can update profile.'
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

            Log::info('Body builder profile updated:', [
                'body_builder_id' => $user->id,
                'name' => $request->name
            ]);
            Log::info('=== BODY BUILDER UPDATE PROFILE DEBUG END ===');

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
            Log::error('Error updating body builder profile:', [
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
     * Request inventory item
     */
    public function requestInventoryItem(Request $request, $projectId)
    {
        Log::info('=== BODY BUILDER REQUEST INVENTORY ITEM DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can request inventory.'
                ], 403);
            }

            $validated = $request->validate([
                'inventory_id' => 'required|integer',
                'step_id' => 'nullable|integer',
                'quantity' => 'required|integer|min:1'
            ]);
            // Since route is /projects/{projectId}/inventory, we already have $projectId
            $validated['project_id'] = $projectId;

            Log::info('Inventory request data:', $validated);

            // Check if project exists and is assigned to user
            $job = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->first();

            if (!$job) {
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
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
                'repair_job_id' => $projectId,
                'inventory_id' => $validated['inventory_id'],
                'user_id' => $user->id,
                'step_id' => $validated['step_id'] ?? null,
                'status' => 'pending', // Requests start as pending
                'quantity_requested' => $requestedQuantity,
                'notes' => 'Requested for project step - Item type: ' . $inventory->item_type . ', Quantity: ' . $requestedQuantity . ', Available: ' . $availableQuantity,
            ]);

            // Update inventory stock level
            $inventory->update([
                'quantity' => $availableQuantity - $requestedQuantity,
                'updated_at' => now(),
            ]);

            Log::info('Inventory request created successfully:', [
                'request_id' => $inventoryRequest->id,
                'project_id' => $projectId,
                'inventory_id' => $validated['inventory_id'],
                'quantity_requested' => $requestedQuantity,
                'quantity_available' => $availableQuantity,
                'remaining_quantity' => $availableQuantity - $requestedQuantity,
            ]);

            Log::info('=== BODY BUILDER REQUEST INVENTORY ITEM DEBUG END ===');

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
     * Get body builder's work history (completed projects)
     */
    public function getWorkHistory(Request $request)
    {
        Log::info('=== BODY BUILDER GET WORK HISTORY DEBUG START ===');
        
        try {
            $user = $request->user();
            
            if (!$user) {
                Log::error('User not authenticated');
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                Log::error('User is not a body builder:', ['role' => $user->role]);
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can access work history.'
                ], 403);
            }

            // Get completed projects through RepairJob model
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

            Log::info('Body builder work history retrieved:', [
                'body_builder_id' => $user->id,
                'completed_projects_count' => $completedJobs->count()
            ]);
            Log::info('=== BODY BUILDER GET WORK HISTORY DEBUG END ===');

            return response()->json([
                'success' => true,
                'workHistory' => $completedJobs,
                'body_builder' => [
                    'id' => $user->id,
                    'name' => $user->name ?? $user->username,
                    'username' => $user->username,
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting body builder work history:', [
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
     * Get work history project details with procedures and inventory
     */
    public function getWorkHistoryProjectDetails(Request $request, $projectId)
    {
        Log::info('=== BODY BUILDER GET WORK HISTORY PROJECT DETAILS DEBUG START ===');
        Log::info('Project ID:', ['project_id' => $projectId]);
        
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not authenticated'
                ], 401);
            }

            // Check if user is a body builder
            if (strtolower($user->role) !== 'body_builder' && $user->role !== 'Body Builder') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only body builders can access work history details.'
                ], 403);
            }

            // Get completed project through RepairJob model
            $assignJob = RepairJob::where('id', $projectId)
                ->where('user_id', $user->id)
                ->where('status', 'completed')
                ->with(['vehicle', 'jobType'])
                ->first();

            if (!$assignJob) {
                Log::warning('Work history project not found:', ['project_id' => $projectId, 'body_builder_id' => $user->id]);
                return response()->json([
                    'success' => false,
                    'message' => 'Project not found or access denied'
                ], 404);
            }

            // Get completed procedures for this project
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

            // Get inventory transactions for this project
            try {
                Log::info('Fetching inventory transactions:', [
                    'repair_job_id' => $assignJob->id,
                    'user_id' => $user->id
                ]);
                
                // Then try with user_id filter (include transactions with NULL user_id)
                $inventoryQuery = InventoryTransaction::where('repair_job_id', $assignJob->id)
                    ->where(function($query) use ($user) {
                        $query->where('user_id', $user->id)
                              ->orWhereNull('user_id');
                    });
                
                $inventoryTransactions = $inventoryQuery->with(['inventory', 'inventory.category'])->get();
                
                $inventoryTransactions = $inventoryTransactions->map(function ($transaction) {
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
                        return $result;
                    } catch (\Exception $e) {
                        Log::error('Error processing transaction:', [
                            'transaction_id' => $transaction->id,
                            'error' => $e->getMessage()
                        ]);
                        return null;
                    }
                })->filter();
                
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

            Log::info('Work history project details retrieved:', [
                'project_id' => $projectId,
                'body_builder_id' => $user->id,
                'procedures_count' => $completedProcedures->count(),
                'inventory_items_count' => $inventoryTransactions->count()
            ]);
            Log::info('=== BODY BUILDER GET WORK HISTORY PROJECT DETAILS DEBUG END ===');

            return response()->json([
                'success' => true,
                'projectDetails' => $jobDetails
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting work history project details:', [
                'error' => $e->getMessage(),
                'project_id' => $projectId
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to load project details',
                'error' => config('app.debug') ? $e->getMessage() : 'Server error'
            ], 500);
        }
    }

}
