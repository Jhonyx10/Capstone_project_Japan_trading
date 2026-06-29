<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    /**
     * Display the vehicles page.
     */
    public function index(): Response
    {
        $vehicles = Vehicle::with('user')->get();

        return Inertia::render('AdminVehiclePage', [
            'vehicles' => $vehicles,
        ]);
    }

    /**
     * Store a newly created vehicle in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'brand' => 'required|string|max:255',
            'model' => 'required|string|max:255',
            'body_type' => 'required|string|max:255',
            'engine_type' => 'required|string|max:255',
            'transmission' => 'required|string|max:255',
            'chassis_number' => 'required|string|unique:vehicles,chassis_number',
            'status' => 'required|string|max:255',
        ]);

        $validated['user_id'] = Auth::id();

        Vehicle::create($validated);

        return redirect()->route('vehicles.index')->with('success', 'Vehicle added successfully.');
    }
}
