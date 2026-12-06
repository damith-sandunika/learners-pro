<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Ensure Branch Access Middleware
 * 
 * Enforces strict branch-level data isolation.
 * Ensures users can only access data belonging to their branch.
 * Super admins can access all branches.
 * 
 * @package App\Http\Middleware
 */
class EnsureBranchAccess
{
    /**
     * Handle an incoming request.
     * 
     * Validates that the authenticated user has access to the requested branch.
     * Super admins bypass this check.
     * 
     * @param Request $request
     * @param Closure $next
     * @return Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        // SaaS Admins and Company Owners have global access across all branches in their DB
        if ($user && ($user->isSaasAdmin() || $user->isOwner())) {
            return $next($request);
        }

        // Get branch_id from route parameter or request
        $branchId = $request->route('branch') 
            ?? $request->input('branch_id') 
            ?? $request->header('X-Branch-ID');

        // If branch_id is provided, verify user has access
        if ($branchId !== null) {
            $branchId = (int) $branchId;
            
            if (!$user || !$user->canAccessBranch($branchId)) {
                abort(403, 'You do not have access to this branch.');
            }
        }

        // For non-super-admin users, ensure they have a branch_id
        if ($user && !$user->isSaasAdmin() && !$user->branch_id) {
            abort(403, 'Your account is not associated with any branch.');
        }

        return $next($request);
    }
}
