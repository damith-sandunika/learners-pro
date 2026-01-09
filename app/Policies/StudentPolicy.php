<?php

namespace App\Policies;

use App\Models\Student;
use App\Models\User;
use App\UserRole;

/**
 * Student Policy
 * 
 * Defines authorization rules for student-related actions.
 * Enforces strict branch-level data isolation for students.
 * 
 * @package App\Policies
 */
class StudentPolicy
{
    /**
     * Determine whether the user can view any students.
     * 
     * Super admins can view all students.
     * Branch users can only view students from their branch.
     * 
     * @param User $user
     * @return bool
     */
    public function viewAny(User $user): bool
    {
        // All authenticated users with appropriate roles can view students
        return in_array($user->role, [
            UserRole::SUPER_ADMIN,
            UserRole::BRANCH_ADMIN,
            UserRole::INSTRUCTOR,
            UserRole::RECEPTIONIST,
        ], true);
    }

    /**
     * Determine whether the user can view a specific student.
     * 
     * Super admins can view all students.
     * Branch users can only view students from their branch.
     * 
     * @param User $user
     * @param Student $student
     * @return bool
     */
    public function view(User $user, Student $student): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only access students from their branch
        return $user->canAccessBranch($student->branch_id);
    }

    /**
     * Determine whether the user can create students.
     * 
     * Super admins and branch admins can create students.
     * Receptionists can also create students in their branch.
     * 
     * @param User $user
     * @return bool
     */
    public function create(User $user): bool
    {
        return in_array($user->role, [
            UserRole::SUPER_ADMIN,
            UserRole::BRANCH_ADMIN,
            UserRole::RECEPTIONIST,
        ], true);
    }

    /**
     * Determine whether the user can update a student.
     * 
     * Super admins can update any student.
     * Branch admins and receptionists can update students in their branch.
     * 
     * @param User $user
     * @param Student $student
     * @return bool
     */
    public function update(User $user, Student $student): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only update students from their branch
        if (!$user->canAccessBranch($student->branch_id)) {
            return false;
        }

        return in_array($user->role, [
            UserRole::BRANCH_ADMIN,
            UserRole::RECEPTIONIST,
        ], true);
    }

    /**
     * Determine whether the user can delete a student.
     * 
     * Only super admins and branch admins can delete students.
     * 
     * @param User $user
     * @param Student $student
     * @return bool
     */
    public function delete(User $user, Student $student): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only delete students from their branch
        if (!$user->canAccessBranch($student->branch_id)) {
            return false;
        }

        return $user->isBranchAdmin();
    }

    /**
     * Determine whether the user can restore a deleted student.
     * 
     * Only super admins and branch admins can restore students.
     * 
     * @param User $user
     * @param Student $student
     * @return bool
     */
    public function restore(User $user, Student $student): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only restore students from their branch
        if (!$user->canAccessBranch($student->branch_id)) {
            return false;
        }

        return $user->isBranchAdmin();
    }

    /**
     * Determine whether the user can permanently delete a student.
     * 
     * Only super admins can permanently delete students.
     * 
     * @param User $user
     * @param Student $student
     * @return bool
     */
    public function forceDelete(User $user, Student $student): bool
    {
        return $user->isSuperAdmin();
    }
}
