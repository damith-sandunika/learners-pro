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
            case \App\UserRole::SUPER_ADMIN:
                return $this->superAdminDashboard($request);
            
            case \App\UserRole::BRANCH_MANAGER:
                return $this->branchManagerDashboard($request);
            
            case \App\UserRole::INSTRUCTOR:
                return $this->instructorDashboard($request);
            
            case \App\UserRole::STUDENT:
                return $this->studentDashboard($request);
            
            default:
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
        $revenueTimeRange = $request->get('revenue_time_range', 'last_week');
        $enrollmentTimeRange = $request->get('enrollment_time_range', 'last_6_months');
        
        $globalStats = $this->superAdminService->getGlobalStats($revenueTimeRange);
        $revenueChartData = $this->superAdminService->getRevenueByTimeRange($revenueTimeRange);
        $enrollmentChartData = $this->superAdminService->getStudentEnrollmentsByTimeRange($enrollmentTimeRange);
        $expiringVehicles = $this->vehicleService->getExpiringSoonVehicles(14);

        return Inertia::render('Dashboard', [
            'userRole' => 'super_admin',
            'isSuperAdmin' => true,
            'stats' => $globalStats,
            'revenueChartData' => $revenueChartData,
            'enrollmentChartData' => $enrollmentChartData,
            'revenueTimeRange' => $revenueTimeRange,
            'enrollmentTimeRange' => $enrollmentTimeRange,
            'expiringVehicles' => $expiringVehicles,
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
        $revenueTimeRange = $request->get('revenue_time_range', 'last_week');
        $enrollmentTimeRange = $request->get('enrollment_time_range', 'last_6_months');
        
        $stats = $this->dashboardService->getDashboardStats($revenueTimeRange);
        $revenueChartData = $this->dashboardService->getRevenueByTimeRange($revenueTimeRange);
        $enrollmentChartData = $this->dashboardService->getStudentEnrollmentsByTimeRange($enrollmentTimeRange);
        $expiringVehicles = $this->dashboardService->getExpiringSoonVehicles();

        return Inertia::render('Dashboard', [
            'userRole' => 'branch_manager',
            'isSuperAdmin' => false,
            'stats' => $stats,
            'revenueChartData' => $revenueChartData,
            'enrollmentChartData' => $enrollmentChartData,
            'revenueTimeRange' => $revenueTimeRange,
            'enrollmentTimeRange' => $enrollmentTimeRange,
            'expiringVehicles' => $expiringVehicles,
        ]);
    }

    /**
     * Instructor Dashboard
     * 
     * @param Request $request
     * @return Response
     */
    protected function instructorDashboard(Request $request): Response
    {
        $user = auth()->user();
        
        // Get today's practical sessions for this instructor
        // Note: Global Scope filters by branch_id, but we also need to filter by instructor_id
        $todaySessions = \App\Models\PracticalSession::where('instructor_id', $user->id)
            ->whereDate('session_date', today())
            ->with(['student', 'vehicle'])
            ->orderBy('start_time')
            ->get();

        // Get upcoming sessions (next 7 days)
        $upcomingSessions = \App\Models\PracticalSession::where('instructor_id', $user->id)
            ->whereDate('session_date', '>', today())
            ->whereDate('session_date', '<=', now()->addDays(7))
            ->with(['student', 'vehicle'])
            ->orderBy('session_date')
            ->orderBy('start_time')
            ->get();

        return Inertia::render('Dashboards/Instructor', [
            'userRole' => 'instructor',
            'todaySessions' => $todaySessions,
            'upcomingSessions' => $upcomingSessions,
        ]);
    }

    /**
     * Student Dashboard
     * 
     * @param Request $request
     * @return Response
     */
    protected function studentDashboard(Request $request): Response
    {
        $user = auth()->user();
        
        // Find student record by email
        // Global Scope will automatically filter by branch_id to ensure security
        // If student's email matches user's email and they're in the same branch, it will be found
        $student = \App\Models\Student::where('email', $user->email)->first();

        if (!$student) {
            // If no student record found, show error message
            // This could happen if email doesn't match or student belongs to different branch
            return Inertia::render('Dashboards/Student', [
                'userRole' => 'student',
                'student' => null,
                'error' => 'Student profile not found. Please ensure your email matches your student record or contact administrator.',
            ]);
        }

        // Load all required relationships for progress workflow
        $student->load([
            'payments' => function ($query) {
                $query->orderBy('payment_date', 'desc')->limit(10);
            },
            'logbooks' => function ($query) {
                $query->with('instructor')->orderBy('date', 'desc')->limit(10);
            },
            'practicalSessions' => function ($query) {
                $query->whereDate('session_date', '>=', today())
                    ->with('vehicle')
                    ->orderBy('session_date')
                    ->orderBy('start_time')
                    ->limit(5);
            },
            'quizResults' => function ($query) {
                $query->with('quiz')->orderBy('completed_at', 'desc');
            },
            'branch',
        ]);

        return Inertia::render('Dashboards/Student', [
            'userRole' => 'student',
            'student' => $student,
        ]);
    }
}
