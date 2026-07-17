<?php

namespace App\Http\Controllers;

use App\Services\DashboardService;
use App\Services\SuperAdminService;
use App\Services\VehicleService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Dashboard Controller
 * 
 * Handles dashboard display with analytics and statistics.
 * Uses DashboardService for branch-specific data or SuperAdminService for global data.
 * Global Scopes automatically filter data by branch_id for regular users.
 * Super admins see aggregated data from all branches.
 * 
 * @package App\Http\Controllers
 */
class DashboardController extends Controller
{
    /**
     * Dashboard Service instance.
     * 
     * @var DashboardService
     */
    protected DashboardService $dashboardService;

    /**
     * Super Admin Service instance.
     * 
     * @var SuperAdminService
     */
    protected SuperAdminService $superAdminService;

    /**
     * Vehicle Service instance.
     * 
     * @var VehicleService
     */
    protected VehicleService $vehicleService;

    /**
     * Constructor.
     * 
     * @param DashboardService $dashboardService
     * @param SuperAdminService $superAdminService
     * @param VehicleService $vehicleService
     */
    public function __construct(DashboardService $dashboardService, SuperAdminService $superAdminService, VehicleService $vehicleService)
    {
        $this->dashboardService = $dashboardService;
        $this->superAdminService = $superAdminService;
        $this->vehicleService = $vehicleService;
    }

    /**
     * Display the dashboard.
     * 
     * Shows role-specific dashboards:
     * - Super Admin: Global aggregated data from all branches
     * - Branch Manager: Full control over their branch (analytics, management)
     * - Instructor: Training-focused (schedule, attendance, logbook)
     * - Student: Personal portal (profile, payments, progress, quiz)
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $user = auth()->user();

        if (!$user) {
            return redirect()->route('login');
        }

        // Route based on user role
        switch ($user->role) {
            case \App\UserRole::SAAS_ADMIN:
                return $this->superAdminDashboard($request);
            
            case \App\UserRole::MANAGER:
            case \App\UserRole::OWNER:
                return $this->branchManagerDashboard($request);
            
                // Fallback for any other roles
                return $this->branchManagerDashboard($request);
        }
    }

    /**
     * Super Admin Dashboard
     * 
     * @param Request $request
     * @return Response
     */
    protected function superAdminDashboard(Request $request): Response
    {
        $revenueTimeRange = $request->get('revenue_time_range', 'today');
        $enrollmentTimeRange = $request->get('enrollment_time_range', 'last_6_months');
        $branchId = $request->get('branch_id') ? (int) $request->get('branch_id') : null;
        
        $globalStats = $this->superAdminService->getGlobalStats($branchId);
        $revenueChartData = $this->superAdminService->getRevenueByTimeRange($revenueTimeRange, $branchId);
        $enrollmentChartData = $this->superAdminService->getStudentEnrollmentsByTimeRange($enrollmentTimeRange, $branchId);
        $branches = \App\Models\Branch::withoutGlobalScopes()->get(['id', 'name']);
        $expiringVehicles = $this->vehicleService->getExpiringSoonVehicles(14);
        
        // Get latest notifications for Super Admin with read status
        $user = auth()->user();
        $latestNotifications = $this->getLatestNotifications($user);

        return Inertia::render('Dashboard', [
            'userRole' => 'saas_admin',
            'isSaasAdmin' => true,
            'stats' => $globalStats,
            'revenueChartData' => $revenueChartData,
            'enrollmentChartData' => $enrollmentChartData,
            'revenueTimeRange' => $revenueTimeRange,
            'enrollmentTimeRange' => $enrollmentTimeRange,
            'selectedBranchId' => $branchId,
            'branches' => $branches,
            'expiringVehicles' => $expiringVehicles,
            'latestNotifications' => $latestNotifications,
        ]);
    }

    /**
     * Branch Manager Dashboard
     * 
     * @param Request $request
     * @return Response
     */
    protected function branchManagerDashboard(Request $request): Response
    {
        $revenueTimeRange = $request->get('revenue_time_range', 'today');
        $enrollmentTimeRange = $request->get('enrollment_time_range', 'last_6_months');
        
        $stats = $this->dashboardService->getDashboardStats($revenueTimeRange);
        $revenueChartData = $this->dashboardService->getRevenueByTimeRange($revenueTimeRange);
        $enrollmentChartData = $this->dashboardService->getStudentEnrollmentsByTimeRange($enrollmentTimeRange);
        $expiringVehicles = $this->dashboardService->getExpiringSoonVehicles();
        
        // Get latest notifications for Branch Manager with read status
        $user = auth()->user();
        $latestNotifications = $this->getLatestNotifications($user);

        return Inertia::render('Dashboard', [
            'userRole' => 'manager',
            'isSaasAdmin' => false,
            'stats' => $stats,
            'revenueChartData' => $revenueChartData,
            'enrollmentChartData' => $enrollmentChartData,
            'revenueTimeRange' => $revenueTimeRange,
            'enrollmentTimeRange' => $enrollmentTimeRange,
            'expiringVehicles' => $expiringVehicles,
            'latestNotifications' => $latestNotifications,
        ]);
    }

    /**
     * Get latest notifications for the authenticated user
     * 
     * @param \App\Models\User $user
     * @return array
     */
    protected function getLatestNotifications($user): array
    {
        if (!$user) {
            return [];
        }

        try {
            // Map user role to notification target role
            $targetRole = match($user->role?->value) {
                'saas_admin' => 'Super Admin',
                'manager' => 'Branch Manager',
                'owner' => 'Branch Owner',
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

            return $notifications;
        } catch (\Exception $e) {
            \Log::error('Error fetching notifications in DashboardController: ' . $e->getMessage());
            return [];
        }
    }

}
