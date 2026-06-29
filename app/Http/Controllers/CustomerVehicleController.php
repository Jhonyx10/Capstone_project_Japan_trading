<?php

namespace App\Http\Controllers;

use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CustomerVehicleController extends Controller
{
    /**
     * Display a listing of the customer's vehicles.
     */
    public function index()
    {
        $vehicles = Vehicle::where('user_id', Auth::id())->get();
        
        return inertia('Customer/CustomerVehicle', [
            'vehicles' => $vehicles,
        ]);
    }

    /**
     * Store a newly created vehicle in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'brand' => 'required|string|max:255',
            'model' => 'required|string|max:255',
            'body_type' => 'required|string|max:255',
            'engine_type' => 'required|string|max:255',
            'transmission' => 'required|string|max:255',
            'chassis_number' => 'required|string|max:255|unique:vehicles,chassis_number',
        ]);

        $vehicle = Vehicle::create([
            'user_id' => Auth::id(),
            'brand' => $validated['brand'],
            'model' => $validated['model'],
            'body_type' => $validated['body_type'],
            'engine_type' => $validated['engine_type'],
            'transmission' => $validated['transmission'],
            'chassis_number' => $validated['chassis_number'],
            'status' => 'not_available',
        ]);

        return back()->with('success', 'Vehicle added successfully!');
    }
}
