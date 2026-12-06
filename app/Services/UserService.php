<?php

namespace App\Services;

use App\Mail\WelcomeStaffMail;
use App\Models\User;
use App\UserRole;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

/**
 * User Service
 * 
 * Handles all business logic related to user/staff management.
 * Super admins can manage all users, regular admins can manage users in their branch.
 * 
 * @package App\Services
 */
class UserService extends BaseService
{
    /**
     * Get all users.
     * 
     * Super admins see all users, regular users see only users from their branch.
     * Filters out users with invalid roles to prevent enum errors.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator|Collection
     */
    public function getAllUsers(array $filters = [], int $perPage = 15)
    {
        $user = $this->getUser();
        $query = User::query();

        // SaaS Admins and Company Owners see all users in their DB; branch users see only their branch
        if (!$user || (!$user->isSaasAdmin() && !$user->isOwner())) {
            $query->where('branch_id', $user?->getBranchId());
        }

        // Exclude students from staff list - they are managed separately
        $query->where('role', '!=', UserRole::STUDENT->value);

        // Only valid staff roles (excluding student, which is handled above)
        $validRoles = array_filter(UserRole::values(), fn($role) => $role !== UserRole::STUDENT->value);
        $query->whereIn('role', $validRoles);

        // Apply filters
        if (isset($filters['branch_id'])) {
            $query->where('branch_id', $filters['branch_id']);
        }

        if (isset($filters['role'])) {
            $query->where('role', $filters['role']);
        }

        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $query->with('branch')
            ->orderBy('name');

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get a user by ID.
     * 
     * @param int $id
     * @return User
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getUserById(int $id): User
    {
        $user = $this->getUser();
        $query = User::query();

        // SaaS Admins and Company Owners can access any user in their DB; others only their branch
        if (!$user || (!$user->isSaasAdmin() && !$user->isOwner())) {
            $query->where('branch_id', $user?->getBranchId());
        }

        return $query->with('branch')->findOrFail($id);
    }

    /**
     * Create a new user.
     * 
     * @param array $data
     * @return User
     * @throws \Exception
     */
    public function createUser(array $data): User
    {
        $currentUser = $this->getUser();

        // SECURITY: Set branch_id server-side
        if (!isset($data['branch_id']) || $data['branch_id'] === null) {
            if ($currentUser->isSaasAdmin()) {
                // Super admins must provide branch_id (except for super_admin role)
                if (!isset($data['role']) || $data['role'] !== UserRole::SAAS_ADMIN->value) {
                    throw new \Exception('Branch ID is required for non-super-admin users.');
                }
            } else {
                // Regular users always use their branch_id
                $data['branch_id'] = $currentUser->getBranchId();
            }
        }

        // Hash password if provided
        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        // Set default role if not provided
        if (!isset($data['role'])) {
            $data['role'] = UserRole::MANAGER->value;
        }

        $user = User::create($data);

        // Queue welcome email to staff (not for super_admin or manager)
        $role = $data['role'] ?? $user->getRawOriginal('role');
        if (!in_array($role, [UserRole::SAAS_ADMIN->value, UserRole::MANAGER->value], true)) {
            if (!empty($user->email) && filter_var($user->email, FILTER_VALIDATE_EMAIL)) {
                try {
                    Mail::to($user->email)->queue(new WelcomeStaffMail($user));
                } catch (\Exception $e) {
                    \Log::warning('Failed to queue welcome email to staff: ' . $e->getMessage(), [
                        'user_id' => $user->id,
                    ]);
                }
            }
        }

        return $user;
    }

    /**
     * Update an existing user.
     * 
     * @param int $id
     * @param array $data
     * @return User
     * @throws \Exception
     */
    public function updateUser(int $id, array $data): User
    {
        $user = $this->getUserById($id);

        // Hash password if provided
        if (isset($data['password']) && !empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            // Remove password from data if empty
            unset($data['password']);
        }

        // Only super admins can change branch_id
        $currentUser = $this->getUser();
        if (!$currentUser->isSaasAdmin() && isset($data['branch_id'])) {
            unset($data['branch_id']);
        }

        $user->update($data);

        return $user->fresh(['branch']);
    }

    /**
     * Delete a user.
     * 
     * @param int $id
     * @return bool
     * @throws \Exception
     */
    public function deleteUser(int $id): bool
    {
        $user = $this->getUserById($id);

        // Prevent deleting yourself
        $currentUser = $this->getUser();
        if ($user->id === $currentUser->id) {
            throw new \Exception('You cannot delete your own account.');
        }

        return $user->delete();
    }
}

