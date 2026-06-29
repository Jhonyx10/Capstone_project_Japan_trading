<?php

namespace App\Http\Controllers;

use App\Models\InventoryRequest;
use App\Models\InventoryItem;
use App\Models\InventoryMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class InventoryRequestController extends Controller
{
    /**
     * Display all inventory requests for admin.
     */
    public function index()
    {
        $inventoryRequests = InventoryRequest::with([
            'user',
            'inventoryItem',
            'repairJob',
            'step'
        ])
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('RequestInventory', [
            'inventoryRequests' => $inventoryRequests,
        ]);
    }

    /**
     * Approve an inventory request and create inventory movement.
     */
    public function approve(Request $request, $id)
    {
        $validated = $request->validate([
            'quantity_approved' => 'required|numeric|min:0.01',
        ]);

        $inventoryRequest = InventoryRequest::findOrFail($id);

        // Check if already approved
        if ($inventoryRequest->status === 'approved') {
            return back()->with('error', 'This request has already been approved.');
        }

        // Check if inventory item has enough quantity
        $inventoryItem = $inventoryRequest->inventoryItem;
        if ($inventoryItem->quantity < $validated['quantity_approved']) {
            return back()->with('error', 'Insufficient inventory quantity available.');
        }

        DB::beginTransaction();
        try {
            // Update the inventory request status
            $inventoryRequest->approve($validated['quantity_approved']);

            // Deduct from inventory
            $inventoryItem->decrement('quantity', $validated['quantity_approved']);

            // Create inventory movement record
            InventoryMovement::create([
                'inventory_item_id' => $inventoryItem->id,
               'type' => 'out',
                'quantity' => $validated['quantity_approved'],
                'user_id' => $inventoryRequest->user_id,
                'reference_type' => 'inventory_request',
                'reference_id' => $inventoryRequest->id,
                'notes' => "Approved inventory request #{$inventoryRequest->id} for repair job #{$inventoryRequest->repair_job_id}",
            ]);

            DB::commit();
            return back()->with('success', 'Inventory request approved and inventory deducted successfully.');
        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Failed to approve inventory request: ' . $e->getMessage());
        }
    }

    /**
     * Reject an inventory request.
     */
    public function reject($id)
    {
        $inventoryRequest = InventoryRequest::findOrFail($id);

        if ($inventoryRequest->status === 'approved') {
            return back()->with('error', 'Cannot reject an already approved request.');
        }

        $inventoryRequest->reject();

        return back()->with('success', 'Inventory request rejected successfully.');
    }
}
