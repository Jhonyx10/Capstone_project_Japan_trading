<?php

use App\Http\Controllers\CustomerDashboardController;
use App\Http\Controllers\CustomerRequestController;
use App\Http\Controllers\CustomerVehicleController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\InventoryMovementController;
use App\Http\Controllers\InventoryRequestController;
use App\Http\Controllers\JobController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PaymentPageController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RepairJobController;
use App\Http\Controllers\RepairRequestController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\WorkerController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\CustomerInvoiceController;

Route::get('/', function () {
    return Inertia::render('Home', [
        'canLogin' => Route::has('login'),
    ]);
});

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::get('/customer/dashboard', [CustomerDashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('customer.dashboard');

Route::middleware(['auth', 'customer'])->group(function () {
    Route::get('/customer/vehicles', [CustomerVehicleController::class, 'index'])->name('customer.vehicles.index');
    Route::post('/customer/vehicles', [CustomerVehicleController::class, 'store'])->name('customer.vehicles.store');
    Route::get('/customer/repair-requests', [RepairRequestController::class, 'index'])->name('customer.repair-requests.index');
    Route::post('/customer/repair-requests', [RepairRequestController::class, 'store'])->name('customer.repair-requests.store');
    Route::get('/customer/repair-requests/track', [RepairRequestController::class, 'track'])->name('customer.repair-requests.track');
    Route::get('/customer/invoices', [CustomerInvoiceController::class, 'index'])->name('customer.invoices.index');
    Route::get('/customer/payment', function () {
    return Inertia::render('Customer/PaymentPage');
})->name('customer.payment');
});

// PayMongo payment redirect routes (no auth required for webhook callbacks)
Route::get('/payment/success/{invoice_id}', [PaymentController::class, 'paymentSuccess'])->name('payment.success');
Route::get('/payment/failed/{invoice_id}', [PaymentController::class, 'paymentFailed'])->name('payment.failed');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'admin'])->group(function () {
    Route::get('/workers', [WorkerController::class, 'index'])->name('workers.index');
    Route::post('/workers', [WorkerController::class, 'store'])->name('workers.store');
    Route::get('/workers/{id}/profile', [WorkerController::class, 'viewProfile'])->name('workers.profile.view');
    Route::get('/workers/{id}/profile/edit', [WorkerController::class, 'editProfile'])->name('workers.profile.edit');
    Route::put('/workers/{id}/profile', [WorkerController::class, 'updateProfile'])->name('workers.profile.update');

    Route::get('/vehicles', [VehicleController::class, 'index'])->name('vehicles.index');
    Route::post('/vehicles', [VehicleController::class, 'store'])->name('vehicles.store');

    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory.index');
    Route::post('/inventory/categories', [InventoryController::class, 'storeCategory'])->name('inventory.categories.store');
    Route::post('/inventory/items', [InventoryController::class, 'storeItem'])->name('inventory.items.store');
    Route::put('/inventory/items/{id}', [InventoryController::class, 'updateItem'])->name('inventory.items.update');
    Route::delete('/inventory/items/{id}', [InventoryController::class, 'destroyItem'])->name('inventory.items.destroy');
    Route::delete('/inventory/categories/{id}', [InventoryController::class, 'destroyCategory'])->name('inventory.categories.destroy');

    Route::get('/inventory/items/{item}/movements', [InventoryMovementController::class, 'index'])->name('inventory.items.movements.index');
    Route::post('/inventory/items/{item}/movements', [InventoryMovementController::class, 'store'])->name('inventory.items.movements.store');
    Route::get('/inventory/movements/{movement}', [InventoryMovementController::class, 'show'])->name('inventory.movements.show');
    Route::get('/inventory/movements/page', [InventoryMovementController::class, 'page'])->name('inventory.movements.page');
    Route::get('/inventory-movements', [InventoryMovementController::class, 'page'])->name('inventory.movements');
    // Alias for easier access

    // Existing route line stays unchanged

    Route::get('/jobs', [JobController::class, 'index'])->name('jobs.index');
    Route::post('/jobs/categories', [JobController::class, 'storeCategory'])->name('jobs.categories.store');
    Route::delete('/jobs/categories/{id}', [JobController::class, 'destroyCategory'])->name('jobs.categories.destroy');
    Route::post('/jobs/types', [JobController::class, 'storeType'])->name('jobs.types.store');
    Route::delete('/jobs/types/{id}', [JobController::class, 'destroyType'])->name('jobs.types.destroy');
    Route::post('/jobs/procedures', [JobController::class, 'storeProcedure'])->name('jobs.procedures.store');
    Route::post('/jobs/procedures/bulk', [JobController::class, 'bulkStoreProcedures'])->name('jobs.procedures.bulk');
    Route::put('/jobs/procedures/{id}', [JobController::class, 'updateProcedure'])->name('jobs.procedures.update');
    Route::delete('/jobs/procedures/{id}', [JobController::class, 'destroyProcedure'])->name('jobs.procedures.destroy');

    Route::get('/repair-jobs', [RepairJobController::class, 'index'])->name('repair-jobs.index');
    Route::post('/repair-jobs', [RepairJobController::class, 'store'])->name('repair-jobs.store');
    Route::put('/repair-jobs/{id}', [RepairJobController::class, 'update'])->name('repair-jobs.update');
    Route::delete('/repair-jobs/{id}', [RepairJobController::class, 'destroy'])->name('repair-jobs.destroy');
    Route::get('/repair-jobs/{id}/flow', [RepairJobController::class, 'showFlow'])->name('repair-jobs.flow');

    Route::get('/customer-requests', [CustomerRequestController::class, 'index'])->name('customer-requests.index');
    Route::put('/customer-requests/{id}/status', [CustomerRequestController::class, 'updateStatus'])->name('customer-requests.update-status');

    Route::get('/inventory-requests', [InventoryRequestController::class, 'index'])->name('inventory-requests.index');
    Route::post('/inventory-requests/{id}/approve', [InventoryRequestController::class, 'approve'])->name('inventory-requests.approve');
    Route::post('/inventory-requests/{id}/reject', [InventoryRequestController::class, 'reject'])->name('inventory-requests.reject');
});

require __DIR__.'/auth.php';
