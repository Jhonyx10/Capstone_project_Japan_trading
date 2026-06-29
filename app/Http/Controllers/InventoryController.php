<?php

namespace App\Http\Controllers;

use App\Models\InventoryCategory;
use App\Models\InventoryItem;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    /**
     * Display the inventory page.
     */
    public function index(): Response
    {
        $categories = InventoryCategory::with('items')->get();
        $items = InventoryItem::with('category')->get();

        return Inertia::render('InventoryPage', [
            'categories' => $categories,
            'items' => $items,
        ]);
    }

    /**
     * Store a newly created category in storage.
     */
    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        InventoryCategory::create($validated);

        return redirect()->route('inventory.index')->with('success', 'Category added successfully.');
    }

    /**
     * Store a newly created inventory item in storage.
     */
    public function storeItem(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => 'nullable|exists:inventory_categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'unit_type' => 'required|in:qty,liters',
            'quantity' => 'required|numeric|min:0',
            'price' => 'required|numeric|min:0',
            'type' => 'required|in:consumable,borrowable',
            'status' => 'required|string|max:255',
        ]);

        InventoryItem::create($validated);

        return redirect()->route('inventory.index')->with('success', 'Inventory item added successfully.');
    }

    /**
     * Update the specified inventory item.
     */
    public function updateItem(Request $request, $id): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => 'nullable|exists:inventory_categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'unit_type' => 'required|in:qty,liters',
            'quantity' => 'required|numeric|min:0',
            'price' => 'required|numeric|min:0',
            'type' => 'required|in:consumable,borrowable',
            'status' => 'required|string|max:255',
        ]);

        $item = InventoryItem::findOrFail($id);
        $item->update($validated);

        return redirect()->route('inventory.index')->with('success', 'Inventory item updated successfully.');
    }

    /**
     * Remove the specified inventory item.
     */
    public function destroyItem($id): RedirectResponse
    {
        $item = InventoryItem::findOrFail($id);
        $item->delete();

        return redirect()->route('inventory.index')->with('success', 'Inventory item deleted successfully.');
    }

    /**
     * Remove the specified category.
     */
    public function destroyCategory($id): RedirectResponse
    {
        $category = InventoryCategory::findOrFail($id);
        $category->delete();

        return redirect()->route('inventory.index')->with('success', 'Category deleted successfully.');
    }
}
