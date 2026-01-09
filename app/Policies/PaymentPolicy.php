<?php

namespace App\Policies;

use App\Models\Payment;
use App\Models\User;
use App\UserRole;

/**
 * Payment Policy
 * 
 * Defines authorization rules for payment-related actions.
 * Enforces strict branch-level data isolation for payments.
 * 
 * @package App\Policies
 */
class PaymentPolicy
{
    /**
     * Determine whether the user can view any payments.
     * 
     * Super admins can view all payments.
     * Branch users can only view payments from their branch.
     * 
     * @param User $user
     * @return bool
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [
            UserRole::SUPER_ADMIN,
            UserRole::BRANCH_ADMIN,
            UserRole::RECEPTIONIST,
        ], true);
    }

    /**
     * Determine whether the user can view a specific payment.
     * 
     * Super admins can view all payments.
     * Branch users can only view payments from their branch.
     * 
     * @param User $user
     * @param Payment $payment
     * @return bool
     */
    public function view(User $user, Payment $payment): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only access payments from their branch
        return $user->canAccessBranch($payment->branch_id);
    }

    /**
     * Determine whether the user can create payments.
     * 
     * Super admins, branch admins, and receptionists can create payments.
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
     * Determine whether the user can update a payment.
     * 
     * Super admins and branch admins can update payments.
     * Receptionists can update payments they recorded.
     * 
     * @param User $user
     * @param Payment $payment
     * @return bool
     */
    public function update(User $user, Payment $payment): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only update payments from their branch
        if (!$user->canAccessBranch($payment->branch_id)) {
            return false;
        }

        // Branch admins can update any payment in their branch
        if ($user->isBranchAdmin()) {
            return true;
        }

        // Receptionists can only update payments they recorded
        return $user->role === UserRole::RECEPTIONIST 
            && $payment->recorded_by === $user->id;
    }

    /**
     * Determine whether the user can delete a payment.
     * 
     * Only super admins and branch admins can delete payments.
     * 
     * @param User $user
     * @param Payment $payment
     * @return bool
     */
    public function delete(User $user, Payment $payment): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only delete payments from their branch
        if (!$user->canAccessBranch($payment->branch_id)) {
            return false;
        }

        return $user->isBranchAdmin();
    }

    /**
     * Determine whether the user can restore a deleted payment.
     * 
     * Only super admins and branch admins can restore payments.
     * 
     * @param User $user
     * @param Payment $payment
     * @return bool
     */
    public function restore(User $user, Payment $payment): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        // Ensure user can only restore payments from their branch
        if (!$user->canAccessBranch($payment->branch_id)) {
            return false;
        }

        return $user->isBranchAdmin();
    }

    /**
     * Determine whether the user can permanently delete a payment.
     * 
     * Only super admins can permanently delete payments.
     * 
     * @param User $user
     * @param Payment $payment
     * @return bool
     */
    public function forceDelete(User $user, Payment $payment): bool
    {
        return $user->isSuperAdmin();
    }
}
