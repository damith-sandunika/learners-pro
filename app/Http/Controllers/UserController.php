<?php

namespace App\Http\Controllers;

use App\Services\UserService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;
use Inertia\Inertia;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;

/**
 * User Controller
 * 
 * Handles HTTP requests related to user/staff management.
 * Super admins can manage all users, regular admins can manage users in their branch.
 * 
 * @package App\Http\Controllers
 */
class UserController extends Controller
{
    /**
     * User Service instance.
     * 
     * @var UserService
     */
    protected UserService $userService;

    /**
     * Constructor.
     * 
     * @param UserService $userService
     */
    public function __construct(UserService $userService)
    {
        $this->userService = $userService;
    }

    /**
     * Display a listing of users.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $filters = [
            'branch_id' => $request->get('branch_id'),
            'role' => $request->get('role'),
            'search' => $request->get('search'),
        ];

        $users = $this->userService->getAllUsers($filters, 15);

        // Get branches for filter (super admins only)
        $branches = null;
        if (auth()->user()?->isSuperAdmin()) {
            $branches = \App\Models\Branch::orderBy('name')->get();
        }

        return Inertia::render('Users/Index', [
            'users' => $users,
            'filters' => $filters,
            'branches' => $branches,
        ]);
    }

    /**
     * Show the form for creating a new user.
     * 
     * @return Response
     */
    public function create(): Response
    {
        // Get branches for selection (super admins only)
        $branches = null;
        if (auth()->user()?->isSuperAdmin()) {
            $branches = \App\Models\Branch::orderBy('name')->get();
        }

        return Inertia::render('Users/Create', [
            'branches' => $branches,
        ]);
    }

    /**
     * Store a newly created user.
     * 
     * @param Request $request
     * @return RedirectResponse
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'branch_id' => ['nullable', 'exists:branches,id'],
            'role' => ['required', 'string', 'in:super_admin,branch_manager,instructor,receptionist,student'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:2048'],
            'experience' => ['nullable', 'string', 'max:100'],
            'bio' => ['nullable', 'string', 'max:500'],
        ], [
            'name.required' => 'Name is required.',
            'email.required' => 'Email is required.',
            'profile_photo.image' => 'Profile photo must be an image file.',
        ]);

        $data = $request->only(['name', 'email', 'password', 'branch_id', 'role', 'experience', 'bio']);
        if ($request->hasFile('profile_photo')) {
            $manager = new ImageManager(new Driver());
            $file = $request->file('profile_photo');
            $filename = time() . '_user_' . \Illuminate\Support\Str::random(5) . '.webp';
            $image = $manager->decode($file)->scaleDown(width: 800);
            $encoded = $image->encode(new WebpEncoder(quality: 40));
            \Illuminate\Support\Facades\Storage::disk('public')->put('profiles/' . $filename, $encoded->toString());
            $data['profile_photo_path'] = 'profiles/' . $filename;
        }

        try {
            $this->userService->createUser($data);

            return redirect()
                ->route('users.index')
                ->with('success', 'User created successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to create user: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified user.
     * 
     * @param int $id
     * @return Response
     */
    public function show(int $id): Response
    {
        $user = $this->userService->getUserById($id);

        return Inertia::render('Users/Show', [
            'user' => $user,
        ]);
    }

    /**
     * Show the form for editing the specified user.
     * 
     * @param int $id
     * @return Response
     */
    public function edit(int $id): Response
    {
        $user = $this->userService->getUserById($id);

        // Get branches for selection (super admins only)
        $branches = null;
        if (auth()->user()?->isSuperAdmin()) {
            $branches = \App\Models\Branch::orderBy('name')->get();
        }

        return Inertia::render('Users/Edit', [
            'user' => $user,
            'branches' => $branches,
        ]);
    }

    /**
     * Update the specified user.
     * 
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email,' . $id],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'branch_id' => ['nullable', 'exists:branches,id'],
            'role' => ['required', 'string', 'in:super_admin,branch_manager,instructor,receptionist,student'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:2048'],
            'experience' => ['nullable', 'string', 'max:100'],
            'bio' => ['nullable', 'string', 'max:500'],
        ], [
            'name.required' => 'Name is required.',
            'email.required' => 'Email is required.',
            'profile_photo.image' => 'Profile photo must be an image file.',
        ]);

        $data = $request->only(['name', 'email', 'password', 'branch_id', 'role', 'experience', 'bio']);
        if ($request->hasFile('profile_photo')) {
            $manager = new ImageManager(new Driver());
            $file = $request->file('profile_photo');
            $filename = time() . '_user_' . $id . '.webp';
            $image = $manager->decode($file)->scaleDown(width: 800);
            $encoded = $image->encode(new WebpEncoder(quality: 40));
            \Illuminate\Support\Facades\Storage::disk('public')->put('profiles/' . $filename, $encoded->toString());
            $data['profile_photo_path'] = 'profiles/' . $filename;
        }

        try {
            $this->userService->updateUser($id, $data);

            return redirect()
                ->route('users.index')
                ->with('success', 'User updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update user: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified user.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
        try {
            $this->userService->deleteUser($id);

            return redirect()
                ->route('users.index')
                ->with('success', 'User deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete user: ' . $e->getMessage());
        }
    }
}
