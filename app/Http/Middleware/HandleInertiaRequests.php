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
                // Map user role to notification target role
                $targetRole = match($user->role?->value) {
                    'super_admin' => 'Super Admin',
                    'branch_manager' => 'Branch Manager',
                    'instructor' => 'Instructor',
                    'receptionist' => 'Receptionist',
                    'student' => 'Students',
                    default => 'All',
                };

                // Get notifications using the Notification model's forRole scope
                $notifications = \App\Models\Notification::forRole($targetRole)
                    ->with('creator')
                    ->get()
                    ->map(function ($notification) use ($user) {
                        $isRead = $notification->isReadBy($user->id);
                        return [
                            'id' => $notification->id,
                            'title' => $notification->title,
                            'message' => $notification->message,
                            'created_at' => $notification->created_at,
                            'creator' => $notification->creator ? [
                                'id' => $notification->creator->id,
                                'name' => $notification->creator->name,
                                'email' => $notification->creator->email,
                            ] : null,
                            'is_read' => $isRead,
                        ];
                    })
                    ->sortBy([
                        ['is_read', 'asc'], // Unread first (false before true)
                        ['created_at', 'desc'], // Then newest first
                    ])
                    ->values()
                    ->take(5)
                    ->toArray();

                $latestNotifications = $notifications;
            } catch (\Exception $e) {
                // If notifications fail, just return empty array
                \Log::error('Error fetching notifications in middleware: ' . $e->getMessage());
                $latestNotifications = [];
            }
        }
        
        // Get vehicle maintenance alerts (only for Super Admin and Branch Managers, and only after 10:00 AM)
        $maintenanceAlerts = [];
        if ($user && ($user->isSuperAdmin() || $user->isBranchManager())) {
            try {
                $currentTime = now();
                $currentHour = (int) $currentTime->format('H');
                
                // Only show alerts after 10:00 AM
                if ($currentHour >= 10) {
                    $maintenanceAlerts = $this->getMaintenanceAlerts($user);
                }
            } catch (\Exception $e) {
                // If maintenance check fails, just return empty array
                $maintenanceAlerts = [];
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
            'maintenanceAlerts' => $maintenanceAlerts,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'message' => $request->session()->get('message'),
                'generated_username' => $request->session()->get('generated_username'),
                'generated_password' => $request->session()->get('generated_password'),
                'generated_email' => $request->session()->get('generated_email'),
                'new_payment_id' => $request->session()->get('new_payment_id'),
                'print_payment_id' => $request->session()->get('print_payment_id'),
            ],
        ];
    }

    /**
     * Get vehicle maintenance alerts for expiring documents.
     * 
     * Checks vehicles for document expiries (license_expiry, insurance_expiry, emission_test_expiry).
     * Triggers alert if the difference between today and the expiry date is exactly 7, 3, or 1 day(s).
     * 
     * @param \App\Models\User $user
     * @return array
     */
    private function getMaintenanceAlerts($user): array
    {
        $alerts = [];
        $today = \Carbon\Carbon::today();
        $alertDays = [7, 3, 1]; // Days before expiry to trigger alert
        
        // Get vehicles for the user's branch (or all for super admin)
        $vehicles = \App\Models\Vehicle::query();
        
        if (!$user->isSuperAdmin() && $user->branch_id) {
            $vehicles->where('branch_id', $user->branch_id);
        }
        
        $vehicles = $vehicles->where('is_active', true)->get();
        
        foreach ($vehicles as $vehicle) {
            // Check license expiry
            if ($vehicle->license_expiry) {
                $daysUntilExpiry = $today->diffInDays(\Carbon\Carbon::parse($vehicle->license_expiry), false);
                
                if (in_array($daysUntilExpiry, $alertDays)) {
                    $alerts[] = [
                        'vehicle_id' => $vehicle->id,
                        'vehicle_number' => $vehicle->vehicle_number,
                        'model' => $vehicle->model,
                        'vehicle_photo' => $vehicle->vehicle_photo,
                        'document_type' => 'License',
                        'document_type_key' => 'license',
                        'expiry_date' => $vehicle->license_expiry->format('Y-m-d'),
                        'days_until_expiry' => $daysUntilExpiry,
                    ];
                }
            }
            
            // Check insurance expiry
            if ($vehicle->insurance_expiry) {
                $daysUntilExpiry = $today->diffInDays(\Carbon\Carbon::parse($vehicle->insurance_expiry), false);
                
                if (in_array($daysUntilExpiry, $alertDays)) {
                    $alerts[] = [
                        'vehicle_id' => $vehicle->id,
                        'vehicle_number' => $vehicle->vehicle_number,
                        'model' => $vehicle->model,
                        'vehicle_photo' => $vehicle->vehicle_photo,
                        'document_type' => 'Insurance',
                        'document_type_key' => 'insurance',
                        'expiry_date' => $vehicle->insurance_expiry->format('Y-m-d'),
                        'days_until_expiry' => $daysUntilExpiry,
                    ];
                }
            }
            
            // Check emission test expiry
            if ($vehicle->emission_test_expiry) {
                $daysUntilExpiry = $today->diffInDays(\Carbon\Carbon::parse($vehicle->emission_test_expiry), false);
                
                if (in_array($daysUntilExpiry, $alertDays)) {
                    $alerts[] = [
                        'vehicle_id' => $vehicle->id,
                        'vehicle_number' => $vehicle->vehicle_number,
                        'model' => $vehicle->model,
                        'vehicle_photo' => $vehicle->vehicle_photo,
                        'document_type' => 'Emission Test',
                        'document_type_key' => 'emission_test',
                        'expiry_date' => $vehicle->emission_test_expiry->format('Y-m-d'),
                        'days_until_expiry' => $daysUntilExpiry,
                    ];
                }
            }
        }
        
        return $alerts;
    }
}
