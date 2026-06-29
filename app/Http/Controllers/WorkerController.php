<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\WorkerProfile;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class WorkerController extends Controller
{
    /**
     * Display the workers page.
     */
    public function index(): Response
    {
        $workers = User::whereIn('role', ['body_builder', 'painter'])
                        ->orderByDesc('created_at')->get();

        return Inertia::render('WorkerPage', [
            'workers' => $workers,
        ]);
    }

    /**
     * Store a newly created worker in storage.
     */
    public function store(Request $Request): RedirectResponse
    {
        $validated = $Request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:body_builder,painter',
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
        ]);

        return redirect()->route('workers.index')->with('success', 'Worker added successfully.');
    }

    /**
     * Show the worker profile.
     */
    public function viewProfile($id): Response
    {
        $worker = User::with('workerProfile')->findOrFail($id);

        return Inertia::render('WorkerProfileView', [
            'worker' => $worker,
        ]);
    }

    /**
     * Show the form for editing the worker profile.
     */
    public function editProfile($id): Response
    {
        $worker = User::with('workerProfile')->findOrFail($id);

        return Inertia::render('WorkerProfileEdit', [
            'worker' => $worker,
        ]);
    }

    /**
     * Update the worker profile.
     */
    public function updateProfile(Request $request, $id): RedirectResponse
    {
        $worker = User::findOrFail($id);

        $validated = $request->validate([
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'date_of_birth' => 'nullable|date',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:20',
            'skills' => 'nullable|string',
            'experience' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        WorkerProfile::updateOrCreate(
            ['user_id' => $worker->id],
            $validated
        );

        return redirect()->route('workers.index')->with('success', 'Worker profile updated successfully.');
    }
}
