<?php

use App\Http\Controllers\Mobile\BodyBuilderController;
use App\Http\Controllers\Mobile\PainterController;
use App\Http\Controllers\Mobile\WorkerController;
use App\Http\Controllers\MobileController;
use App\Http\Controllers\PaymentController;
use Illuminate\Support\Facades\Route;

Route::get('/test', function () {
    return response()->json([
        'message' => 'API is working'
    ]);
});

// Route::post('/mobile/login', [MobileController::class, 'login']);
Route::post('/payments/process', [PaymentController::class, 'processPayment']);
Route::get('/payments/invoice/{repairRequestId}', [PaymentController::class, 'getInvoice']);
Route::post('/payments/webhook', [PaymentController::class, 'handleWebhook'])->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class]);
Route::get('/payments/test-webhook', [PaymentController::class, 'testWebhook']);
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/mobile/logout', [MobileController::class, 'logout']);
    Route::get('/mobile/me', [MobileController::class, 'me']);

    // Route::middleware('worker')->prefix('mobile/worker')->group(function () {
    //     Route::get('/dashboard', [WorkerController::class, 'dashboard']);
    //     Route::get('/jobs', [WorkerController::class, 'jobs']);
    //     Route::put('/jobs/{id}/status', [WorkerController::class, 'updateStatus']);
    // });
});


Route::prefix('mobile')->group(function () {
    // Authentication Routes
    Route::post('/login', [MobileController::class, 'login']);
    Route::post('/register', [MobileController::class, 'register']);
    
    // Protected Routes
    Route::middleware('auth:sanctum')->group(function () {
        // User Profile
        Route::get('/profile', [MobileController::class, 'getProfile']);
        Route::put('/profile', [MobileController::class, 'updateProfile']);
        Route::post('/logout', [MobileController::class, 'logout']);
        
        // Painter Routes
        Route::prefix('painter')->group(function () {
            Route::get('/jobs', [PainterController::class, 'getPainterJobs']);
            Route::get('/jobs/{jobId}', [PainterController::class, 'getJobDetails']);
            Route::put('/jobs/{jobId}/status', [PainterController::class, 'updateJobStatus']);
            Route::post('/jobs/{jobId}/accept', [PainterController::class, 'acceptJob']);
            Route::post('/jobs/{jobId}/decline', [PainterController::class, 'declineJob']);
            Route::get('/jobs/{jobId}/steps', [PainterController::class, 'getJobSteps']);
            Route::put('/jobs/{jobId}/steps/{stepId}/status', [PainterController::class, 'updateStepStatus']);
            Route::post('/jobs/{jobId}/inventory', [PainterController::class, 'requestInventoryItem']);
            Route::get('/inventory/categories', [PainterController::class, 'getInventoryCategories']);
            Route::get('/inventory/category/{categoryId}', [PainterController::class, 'getInventoryByCategory']);
            // Route::post('/inventory/request', [PainterController::class, 'requestInventory']);
            
            // Painter Profile Routes
            Route::get('/profile', [PainterController::class, 'getPainterProfile']);
            Route::put('/profile', [PainterController::class, 'updatePainterProfile']);
            
            // Work History Routes
            Route::get('/work-history', [PainterController::class, 'getWorkHistory']);
            Route::get('/work-history/{jobId}', [PainterController::class, 'getWorkHistoryJobDetails']);
            
            // Jobs List Screen Route
            Route::get('/jobs-list', [PainterController::class, 'getPainterJobsList']);
        });
        
        // Body Builder Routes
        Route::prefix('body-builder')->group(function () {
            Route::get('/projects', [BodyBuilderController::class, 'getBodyBuilderProjects']);
            Route::get('/projects/{projectId}', [BodyBuilderController::class, 'getProjectDetails']);
            Route::get('/projects/{projectId}/steps', [BodyBuilderController::class, 'getProjectSteps']);
            Route::put('/projects/{projectId}/status', [BodyBuilderController::class, 'updateProjectStatus']);
            Route::post('/projects/{projectId}/accept', [BodyBuilderController::class, 'acceptProject']);
            Route::post('/projects/{projectId}/decline', [BodyBuilderController::class, 'declineProject']);
            Route::put('/projects/{projectId}/steps/{stepId}/status', [BodyBuilderController::class, 'updateStepStatus']);
            Route::post('/projects', [BodyBuilderController::class, 'createProject']);
            Route::post('/projects/{projectId}/inventory', [BodyBuilderController::class, 'requestInventoryItem']);
            Route::post('/projects/{projectId}/inventory/request', [BodyBuilderController::class, 'requestInventory']);
            Route::get('/inventory/categories', [BodyBuilderController::class, 'getInventoryCategories']);
            Route::get('/inventory/category/{categoryId}', [BodyBuilderController::class, 'getInventoryByCategory']);
            
            // Body Builder Profile Routes
            Route::get('/profile', [BodyBuilderController::class, 'getBodyBuilderProfile']);
            Route::put('/profile', [BodyBuilderController::class, 'updateBodyBuilderProfile']);
            
            // Work History Routes
            Route::get('/work-history', [BodyBuilderController::class, 'getWorkHistory']);
            Route::get('/work-history/{projectId}', [BodyBuilderController::class, 'getWorkHistoryProjectDetails']);
        });
    });
});
