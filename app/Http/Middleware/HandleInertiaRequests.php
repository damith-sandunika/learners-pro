<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Handle an incoming request.
     * 
     * Bypass Inertia for PDF downloads and other file downloads.
     * 
     * For PDF routes, bypass Inertia handling to allow direct file downloads.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, \Closure $next)
    {
        // Check if this is a PDF download request (only export routes)
        // If so, bypass Inertia middleware to allow direct file download
        if ($request->routeIs('reports.export.*') || 
            $request->routeIs('reports.monthly-revenue') || 
            $request->routeIs('reports.student-profile')) {
            // Skip Inertia handling for PDF downloads only
            // Continue to next middleware without Inertia wrapping
            return $next($request);
        }

        // For all other routes (including reports.index), use standard Inertia handling
        return parent::handle($request, $next);
    }

    /**
     * Define the props that are shared by default.
     * 
     * Shares authenticated user data with all Inertia pages.
     * Includes role and branch information for multi-tenancy.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        
        // Get latest notifications for authenticated users
        $latestNotifications = [];
        if ($user) {
            try {
                $notificationController = new \App\Http\Controllers\NotificationController();
                $latestNotifications = $notificationController->getLatest($request)->toArray();
            } catch (\Exception $e) {
                // If notifications fail, just return empty array
                $latestNotifications = [];
            }
        }
        
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role?->value ?? null,
                    'branch_id' => $user->branch_id,
                    'is_super_admin' => $user->isSuperAdmin(),
                    'is_admin' => $user->isAdmin(),
                    'is_branch_manager' => $user->isBranchManager(),
                    'is_instructor' => $user->isInstructor(),
                    'is_student' => $user->isStudent(),
                ] : null,
            ],
            'latestNotifications' => $latestNotifications,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'message' => $request->session()->get('message'),
                'generated_username' => $request->session()->get('generated_username'),
                'generated_password' => $request->session()->get('generated_password'),
                'generated_email' => $request->session()->get('generated_email'),
            ],
        ];
    }
}
