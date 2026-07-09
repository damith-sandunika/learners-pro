<?php

namespace App\Http\Controllers;

use App\Services\BranchService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Inertia\Inertia;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;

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
        
        $branches->transform(function ($branch) {
            if ($branch->image) {
                $branch->image = asset('storage/' . $branch->image);
            }
            return $branch;
        });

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
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:5120'],
            'map_url' => ['nullable', 'string', 'max:500'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ], [
            'name.required' => 'Branch name is required.',
            'image.image' => 'Branch image must be an image file.',
        ]);

        $data = $request->only(['name', 'address', 'phone', 'email', 'map_url', 'latitude', 'longitude']);
        if ($request->hasFile('image')) {
            $manager = new ImageManager(new Driver());
            $file = $request->file('image');
            $filename = time() . '_branch_' . \Illuminate\Support\Str::random(5) . '.webp';
            $image = $manager->decode($file)->scaleDown(width: 1200);
            $encoded = $image->encode(new WebpEncoder(quality: 40));
            \Illuminate\Support\Facades\Storage::disk('public')->put('branches/' . $filename, $encoded->toString());
            $data['image'] = 'branches/' . $filename;
        }

        try {
            $this->branchService->createBranch($data);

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
     * @param int|string $id Branch ID (route may pass string from URL; non-numeric values 404).
     * @return Response
     */
    public function show(int|string $id): Response
    {
        if (!is_numeric($id) || (int) $id < 1) {
            abort(404);
        }
        $branch = $this->branchService->getBranchWithDetails((int) $id);
        
        if ($branch->image) {
            $branch->image = asset('storage/' . $branch->image);
        }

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
     * @param int|string $id Branch ID (route may pass string from URL; non-numeric values 404).
     * @return Response
     */
    public function edit(int|string $id): Response
    {
        if (!is_numeric($id) || (int) $id < 1) {
            abort(404);
        }
        $branch = $this->branchService->getBranchWithDetails((int) $id);
        
        if ($branch->image) {
            $branch->image = asset('storage/' . $branch->image);
        }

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
     * @param int|string $id Branch ID (route may pass string from URL; non-numeric values 404).
     * @return RedirectResponse
     */
    public function update(Request $request, int|string $id): RedirectResponse
    {
        if (!is_numeric($id) || (int) $id < 1) {
            abort(404);
        }
        $id = (int) $id;
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:5120'],
            'map_url' => ['nullable', 'string', 'max:500'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ], [
            'name.required' => 'Branch name is required.',
            'image.image' => 'Branch image must be an image file.',
        ]);

        $data = $request->only(['name', 'address', 'phone', 'email', 'map_url', 'latitude', 'longitude']);
        if ($request->hasFile('image')) {
            $manager = new ImageManager(new Driver());
            $file = $request->file('image');
            $filename = time() . '_branch_' . $id . '.webp';
            $image = $manager->decode($file)->scaleDown(width: 1200);
            $encoded = $image->encode(new WebpEncoder(quality: 40));
            \Illuminate\Support\Facades\Storage::disk('public')->put('branches/' . $filename, $encoded->toString());
            $data['image'] = 'branches/' . $filename;
        }

        try {
            $this->branchService->updateBranch($id, $data);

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
     * @param int|string $id Branch ID (route may pass string from URL; non-numeric values 404).
     * @return RedirectResponse
     */
    public function destroy(int|string $id): RedirectResponse
    {
        if (!is_numeric($id) || (int) $id < 1) {
            abort(404);
        }
        $id = (int) $id;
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
