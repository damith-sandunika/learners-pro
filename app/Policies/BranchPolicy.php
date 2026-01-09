<?php

namespace App\Policies;

use App\Models\Branch;
use App\Models\User;
use App\UserRole;

/**
 * Branch Policy
 * 
 * Defines authorization rules for branch-related actions.
 * Enforces strict branch-level access control.
 * 
 * @package App\Policies
 */
class BranchPolicy
{
    /**
     * Determine whether the user can view any branches.
     * 
     * Super admins can view all branches.
     * Branch admins can only view their own branch.
     * 
     * @param User $user
     * @return bool
     */
    public function viewAny(User $user): bool
    {
        return $user->isSuperAdmin() || $user->isBranchAdmin();
    }

    /**
     * Determine whether the user can view a specific branch.
     * 
     * Super admins can view all branches.
     * Branch admins can only view their own branch.
     * 
     * @param User $user
     * @param Branch $branch
     * @return bool
     */
    public function view(User $user, Branch $branch): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->branch_id === $branch->id && $user->isBranchAdmin();
    }

    /**
     * Determine whether the user can create branches.
     * 
     * Only super admins can create new branches.
     * 
     * @param User $user
     * @return bool
     */
    public function create(User $user): bool
    {
        return $user->isSuperAdmin();
    }

    /**
     * Determine whether the user can update a branch.
     * 
     * Super admins can update any branch.
     * Branch admins can only update their own branch.
     * 
     * @param User $user
     * @param Branch $branch
     * @return bool
     */
    public function update(User $user, Branch $branch): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->branch_id === $branch->id && $user->isBranchAdmin();
    }

    /**
     * Determine whether the user can delete a branch.
     * 
     * Only super admins can delete branches.
     * 
     * @param User $user
     * @param Branch $branch
     * @return bool
     */
    public function delete(User $user, Branch $branch): bool
    {
        return $user->isSuperAdmin();
    }

    /**
     * Determine whether the user can restore a deleted branch.
     * 
     * Only super admins can restore branches.
     * 
     * @param User $user
     * @param Branch $branch
     * @return bool
     */
    public function restore(User $user, Branch $branch): bool
    {
        return $user->isSuperAdmin();
    }

    /**
     * Determine whether the user can permanently delete a branch.
     * 
     * Only super admins can permanently delete branches.
     * 
     * @param User $user
     * @param Branch $branch
     * @return bool
     */
    public function forceDelete(User $user, Branch $branch): bool
    {
        return $user->isSuperAdmin();
    }
}
