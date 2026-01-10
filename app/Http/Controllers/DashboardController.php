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
        
        // Get latest notifications for Super Admin with read status
        $user = auth()->user();
        $latestNotifications = (new \App\Http\Controllers\NotificationController())->getLatest($request);

        return Inertia::render('Dashboard', [
            'userRole' => 'super_admin',
            'isSuperAdmin' => true,
            'stats' => $globalStats,
            'revenueChartData' => $revenueChartData,
            'enrollmentChartData' => $enrollmentChartData,
            'revenueTimeRange' => $revenueTimeRange,
            'enrollmentTimeRange' => $enrollmentTimeRange,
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
        $revenueTimeRange = $request->get('revenue_time_range', 'last_week');
        $enrollmentTimeRange = $request->get('enrollment_time_range', 'last_6_months');
        
        $stats = $this->dashboardService->getDashboardStats($revenueTimeRange);
        $revenueChartData = $this->dashboardService->getRevenueByTimeRange($revenueTimeRange);
        $enrollmentChartData = $this->dashboardService->getStudentEnrollmentsByTimeRange($enrollmentTimeRange);
        $expiringVehicles = $this->dashboardService->getExpiringSoonVehicles();
        
        // Get latest notifications for Branch Manager with read status
        $latestNotifications = (new \App\Http\Controllers\NotificationController())->getLatest($request);

        return Inertia::render('Dashboard', [
            'userRole' => 'branch_manager',
            'isSuperAdmin' => false,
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
            ->get()
            ->filter(function ($session) {
                // Filter out sessions where student is null (soft-deleted or orphaned)
                return $session->student !== null;
            })
            ->filter(function ($session) {
                // Filter out sessions where student is null (soft-deleted or orphaned)
                return $session->student !== null;
            })
            ->map(function ($session) {
                // Safety check: ensure student exists (should be filtered, but double-check)
                if (!$session->student) {
                    return null;
                }
                
                // Get license category and its tasks
                $licenseCategory = $session->student->getLicenseCategoryModel();
                $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);
                
                // Get student's tasks with completed_by information
                $studentTasks = \App\Models\StudentTask::where('student_id', $session->student_id)
                    ->with('completedBy:id,name,role')
                    ->get()
                    ->keyBy('task_name');
                
                // Map tasks with completion status and "Completed by" information
                $tasks = collect($categoryTasks)->map(function ($task) use ($studentTasks) {
                    $studentTask = $studentTasks->get($task->task_name);
                    return [
                        'id' => $task->id,
                        'task_name' => $task->task_name,
                        'description' => $task->description,
                        'order' => $task->order,
                        'is_completed' => $studentTask ? $studentTask->is_completed : false,
                        'completed_by' => $studentTask && $studentTask->is_completed && $studentTask->completedBy ? [
                            'id' => $studentTask->completedBy->id ?? null,
                            'name' => $studentTask->completedBy->name ?? null,
                            'role' => $studentTask->completedBy->role?->value ?? $studentTask->completedBy->getRawRoleValue(),
                            'is_super_admin' => $studentTask->completedBy->isSuperAdmin(),
                            'is_branch_manager' => $studentTask->completedBy->isBranchManager(),
                        ] : null,
                        'completed_at' => $studentTask && $studentTask->is_completed ? $studentTask->completed_at?->toISOString() : null,
                        'instructor_notes' => $studentTask?->instructor_notes,
                    ];
                })->sortBy('order')->values();
                
                return [
                    'id' => $session->id,
                    'student_id' => $session->student_id,
                    'session_date' => $session->session_date,
                    'start_time' => $session->start_time,
                    'end_time' => $session->end_time,
                    'status' => $session->status?->value ?? $session->status,
                    'is_present' => $session->is_present,
                    'notes' => $session->notes,
                    'instructor_notes' => $session->instructor_notes,
                    'student' => [
                        'id' => $session->student->id,
                        'full_name' => $session->student->full_name,
                        'phone' => $session->student->phone,
                        'license_category' => $session->student->license_category,
                        'tasks' => $session->student->tasks()
                            ->with('completedBy:id,name,role')
                            ->get()
                            ->map(function ($task) {
                                return [
                                    'id' => $task->id,
                                    'task_name' => $task->task_name,
                                    'description' => $task->description,
                                    'is_completed' => $task->is_completed,
                                    'completed_by' => $task->is_completed && $task->completedBy ? [
                                        'id' => $task->completedBy->id,
                                        'name' => $task->completedBy->name,
                                        'role' => $task->completedBy->role?->value ?? $task->completedBy->getRawRoleValue(),
                                        'is_super_admin' => $task->completedBy->isSuperAdmin(),
                                        'is_branch_manager' => $task->completedBy->isBranchManager(),
                                    ] : null,
                                    'completed_at' => $task->completed_at?->toISOString(),
                                    'instructor_notes' => $task->instructor_notes,
                                ];
                            }),
                    ],
                    'vehicle' => $session->vehicle ? [
                        'id' => $session->vehicle->id,
                        'vehicle_number' => $session->vehicle->vehicle_number,
                    ] : null,
                    'category_tasks' => $tasks,
                ];
            })
            ->filter(); // Remove any null entries that might have been created

        // Get upcoming sessions (next 7 days)
        $upcomingSessions = \App\Models\PracticalSession::where('instructor_id', $user->id)
            ->whereDate('session_date', '>', today())
            ->whereDate('session_date', '<=', now()->addDays(7))
            ->with(['student', 'vehicle'])
            ->orderBy('session_date')
            ->orderBy('start_time')
            ->get();

        // Get latest notifications for Instructors with read status
        $latestNotifications = (new \App\Http\Controllers\NotificationController())->getLatest($request);

        return Inertia::render('Dashboards/Instructor', [
            'userRole' => 'instructor',
            'todaySessions' => $todaySessions,
            'upcomingSessions' => $upcomingSessions,
            'latestNotifications' => $latestNotifications,
        ]);
    }

    /**
     * Student Dashboard
     * 
     * Public method for student dashboard route.
     * 
     * @param Request $request
     * @return Response
     */
    public function studentDashboard(Request $request): Response
    {
        return $this->studentDashboardInternal($request);
    }

    /**
     * Student Dashboard (Internal method)
     * 
     * @param Request $request
     * @return Response
     */
    protected function studentDashboardInternal(Request $request): Response
    {
        $user = auth()->user();
        
        // Find student record by user_id first (most reliable), then fallback to email
        $student = null;
        
        if ($user) {
            // Try to find by user_id (direct link)
            $student = \App\Models\Student::where('user_id', $user->id)->first();
            
            // Fallback: Find by email if user_id not linked yet
            if (!$student && !empty($user->email)) {
                $student = \App\Models\Student::where('email', $user->email)->first();
            }
        }

        if (!$student) {
            // If no student record found, show error message
            return Inertia::render('Dashboards/Student', [
                'userRole' => 'student',
                'student' => null,
                'error' => 'Student profile not found. Please contact your administrator to link your account.',
            ]);
        }

        // Load all required relationships for progress workflow
        $student->load([
            'payments' => function ($query) {
                $query->orderBy('payment_date', 'desc')->limit(10);
            },
            'logbooks' => function ($query) {
                // Load ALL logbook entries with instructor information
                // This ensures attendance and feedback sync across all views
                $query->with('instructor:id,name,role')->orderBy('date', 'desc')->limit(10);
            },
            'practicalSessions' => function ($query) {
                // Load practical sessions with instructor and vehicle
                // This ensures attendance and session data sync across all views
                // NOTE: Removed date filter to show ALL sessions for complete sync
                $query->with([
                    'vehicle:id,vehicle_number,model',
                    'instructor:id,name,role',
                    'markedBy:id,name,role' // Include who marked attendance
                ])
                    ->orderBy('session_date', 'desc')
                    ->orderBy('start_time', 'desc')
                    ->limit(20); // Show more sessions for complete history
            },
            'quizResults' => function ($query) {
                $query->with('quiz')->orderBy('completed_at', 'desc');
            },
            'tasks' => function ($query) {
                // Load ALL tasks regardless of who completed them (Admin or Instructor)
                // Include completedBy relationship with role to determine admin status
                $query->with('completedBy:id,name,role')->orderBy('order');
            },
            'examAttempts' => function ($query) {
                $query->orderBy('attempt_number', 'desc');
            },
            'branch',
        ]);
        
        // Get license category and its tasks
        $licenseCategory = $student->getLicenseCategoryModel();
        $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);
        
        // Calculate best quiz score
        $bestQuizScore = $student->getBestQuizScore();

        // Get available quizzes
        $availableQuizzes = \App\Models\Quiz::where('is_active', true)
            ->with('questions')
            ->get();

        // Get upcoming exam and trial
        $upcomingExam = null;
        $upcomingTrial = null;
        
        if ($student->current_step === 'written_exam' && $student->exam_scheduled_date) {
            $upcomingExam = $student;
        }
        
        if ($student->current_step === 'trial' && $student->trial_date) {
            $upcomingTrial = $student;
        }

        // Build recent activity notifications
        $recentActivity = [];
        
        // Add recent payments
        foreach ($student->payments->take(3) as $payment) {
            $recentActivity[] = [
                'type' => 'payment',
                'message' => "New payment received: " . number_format($payment->amount, 2) . " LKR",
                'date' => $payment->payment_date,
            ];
        }
        
        // Add recent task completions
        foreach ($student->tasks->where('is_completed', true)->take(3) as $task) {
            $recentActivity[] = [
                'type' => 'task',
                'message' => "Practical task '{$task->task_name}' marked as completed",
                'date' => $task->completed_at,
            ];
        }
        
        // Add recent quiz results
        foreach ($student->quizResults->take(3) as $result) {
            $score = $result->score ?? 0;
            $recentActivity[] = [
                'type' => 'quiz',
                'message' => "Quiz '{$result->quiz->title}' completed with {$score}% score",
                'date' => $result->completed_at,
            ];
        }
        
        // Sort by date (most recent first) and limit to 10
        usort($recentActivity, function($a, $b) {
            $dateA = $a['date'] ? strtotime($a['date']) : 0;
            $dateB = $b['date'] ? strtotime($b['date']) : 0;
            return $dateB - $dateA;
        });
        $recentActivity = array_slice($recentActivity, 0, 10);

        // Get latest notifications for Students with read status
        $latestNotifications = (new \App\Http\Controllers\NotificationController())->getLatest($request);

        return Inertia::render('Dashboards/Student', [
            'userRole' => 'student',
            'student' => $student,
            'categoryTasks' => $categoryTasks->toArray(), // Ensure it's an array
            'bestQuizScore' => $bestQuizScore,
            'availableQuizzes' => $availableQuizzes,
            'upcomingExam' => $upcomingExam,
            'upcomingTrial' => $upcomingTrial,
            'recentActivity' => $recentActivity,
            'availableQuizzes' => $availableQuizzes,
            'latestNotifications' => $latestNotifications,
        ]);
    }

    /**
     * Student Progress Page
     * 
     * @param Request $request
     * @return Response
     */
    public function studentProgress(Request $request): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isStudent()) {
            abort(403, 'Only students can access this page.');
        }

        $student = $this->getStudent($user);
        
        if (!$student) {
            return Inertia::render('Students/Progress', [
                'student' => null,
                'error' => 'Student profile not found.',
            ]);
        }

        // Load required relationships
        $student->load([
            'tasks' => function ($query) {
                // Load ALL tasks regardless of who completed them (Admin or Instructor)
                // Include completedBy relationship with role to determine admin status
                $query->with('completedBy:id,name,role')->orderBy('order');
            },
            'quizResults' => function ($query) {
                $query->with('quiz')->orderBy('completed_at', 'desc');
            },
        ]);

        // Get license category and its tasks
        $licenseCategory = $student->getLicenseCategoryModel();
        $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);

        return Inertia::render('Students/Progress', [
            'student' => $student,
            'categoryTasks' => $categoryTasks,
        ]);
    }

    /**
     * Student Payments Page
     * 
     * @param Request $request
     * @return Response
     */
    public function studentPayments(Request $request): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isStudent()) {
            abort(403, 'Only students can access this page.');
        }

        $student = $this->getStudent($user);
        
        if (!$student) {
            return Inertia::render('Students/Payments', [
                'student' => null,
                'payments' => [],
                'error' => 'Student profile not found.',
            ]);
        }

        // Load payments
        $payments = $student->payments()
            ->orderBy('payment_date', 'desc')
            ->get();

        return Inertia::render('Students/Payments', [
            'student' => $student,
            'payments' => $payments,
        ]);
    }

    /**
     * Student Quizzes Page
     * 
     * @param Request $request
     * @return Response
     */
    public function studentQuizzes(Request $request): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isStudent()) {
            abort(403, 'Only students can access this page.');
        }

        $student = $this->getStudent($user);
        
        if (!$student) {
            return Inertia::render('Students/Quizzes', [
                'availableQuizzes' => [],
                'pastAttempts' => [],
                'error' => 'Student profile not found.',
            ]);
        }

        // Get available quizzes
        $availableQuizzes = \App\Models\Quiz::where('is_active', true)
            ->with('questions')
            ->get();

        // Get past quiz attempts
        $pastAttempts = $student->quizResults()
            ->whereNotNull('completed_at')
            ->with('quiz')
            ->orderBy('completed_at', 'desc')
            ->get();

        return Inertia::render('Students/Quizzes', [
            'availableQuizzes' => $availableQuizzes,
            'pastAttempts' => $pastAttempts,
        ]);
    }

    /**
     * Helper method to get student record
     * 
     * @param \App\Models\User $user
     * @return \App\Models\Student|null
     */
    protected function getStudent($user)
    {
        // Try to find by user_id first (most reliable)
        $student = \App\Models\Student::where('user_id', $user->id)->first();
        
        // Fallback: Find by email if user_id not linked yet
        if (!$student && !empty($user->email)) {
            $student = \App\Models\Student::where('email', $user->email)->first();
        }
        
        return $student;
    }
}
