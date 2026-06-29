<?php

namespace App\Http\Controllers;

use App\Models\InventoryMovement;
use App\Models\InventoryItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class InventoryMovementController extends Controller
{
    public function index(InventoryItem $item)
    {
        $movements = $item->movements()
            ->with('user')
            ->latest()
            ->get();

        return response()->json($movements);
    }

    public function store(Request $request, InventoryItem $item)
    {
        $validated = $request->validate([
            'type' => 'required|in:in,out,adjustment',
            'quantity' => 'required|numeric|min:0',
            'unit_type' => 'nullable|in:qty,liters',
            'note' => 'nullable|string',
        ]);

        $movement = $item->movements()->create([
            'type' => $validated['type'],
            'quantity' => $validated['quantity'],
            'unit_type' => $validated['unit_type'] ?? $item->unit_type,
            'note' => $validated['note'] ?? null,
            'user_id' => Auth::id(),
        ]);

        $currentQuantity = (float) $item->quantity;
        $movementQuantity = (float) $movement->quantity;

        if ($movement->type === 'in') {
            $item->quantity = $currentQuantity + $movementQuantity;
        } elseif ($movement->type === 'out') {
            $item->quantity = max(0, $currentQuantity - $movementQuantity);
        } elseif ($movement->type === 'adjustment') {
            $item->quantity = $movement->quantity;
        }

        $item->save();

        return response()->json(
            $movement->load('user'),
            201
        );
    }

    public function show(InventoryMovement $movement)
    {
        return response()->json(
            $movement->load(['inventoryItem', 'user'])
        );
    }

    public function destroy(InventoryMovement $movement)
    {
        $movement->delete();

        return response()->json(null, 204);
    }

    public function page()
    {
        $movements = InventoryMovement::with([
            'inventoryItem',
            'user'
        ])->latest()->get();

        return Inertia::render('Movements', [
            'movements' => $movements
        ]);
    }
}