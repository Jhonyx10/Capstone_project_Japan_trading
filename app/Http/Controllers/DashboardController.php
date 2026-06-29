<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\InventoryItem;
use App\Models\RepairJob;
use App\Models\RepairRequest;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\WorkerProfile;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // Total Revenue from invoices
        $totalRevenue = Invoice::where('payment_status', 'completed')->sum('total_amount');
        $revenueThisMonth = Invoice::where('payment_status', 'completed')
            ->whereMonth('paid_at', now()->month)
            ->whereYear('paid_at', now()->year)
            ->sum('total_amount');
        $revenueLastMonth = Invoice::where('payment_status', 'completed')
            ->whereMonth('paid_at', now()->subMonth()->month)
            ->whereYear('paid_at', now()->subMonth()->year)
            ->sum('total_amount');

        // Calculate revenue growth percentage
        $revenueGrowth = 0;
        if ($revenueLastMonth > 0) {
            $revenueGrowth = (($revenueThisMonth - $revenueLastMonth) / $revenueLastMonth) * 100;
        }

        // Total Orders (Repair Jobs)
        $totalOrders = RepairJob::count();
        $ordersThisMonth = RepairJob::whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();
        $ordersLastMonth = RepairJob::whereMonth('created_at', now()->subMonth()->month)
            ->whereYear('created_at', now()->subMonth()->year)
            ->count();

        // Calculate orders growth percentage
        $ordersGrowth = 0;
        if ($ordersLastMonth > 0) {
            $ordersGrowth = (($ordersThisMonth - $ordersLastMonth) / $ordersLastMonth) * 100;
        }

        // Total Customers (users with customer role)
        $totalCustomers = User::where('role', 'customer')->count();
        $customersThisMonth = User::where('role', 'customer')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();
        $customersLastMonth = User::where('role', 'customer')
            ->whereMonth('created_at', now()->subMonth()->month)
            ->whereYear('created_at', now()->subMonth()->year)
            ->count();

        // Calculate customers growth percentage
        $customersGrowth = 0;
        if ($customersLastMonth > 0) {
            $customersGrowth = (($customersThisMonth - $customersLastMonth) / $customersLastMonth) * 100;
        }

        // Pending Orders (Repair Jobs with pending status)
        $pendingOrders = RepairJob::where('status', 'pending')->count();

        // Additional stats from other models
        $totalVehicles = Vehicle::count();
        $totalInventoryItems = InventoryItem::count();
        $lowStockItems = InventoryItem::where('quantity', '<=', 10)->count();
        $totalWorkers = WorkerProfile::count();
        $activeRepairJobs = RepairJob::where('status', 'in_progress')->count();
        $completedRepairJobs = RepairJob::where('status', 'completed')->count();
        $pendingRepairRequests = RepairRequest::where('status', 'pending')->count();

        // Recent orders (latest repair jobs with invoices)
        $recentOrders = RepairJob::with(['repairRequest.invoice', 'vehicle', 'user'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($job) {
                return [
                    'id' => $job->id,
                    'order_number' => 'RJ-' . str_pad($job->id, 4, '0', STR_PAD_LEFT),
                    'vehicle' => $job->vehicle ? $job->vehicle->make . ' ' . $job->vehicle->model : 'N/A',
                    'assigned_to' => $job->user ? $job->user->name : 'Unassigned',
                    'status' => $job->status,
                    'created_at' => $job->created_at->diffForHumans(),
                    'amount' => $job->repairRequest && $job->repairRequest->invoice 
                        ? $job->repairRequest->invoice->total_amount 
                        : 0,
                ];
            });

        // Inventory summary by category
        $inventoryByCategory = InventoryItem::with('category')
            ->selectRaw('category_id, COUNT(*) as count, SUM(quantity) as total_quantity, SUM(price * quantity) as total_value')
            ->groupBy('category_id')
            ->get()
            ->map(function ($item) {
                return [
                    'category' => $item->category ? $item->category->name : 'Uncategorized',
                    'count' => $item->count,
                    'total_quantity' => $item->total_quantity,
                    'total_value' => $item->total_value,
                ];
            });

        // Repair jobs by status
        $repairJobsByStatus = RepairJob::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get()
            ->pluck('count', 'status');

        return Inertia::render('Dashboard', [
            'stats' => [
                'totalRevenue' => $totalRevenue,
                'revenueGrowth' => $revenueGrowth,
                'totalOrders' => $totalOrders,
                'ordersGrowth' => $ordersGrowth,
                'totalCustomers' => $totalCustomers,
                'customersGrowth' => $customersGrowth,
                'pendingOrders' => $pendingOrders,
                'totalVehicles' => $totalVehicles,
                'totalInventoryItems' => $totalInventoryItems,
                'lowStockItems' => $lowStockItems,
                'totalWorkers' => $totalWorkers,
                'activeRepairJobs' => $activeRepairJobs,
                'completedRepairJobs' => $completedRepairJobs,
                'pendingRepairRequests' => $pendingRepairRequests,
            ],
            'recentOrders' => $recentOrders,
            'inventoryByCategory' => $inventoryByCategory,
            'repairJobsByStatus' => $repairJobsByStatus,
        ]);
    }
}
