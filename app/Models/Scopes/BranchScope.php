<?php

namespace App\Models\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Auth;

/**
 * Branch Scope
 * 
 * Global Scope for multi-tenancy security.
 * Automatically filters all queries to only show data belonging to the
 * authenticated user's branch_id.
 * 
 * Super admins (users with null branch_id) can see all data.
 * Regular users can only see data from their assigned branch.
 * 
 * This is a CRITICAL security feature that ensures data isolation
 * at the database query level, preventing users from accessing
 * data from other branches.
 * 
 * @package App\Models\Scopes
 */
class BranchScope implements Scope
{
    /**
     * Apply the scope to a given Eloquent query builder.
     * 
     * Automatically adds a WHERE clause to filter by branch_id.
     * If user is super_admin (branch_id is null), no filter is applied.
     * 
     * @param Builder $builder
     * @param Model $model
     * @return void
     */
    public function apply(Builder $builder, Model $model): void
    {
        if (!Auth::hasUser()) {
            // Allow authentication & password reset providers to look up User before login
            if ($model instanceof \App\Models\User) {
                return;
            }
            $builder->whereRaw('1 = 0');
            return;
        }

        $user = Auth::user();

        // SaaS Admins and Company Owners have global access across all branches in their DB
        if ($user->isSaasAdmin() || $user->isOwner()) {
            return;
        }

        // If a non-super-admin user has no branch_id, return no results for security
        if ($user->branch_id === null) {
            $builder->whereRaw('1 = 0');
            return;
        }

        // Regular users can only see data from their branch
        // For models with direct branch_id, filter by it
        // For models like QuizResult that don't have branch_id, filter via relationships
        if (
            $model instanceof \App\Models\QuizResult
            || $model instanceof \App\Models\StudentDocument
            || $model instanceof \App\Models\StudentTask
            || $model instanceof \App\Models\StudentExamTask
            || $model instanceof \App\Models\StudentLogbook
            || $model instanceof \App\Models\ExamAttempt
        ) {
            $builder->whereHas('student', function ($query) use ($user) {
                $query->where('branch_id', $user->branch_id);
            });
        } else {
            // Standard branch_id filtering
            $builder->where('branch_id', $user->branch_id);
        }
    }
}
