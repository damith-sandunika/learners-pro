<?php

namespace App\Http\Controllers;

use App\Services\BranchService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Branch Controller
 * 
 * Handles HTTP requests related to branch management.
 * Super admins can see all branches, regular users see only their branch.
 * 
 * @package App\Http\Controllers
 */
class BranchController extends Controller
{
    /**
     * Branch Service instance.
     * 
     * @var BranchService
     */
    protected BranchService $branchService;

    /**
     * Constructor.
     * 
     * @param BranchService $branchService
     */
    public function __construct(BranchService $branchService)
    {
        $this->branchService = $branchService;
    }

    /**
     * Display a listing of branches.
     * 
     * Super admins see all branches, regular users see only their branch.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $branches = $this->branchService->getAllBranches();

        return Inertia::render('Branches/Index', [
            'branches' => $branches,
        ]);
    }

    /**
     * Show the form for creating a new branch.
     * 
     * Only super admins can create branches.
     * Middleware ensures access control.
     * 
     * @return Response
     */
    public function create(): Response
    {
        return Inertia::render('Branches/Create');
    }

    /**
     * Store a newly created branch.
     * 
     * Only super admins can create branches.
     * Middleware ensures access control.
     * 
     * @param Request $request
     * @return RedirectResponse
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
        ], [
            'name.required' => 'Branch name is required.',
            'name.max' => 'Branch name cannot exceed 255 characters.',
            'address.max' => 'Address cannot exceed 500 characters.',
            'phone.max' => 'Phone number cannot exceed 20 characters.',
            'email.email' => 'Please provide a valid email address.',
            'email.max' => 'Email cannot exceed 255 characters.',
        ]);

        try {
            $this->branchService->createBranch($request->only(['name', 'address', 'phone', 'email']));

            return redirect()->route('branches.index')
                ->with('success', 'Branch created successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Failed to create branch: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified branch with all related data.
     * 
     * @param int $id
     * @return Response
     */
    public function show(int $id): Response
    {
        $branch = $this->branchService->getBranchWithDetails($id);

        return Inertia::render('Branches/Show', [
            'branch' => $branch,
        ]);
    }

    /**
     * Show the form for editing the specified branch.
     * 
     * Only super admins can edit branches.
     * Middleware ensures access control.
     * 
     * @param int $id
     * @return Response
     */
    public function edit(int $id): Response
    {
        $branch = $this->branchService->getBranchWithDetails($id);

        return Inertia::render('Branches/Edit', [
            'branch' => $branch,
        ]);
    }

    /**
     * Update the specified branch.
     * 
     * Only super admins can update branches.
     * Middleware ensures access control.
     * 
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
        ], [
            'name.required' => 'Branch name is required.',
            'name.max' => 'Branch name cannot exceed 255 characters.',
            'address.max' => 'Address cannot exceed 500 characters.',
            'phone.max' => 'Phone number cannot exceed 20 characters.',
            'email.email' => 'Please provide a valid email address.',
            'email.max' => 'Email cannot exceed 255 characters.',
        ]);

        try {
            $this->branchService->updateBranch($id, $request->only(['name', 'address', 'phone', 'email']));

            return redirect()->route('branches.show', $id)
                ->with('success', 'Branch updated successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Failed to update branch: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified branch.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
        try {
            $this->branchService->deleteBranch($id);

            return redirect()->route('branches.index')
                ->with('success', 'Branch deleted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to delete branch: ' . $e->getMessage());
        }
    }
}
