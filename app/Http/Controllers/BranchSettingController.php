<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BranchSettingController extends Controller
{
    public function index(Request $request): Response
    {
        $user = auth()->user();
        $branchId = $user->isOwner() && $request->filled('branch_id')
            ? (int) $request->input('branch_id')
            : (int) $user->branch_id;

        $branch = $branchId
            ? Branch::findOrFail($branchId)
            : Branch::orderBy('id')->firstOrFail();

        return Inertia::render('Branches/Settings', [
            'branch' => $branch,
            'branches' => $user->isOwner() ? Branch::orderBy('name')->get(['id', 'name']) : null,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = auth()->user();
        $branchId = $user->isOwner() && $request->filled('branch_id')
            ? (int) $request->input('branch_id')
            : (int) $user->branch_id;

        $branch = Branch::findOrFail($branchId);

        if (!$user->isOwner() && (int) $branch->id !== (int) $user->branch_id) {
            abort(403, 'You can only update your own branch settings.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:191'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:191'],
            'map_url' => ['nullable', 'string', 'max:500'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
        ]);

        $branch->update($validated);

        return back()->with('success', 'Branch settings updated successfully.');
    }
}
