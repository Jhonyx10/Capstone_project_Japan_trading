<?php

namespace App\Http\Controllers;

use App\Models\JobCategory;
use App\Models\JobType;
use App\Models\JobTypeProcedure;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JobController extends Controller
{
    public function index()
    {
        $categories = JobCategory::with(['jobTypes.procedures'])->where('is_active', true)->get();
        return Inertia::render('JobPage', [
            'categories' => $categories,
        ]);
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $category = JobCategory::create($validated);
        return redirect()->back();
    }

    public function destroyCategory($id)
    {
        $category = JobCategory::findOrFail($id);
        $category->delete();
        return redirect()->back();
    }

    public function storeType(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:job_categories,id',
            'name' => 'required|string|max:255',
            'labor_cost' => 'required|numeric|min:0',
            'est_days' => 'required|integer|min:1',
            'status' => 'required|string|max:50',
        ]);

        $jobType = JobType::create($validated);
        return redirect()->back();
    }

    public function destroyType($id)
    {
        $jobType = JobType::findOrFail($id);
        $jobType->delete();
        return redirect()->back();
    }

    public function storeProcedure(Request $request)
    {
        $validated = $request->validate([
            'job_type_id' => 'required|exists:job_types,id',
            'name' => 'required|string|max:255',
            'step' => 'required|integer|min:1',
            'status' => 'required|string|max:50',
            'description' => 'nullable|string',
        ]);

        $procedure = JobTypeProcedure::create($validated);
        return redirect()->back();
    }

    public function updateProcedure(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'step' => 'required|integer|min:1',
            'status' => 'required|string|max:50',
            'description' => 'nullable|string',
        ]);

        $procedure = JobTypeProcedure::findOrFail($id);
        $procedure->update($validated);
        return redirect()->back();
    }

    public function destroyProcedure($id)
    {
        $procedure = JobTypeProcedure::findOrFail($id);
        $procedure->delete();
        return redirect()->back();
    }

    public function bulkStoreProcedures(Request $request)
    {
        $validated = $request->validate([
            'procedures' => 'required|array',
            'procedures.*.job_type_id' => 'required|exists:job_types,id',
            'procedures.*.name' => 'required|string|max:255',
            'procedures.*.step' => 'required|integer|min:1',
            'procedures.*.status' => 'required|string|max:50',
            'procedures.*.description' => 'nullable|string',
        ]);

        foreach ($validated['procedures'] as $procedureData) {
            JobTypeProcedure::create($procedureData);
        }

        return redirect()->back();
    }
}
