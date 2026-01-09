<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Base Service Class
 * 
 * Provides common functionality for all service classes.
 * Implements branch-level data isolation and query scoping.
 * 
 * @package App\Services
 */
abstract class BaseService
{
    /**
     * Get the authenticated user.
     * 
     * @return User|null
     */
    protected function getUser(): ?User
    {
        return auth()->user();
    }

    /**
     * Scope a query to the user's branch.
     * Super admins can access all branches.
     * 
     * @param Builder $query
     * @param string $branchColumn
     * @return Builder
     */
    protected function scopeToBranch(Builder $query, string $branchColumn = 'branch_id'): Builder
    {
        $user = $this->getUser();

        if (!$user) {
            return $query->whereRaw('1 = 0'); // No results for unauthenticated users
        }

        // Super admins can access all branches
        if ($user->isSuperAdmin()) {
            return $query;
        }

        // Scope to user's branch
        return $query->where($branchColumn, $user->getBranchId());
    }

    /**
     * Ensure the model belongs to the user's branch.
     * 
     * @param Model $model
     * @param string $branchColumn
     * @return bool
     * @throws \Illuminate\Auth\Access\AuthorizationException
     */
    protected function ensureBranchAccess(Model $model, string $branchColumn = 'branch_id'): bool
    {
        $user = $this->getUser();

        if (!$user) {
            abort(403, 'Unauthenticated.');
        }

        // Super admins can access all branches
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Check if model belongs to user's branch
        $modelBranchId = $model->getAttribute($branchColumn);
        
        if (!$user->canAccessBranch($modelBranchId)) {
            abort(403, 'You do not have access to this resource.');
        }

        return true;
    }
}

