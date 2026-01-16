<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Ensure Role Access Middleware
 * 
 * Blocks users from accessing routes meant for other roles.
 * Redirects unauthorized users to their respective dashboards with error toast.
 * 
 * @package App\Http\Middleware
 */
class EnsureRoleAccess
{
    /**
     * Handle an incoming request.
     * 
     * @param Request $request
     * @param Closure $next
     * @param string ...$allowedRoles
     * @return Response
     */
    public function handle(Request $request, Closure $next, string ...$allowedRoles): Response
    {
        $user = Auth::user();

        // If user is not authenticated, redirect to login
        if (!$user) {
            return redirect()->route('login');
        }

        // Check if user's role is in the allowed roles
        $userRole = $user->role?->value ?? null;
        
        if (!in_array($userRole, $allowedRoles)) {
            // Redirect based on user role with error message
            $redirectRoute = match($userRole) {
                'student' => 'student.dashboard',
                'instructor' => 'instructor.logbook',
                'branch_manager', 'super_admin' => 'dashboard',
                default => 'dashboard',
            };

            return redirect()
                ->route($redirectRoute)
                ->with('error', 'Access denied. You do not have permission to access this page.');
        }

        return $next($request);
    }
}
