<?php

namespace App\Http\Controllers\Mobile;

use App\Http\Controllers\Controller;
use App\Models\AssignJob;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class MobileController extends Controller
{
    /**
     * User login
     */
    public function login(Request $request)
    {
        Log::info('=== MOBILE LOGIN DEBUG START ===');
        Log::info('Login request data:', $request->all());
        
        $validator = Validator::make($request->all(), [
            'username' => 'required|string|max:255',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            Log::error('Login validation failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            Log::error('Login failed: Invalid credentials');
            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials'
            ], 401);
        }

        // Check if user is approved (either status is active or is_approved is true)
        if ($user->status !== 'active' && (!isset($user->is_approved) || $user->is_approved !== true)) {
            Log::error('Login failed: Account not approved', [
                'status' => $user->status,
                'is_approved' => $user->is_approved ?? 'not_set'
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Your account is pending admin approval'
            ], 401);
        }

        $token = $user->createToken('mobile-token')->plainTextToken;
        
        Log::info('Login successful:', [
            'user_id' => $user->id,
            'username' => $user->username,
            'role' => $user->role
        ]);
        Log::info('=== MOBILE LOGIN DEBUG END ===');

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'is_approved' => $user->is_approved
            ]
        ]);
    }

    /**
     * User registration
     */
    public function register(Request $request)
    {
        Log::info('=== MOBILE REGISTRATION DEBUG START ===');
        Log::info('Registration request data:', $request->all());
        
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users,username',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:painter,body_builder',
        ]);

        if ($validator->fails()) {
            Log::error('Registration validation failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = User::create([
                'name' => $request->name,
                'username' => $request->username,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => $request->role,
                'status' => 'pending', 
                'is_approved' => false, // Use this field for approval status
            ]);

            Log::info('User registered successfully:', [
                'user_id' => $user->id,
                'username' => $user->username,
                'role' => $user->role,
                'status' => $user->status
            ]);
            Log::info('=== MOBILE REGISTRATION DEBUG END ===');

            return response()->json([
                'success' => true,
                'message' => 'Registration successful. Please wait for admin approval.',
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'email' => $user->email,
                    'role' => $user->role,
                    'is_approved' => $user->is_approved
                ]
            ], 201);

        } catch (\Exception $e) {
            Log::error('Registration error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Registration failed. Please try again.'
            ], 500);
        }
    }

    /**
     * Get painter jobs
     */
    public function getPainterJobs(Request $request)
    {
        Log::info('=== PAINTER JOBS DEBUG START ===');
        
        $user = $request->user();
        
        if (!$user || $user->role !== 'painter') {
            Log::error('Unauthorized access to painter jobs');
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        // Get jobs assigned to this painter
        $jobs = AssignJob::where('user_id', $user->id)
            ->with(['vehicle', 'jobType', 'user'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($job) {
                return [
                    'id' => $job->id,
                    'customer_name' => 'N/A', // No customer in AssignJob model
                    'vehicle_make' => $job->vehicle ? $job->vehicle->brand : 'N/A',
                    'vehicle_model' => $job->vehicle ? $job->vehicle->model : 'N/A',
                    'vehicle_plate' => $job->vehicle ? $job->vehicle->plate_number : 'N/A',
                    'job_type' => $job->jobType ? $job->jobType->name : 'N/A',
                    'status' => $job->status,
                    'due_date' => $job->created_at,
                    'description' => $job->notes ?? 'No description'
                ];
            });

        Log::info('Painter jobs retrieved:', [
            'user_id' => $user->id,
            'job_count' => $jobs->count()
        ]);
        Log::info('=== PAINTER JOBS DEBUG END ===');

        return response()->json([
            'success' => true,
            'jobs' => $jobs
        ]);
    }

    /**
     * Get body builder jobs
     */
    public function getBodyBuilderJobs(Request $request)
    {
        Log::info('=== BODY BUILDER JOBS DEBUG START ===');
        
        $user = $request->user();
        
        if (!$user || $user->role !== 'body_builder') {
            Log::error('Unauthorized access to body builder jobs');
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 401);
        }

        // Get jobs assigned to this body builder
        $jobs = AssignJob::where('user_id', $user->id)
            ->with(['vehicle', 'jobType', 'user'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($job) {
                return [
                    'id' => $job->id,
                    'customer_name' => 'N/A', // No customer in AssignJob model
                    'vehicle_make' => $job->vehicle ? $job->vehicle->brand : 'N/A',
                    'vehicle_model' => $job->vehicle ? $job->vehicle->model : 'N/A',
                    'vehicle_plate' => $job->vehicle ? $job->vehicle->plate_number : 'N/A',
                    'job_type' => $job->jobType ? $job->jobType->name : 'N/A',
                    'status' => $job->status,
                    'work_type' => $job->jobType ? $job->jobType->name : 'General Repair',
                    'due_date' => $job->created_at,
                    'description' => $job->notes ?? 'No description'
                ];
            });

        Log::info('Body builder jobs retrieved:', [
            'user_id' => $user->id,
            'job_count' => $jobs->count()
        ]);
        Log::info('=== BODY BUILDER JOBS DEBUG END ===');

        return response()->json([
            'success' => true,
            'jobs' => $jobs
        ]);
    }

    /**
     * Get user profile
     */
    public function getProfile(Request $request)
    {
        $user = $request->user();
        
        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'is_approved' => $user->is_approved,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at
            ]
        ]);
    }

    /**
     * Update user profile
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();
        
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:mobile_users,email,' . $user->id,
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user->update([
            'name' => $request->name,
            'email' => $request->email,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
                'is_approved' => $user->is_approved
            ]
        ]);
    }

    /**
     * Logout user
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully'
        ]);
    }

    /**
     * Admin: Get all mobile users
     */
    public function getUsers(Request $request)
    {
        Log::info('=== ADMIN GET MOBILE USERS DEBUG START ===');
        
        $users = User::orderBy('created_at', 'desc')
            ->get()
            ->filter(function ($user) {
                // Filter out Admin users, only return Painter and Body Builder
                // Handle both capitalized and lowercase formats
                $role = strtolower($user->role);
                return in_array($role, ['painter', 'body_builder']) || 
                       in_array($user->role, ['Painter', 'Body Builder']);
            })
            ->map(function ($user) {
                // Set default status if null
                $status = $user->status ?? 'pending';
                
                return [
                    'id' => $user->id,
                    'name' => $user->name ?? $user->username, // Fallback to username if name is null
                    'username' => $user->username,
                    'email' => $user->email,
                    'role' => $user->role,
                    'status' => $status,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at
                ];
            });

        Log::info('Mobile users retrieved for admin:', [
            'user_count' => $users->count()
        ]);
        Log::info('=== ADMIN GET MOBILE USERS DEBUG END ===');

        return response()->json([
            'success' => true,
            'users' => $users
        ]);
    }

    /**
     * Admin: Approve user
     */
    public function approveUser(Request $request, $id)
    {
        Log::info('=== ADMIN APPROVE USER DEBUG START ===');
        Log::info('Approving user ID: ' . $id);
        
        $user = User::find($id);
        
        if (!$user) {
            Log::error('User not found:', ['id' => $id]);
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        $user->update([
            'status' => 'active',
        ]);

        Log::info('User approved successfully: user_id=' . $user->id . ', username=' . $user->username);
        Log::info('=== ADMIN APPROVE USER DEBUG END ===');

        return response()->json([
            'success' => true,
            'message' => 'User approved successfully'
        ]);
    }

    /**
     * Admin: Reject user
     */
    public function rejectUser(Request $request, $id)
    {
        Log::info('=== ADMIN REJECT USER DEBUG START ===');
        Log::info('Rejecting user ID: ' . $id);
        Log::info('Rejection reason: ' . $request->rejection_reason);
        
        $validator = Validator::make($request->all(), [
            'rejection_reason' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            Log::error('Rejection validation failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Rejection reason is required',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::find($id);
        
        if (!$user) {
            Log::error('User not found:', ['id' => $id]);
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        $user->update([
            'status' => 'rejected',
        ]);

        Log::info('User rejected successfully: user_id=' . $user->id . ', username=' . $user->username . ($request->rejection_reason ? ', rejection_reason=' . $request->rejection_reason : ''));
        Log::info('=== ADMIN REJECT USER DEBUG END ===');

        return response()->json([
            'success' => true,
            'message' => 'User rejected successfully'
        ]);
    }

    /**
     * Admin: Deactivate user
     */
    public function deactivateUser(Request $request, $id)
    {
        Log::info('=== ADMIN DEACTIVATE USER DEBUG START ===');
        Log::info('Deactivating user ID: ' . $id);
        
        $user = User::find($id);
        
        if (!$user) {
            Log::error('User not found:', ['id' => $id]);
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        $user->update([
            'status' => 'deactivated',
        ]);

        Log::info('User deactivated successfully: user_id=' . $user->id . ', username=' . $user->username);
        Log::info('=== ADMIN DEACTIVATE USER DEBUG END ===');

        return response()->json([
            'success' => true,
            'message' => 'User deactivated successfully'
        ]);
    }

    /**
     * Admin: Restore user
     */
    public function restoreUser(Request $request, $id)
    {
        Log::info('=== ADMIN RESTORE USER DEBUG START ===');
        Log::info('Restoring user ID: ' . $id);
        
        $user = User::find($id);
        
        if (!$user) {
            Log::error('User not found:', ['id' => $id]);
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        $user->update([
            'status' => 'active',
        ]);

        Log::info('User restored successfully: user_id=' . $user->id . ', username=' . $user->username);
        Log::info('=== ADMIN RESTORE USER DEBUG END ===');

        return response()->json([
            'success' => true,
            'message' => 'User restored successfully'
        ]);
    }

    /**
     * Admin: Get users by role
     */
    public function getUsersByRole(Request $request)
    {
        Log::info('=== ADMIN GET USERS BY ROLE DEBUG START ===');
        
        $validator = Validator::make($request->all(), [
            'role' => 'required|in:painter,body_builder,all'
        ]);

        if ($validator->fails()) {
            Log::error('Role validation failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'Invalid role parameter',
                'errors' => $validator->errors()
            ], 422);
        }

        $role = $request->role;
        
        $query = User::orderBy('created_at', 'desc');
        
        if ($role !== 'all') {
            // Handle both formats - check for both lowercase and capitalized versions
            if ($role === 'painter') {
                $query->where(function($q) {
                    $q->where('role', 'painter')
                      ->orWhere('role', 'Painter');
                });
            } elseif ($role === 'body_builder') {
                $query->where(function($q) {
                    $q->where('role', 'body_builder')
                      ->orWhere('role', 'Body Builder');
                });
            }
        } else {
            // Get both painter and body_builder roles in all formats
            $query->where(function($q) {
                $q->whereIn('role', ['painter', 'body_builder'])
                  ->orWhereIn('role', ['Painter', 'Body Builder']);
            });
        }
        
        $users = $query->get()
            ->map(function ($user) {
                // Set default status if null
                $status = $user->status ?? 'pending';
                
                return [
                    'id' => $user->id,
                    'name' => $user->name ?? $user->username, // Fallback to username if name is null
                    'username' => $user->username,
                    'email' => $user->email,
                    'role' => $user->role,
                    'status' => $status,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at
                ];
            });

        Log::info('Users retrieved by role:', [
            'role' => $role,
            'user_count' => $users->count()
        ]);
        Log::info('=== ADMIN GET USERS BY ROLE DEBUG END ===');

        return response()->json([
            'success' => true,
            'users' => $users,
            'role' => $role
        ]);
    }

    /**
     * Admin: Delete user
     */
    public function deleteUser(Request $request, $id)
    {
        Log::info('=== ADMIN DELETE USER DEBUG START ===');
        Log::info('Deleting user ID: ' . $id);
        
        $user = User::find($id);
        
        if (!$user) {
            Log::error('User not found:', ['id' => $id]);
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        $user->delete();

        Log::info('User deleted successfully: user_id=' . $user->id . ', username=' . $user->username);
        Log::info('=== ADMIN DELETE USER DEBUG END ===');

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully'
        ]);
    }
}
