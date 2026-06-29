<?php

namespace App\Http\Controllers;

use App\Models\RepairRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomerRequestController extends Controller
{
    /**
     * Display all customer requests with their invoices for admin.
     */
    public function index()
    {
        $repairRequests = RepairRequest::with(['vehicle.user', 'invoice'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($request) {
                $request->job_types = $request->jobTypes()->get();
                return $request;
            });

        return Inertia::render('CustomerRequest', [
            'repairRequests' => $repairRequests,
        ]);
    }

    /**
     * Update the status of a repair request.
     */
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,processing,completed,cancelled',
        ]);

        $repairRequest = RepairRequest::findOrFail($id);
        $repairRequest->update([
            'status' => $validated['status'],
        ]);

        return back()->with('success', 'Status updated successfully');
    }
}
