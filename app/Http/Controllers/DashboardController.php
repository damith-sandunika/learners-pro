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
            'userRole' => 'super_admin',
            'isSuperAdmin' => true,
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

                $sessionType = $session->session_type ?? 'Practical';
                $isTheory = strtolower((string) $sessionType) === 'theory';

                if ($isTheory) {
                    // Theory: load all exam_tasks (Theory Lessons) with completion status from examTaskCompletions
                    $allExamTasks = \App\Models\ExamTask::where('is_active', true)
                        ->orderBy('order')
                        ->orderBy('id')
                        ->get();
                    $completions = $session->student->examTaskCompletions()
                        ->with('instructor:id,name')
                        ->orderBy('date', 'desc')
                        ->orderBy('start_time', 'desc')
                        ->get()
                        ->groupBy('exam_task_id');
                    $examTasks = $allExamTasks->map(function ($examTask) use ($completions) {
                        $list = $completions->get($examTask->id, collect());
                        $latest = $list->first();
                        return [
                            'id' => $examTask->id,
                            'task_name' => $examTask->task_name,
                            'description' => $examTask->description,
                            'order' => $examTask->order,
                            'is_completed' => $latest !== null,
                            'completed_by' => $latest && $latest->instructor ? [
                                'id' => $latest->instructor->id,
                                'name' => $latest->instructor->name,
                                'role' => 'instructor',
                                'is_super_admin' => false,
                                'is_branch_manager' => false,
                            ] : null,
                            'completed_at' => $latest && $latest->date ? (is_string($latest->date) ? $latest->date : $latest->date->toISOString()) : null,
                            'instructor_notes' => $latest->notes ?? null,
                        ];
                    })->values()->all();

                    return [
                        'id' => $session->id,
                        'student_id' => $session->student_id,
                        'session_date' => $session->session_date,
                        'start_time' => $session->start_time,
                        'end_time' => $session->end_time,
                        'session_type' => $sessionType,
                        'status' => $session->status?->value ?? $session->status,
                        'is_present' => $session->is_present,
                        'notes' => $session->notes,
                        'instructor_notes' => $session->instructor_notes,
                        'student' => [
                            'id' => $session->student->id,
                            'full_name' => $session->student->full_name,
                            'phone' => $session->student->phone,
                            'license_category' => $session->student->license_category,
                            'profile_picture' => $session->student->profile_picture,
                            'tasks' => [],
                        ],
                        'vehicle' => $session->vehicle ? [
                            'id' => $session->vehicle->id,
                            'vehicle_number' => $session->vehicle->vehicle_number,
                        ] : null,
                        'category_tasks' => [],
                        'exam_tasks' => $examTasks,
                    ];
                }

                // Practical: Load ALL license categories with their tasks (for category tabs)
                $student = $session->student; // Get student from session
                $student->load('licenseCategories');
                $categoriesWithTasks = $student->licenseCategories()->with('tasks')->get()->map(function ($category) use ($student) {
                    $categoryTasks = $category->tasks;
                    $studentTasks = \App\Models\StudentTask::where('student_id', $student->id)
                        ->where('license_category_id', $category->id)
                        ->with('completedBy:id,name,role')
                        ->get()
                        ->keyBy('task_name');
                    $tasks = $categoryTasks->map(function ($task) use ($studentTasks) {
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
                            'completed_at' => $studentTask && $studentTask->is_completed && $studentTask->completed_at ? (is_string($studentTask->completed_at) ? $studentTask->completed_at : $studentTask->completed_at->toISOString()) : null,
                            'instructor_notes' => $studentTask?->instructor_notes,
                        ];
                    })->sortBy('order')->values()->all();
                    return [
                        'id' => $category->id,
                        'letter' => $category->letter,
                        'name' => $category->name,
                        'description' => $category->description,
                        'pivot' => $category->pivot ? [
                            'status' => $category->pivot->status,
                            'result_date' => $category->pivot->result_date ? (is_string($category->pivot->result_date) ? $category->pivot->result_date : $category->pivot->result_date->toISOString()) : null,
                            'retake_date' => $category->pivot->retake_date ? (is_string($category->pivot->retake_date) ? $category->pivot->retake_date : $category->pivot->retake_date->toISOString()) : null,
                        ] : null,
                        'tasks' => $tasks,
                    ];
                })->values()->all();

                return [
                    'id' => $session->id,
                    'student_id' => $session->student_id,
                    'session_date' => $session->session_date,
                    'start_time' => $session->start_time,
                    'end_time' => $session->end_time,
                    'session_type' => $sessionType,
                    'status' => $session->status?->value ?? $session->status,
                    'is_present' => $session->is_present,
                    'notes' => $session->notes,
                    'instructor_notes' => $session->instructor_notes,
                    'student' => [
                        'id' => $session->student->id,
                        'full_name' => $session->student->full_name,
                        'phone' => $session->student->phone,
                        'license_category' => $session->student->license_category,
                        'profile_picture' => $session->student->profile_picture,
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
                    'category_tasks' => [], // Legacy - kept for compatibility
                    'categories_with_tasks' => $categoriesWithTasks, // New: All categories with tasks
                    'exam_tasks' => [],
                ];
            })
            ->filter(); // Remove any null entries that might have been created

        // Get upcoming sessions (today and future)
        $upcomingSessions = \App\Models\PracticalSession::where('instructor_id', $user->id)
            ->whereDate('session_date', '>=', today())
            ->with(['student', 'vehicle', 'student.licenseCategories'])
            ->orderBy('session_date')
            ->orderBy('start_time')
            ->get()
            ->map(function ($session) {
                return [
                    'id' => $session->id,
                    'session_date' => $session->session_date,
                    'start_time' => $session->start_time,
                    'end_time' => $session->end_time,
                    'session_type' => $session->session_type ?? 'Practical',
                    'status' => $session->status,
                    'student_id' => $session->student_id,
                    'student' => $session->student ? [
                        'id' => $session->student->id,
                        'full_name' => $session->student->full_name,
                        'index_number' => $session->student->index_number,
                        'license_category' => $session->student->license_category,
                        'profile_picture' => $session->student->profile_picture,
                    ] : null,
                    'vehicle' => $session->vehicle ? [
                        'id' => $session->vehicle->id,
                        'vehicle_number' => $session->vehicle->vehicle_number,
                        'model' => $session->vehicle->model,
                    ] : null,
                ];
            })
            ->filter(function ($session) {
                // Filter out sessions where student is null
                return $session['student'] !== null;
            });

        // Get latest notifications for Instructors with read status
        $user = auth()->user();
        $latestNotifications = $this->getLatestNotifications($user);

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
            'documents' => function ($query) {
                $query->orderBy('uploaded_at', 'desc');
            },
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
            'examTasks' => function ($query) {
                $query->with(['examTask', 'completedBy:id,name,role'])->orderBy('exam_task_id');
            },
            'examTaskCompletions' => function ($query) {
                $query->with(['examTask', 'instructor:id,name'])->orderBy('date', 'desc')->orderBy('start_time', 'desc');
            },
            'examAttempts' => function ($query) {
                $query->orderBy('attempt_number', 'desc');
            },
            'branch',
        ]);
        
        // Get license category and its tasks
        $licenseCategory = $student->getLicenseCategoryModel();
        $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);
        
        // Build exam tasks (theory lessons) with completion from StudentExamTask + examTaskCompletions
        $allExamTasks = \App\Models\ExamTask::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get();
        $examTasks = $allExamTasks->map(function ($examTask) use ($student) {
            $set = $student->examTasks->firstWhere('exam_task_id', $examTask->id);
            $comp = $student->examTaskCompletions->first(fn ($c) => (int) $c->exam_task_id === (int) $examTask->id);
            $fromTask = $set && $set->is_completed;
            $fromComp = $comp !== null;
            $isCompleted = $fromTask || $fromComp;
            $completedAt = null;
            $completedBy = null;
            if ($fromTask && $set->completedBy) {
                $completedAt = $set->completed_at;
                $completedBy = ['id' => $set->completedBy->id, 'name' => $set->completedBy->name, 'role' => $set->completedBy->role ?? 'instructor', 'is_super_admin' => $set->completedBy->isSuperAdmin(), 'is_branch_manager' => $set->completedBy->isBranchManager()];
            } elseif ($fromComp && $comp->instructor) {
                $completedAt = $comp->date;
                $completedBy = ['id' => $comp->instructor->id, 'name' => $comp->instructor->name, 'role' => 'instructor', 'is_super_admin' => false, 'is_branch_manager' => false];
            }
            return [
                'id' => $examTask->id,
                'task_name' => $examTask->task_name,
                'description' => $examTask->description,
                'order' => $examTask->order,
                'is_completed' => $isCompleted,
                'completed_at' => $completedAt,
                'completed_by' => $completedBy,
            ];
        })->values()->all();
        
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
        $user = auth()->user();
        $latestNotifications = $this->getLatestNotifications($user);

        return Inertia::render('Dashboards/Student', [
            'userRole' => 'student',
            'student' => $student,
            'categoryTasks' => $categoryTasks->toArray(), // Ensure it's an array
            'examTasks' => $examTasks,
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
            'documents' => function ($query) {
                $query->orderBy('uploaded_at', 'desc');
            },
            'tasks' => function ($query) {
                // Load ALL tasks regardless of who completed them (Admin or Instructor)
                // Include completedBy relationship with role to determine admin status
                $query->with('completedBy:id,name,role')->orderBy('order');
            },
            'examTasks' => function ($query) {
                $query->with(['examTask', 'completedBy:id,name,role'])->orderBy('exam_task_id');
            },
            'examTaskCompletions' => function ($query) {
                $query->with(['examTask', 'instructor:id,name'])->orderBy('date', 'desc')->orderBy('start_time', 'desc');
            },
            'quizResults' => function ($query) {
                $query->with('quiz')->orderBy('completed_at', 'desc');
            },
            'licenseCategories', // Load license categories with pivot data
        ]);

        // Get all license categories for this student with their tasks
        $categoriesWithTasks = $student->licenseCategories()->with('tasks')->get()->map(function ($category) use ($student) {
            // Get tasks for this category
            $categoryTasks = $category->tasks;
            
            // Match student tasks to category tasks by task_name AND license_category_id
            $tasksWithStatus = $categoryTasks->map(function ($categoryTask) use ($student, $category) {
                // Find student task matching this category task's name AND category_id
                $studentTask = $student->tasks->first(function ($st) use ($categoryTask, $category) {
                    return $st->task_name === $categoryTask->task_name 
                        && $st->license_category_id == $category->id;
                });
                
                // If student task doesn't exist, create a virtual one based on category task
                if (!$studentTask) {
                    return [
                        'id' => 'cat_' . $categoryTask->id, // Virtual ID
                        'task_name' => $categoryTask->task_name,
                        'description' => $categoryTask->description,
                        'order' => $categoryTask->order,
                        'is_completed' => false,
                        'completed_at' => null,
                        'completed_by' => null,
                        'instructor_notes' => null,
                        'category_id' => $category->id,
                    ];
                }
                
                // Transform student task to include category_id and properly format completed_by
                $taskArray = $studentTask->toArray();
                $taskArray['category_id'] = $category->id;
                
                // Ensure completed_by is properly formatted
                if ($taskArray['is_completed'] && $studentTask->completedBy) {
                    $taskArray['completed_by'] = [
                        'id' => $studentTask->completedBy->id,
                        'name' => $studentTask->completedBy->name,
                        'role' => $studentTask->completedBy->role,
                    ];
                } else {
                    $taskArray['completed_by'] = null;
                }
                
                return $taskArray;
            })->sortBy('order')->values();
            
            return [
                'id' => $category->id,
                'letter' => $category->letter,
                'name' => $category->name,
                'description' => $category->description,
                'pivot' => $category->pivot,
                'tasks' => $tasksWithStatus,
            ];
        });

        // Legacy: Get single license category for backward compatibility
        $licenseCategory = $student->getLicenseCategoryModel();
        $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);
        
        // Build exam tasks (theory lessons) with completion from StudentExamTask + examTaskCompletions
        $allExamTasks = \App\Models\ExamTask::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get();
        $examTasks = $allExamTasks->map(function ($examTask) use ($student) {
            $set = $student->examTasks->firstWhere('exam_task_id', $examTask->id);
            $comp = $student->examTaskCompletions->first(fn ($c) => (int) $c->exam_task_id === (int) $examTask->id);
            $fromTask = $set && $set->is_completed;
            $fromComp = $comp !== null;
            $isCompleted = $fromTask || $fromComp;
            $completedAt = null;
            $completedBy = null;
            if ($fromTask && $set->completedBy) {
                $completedAt = $set->completed_at;
                $completedBy = ['id' => $set->completedBy->id, 'name' => $set->completedBy->name, 'role' => $set->completedBy->role ?? 'instructor', 'is_super_admin' => $set->completedBy->isSuperAdmin(), 'is_branch_manager' => $set->completedBy->isBranchManager()];
            } elseif ($fromComp && $comp->instructor) {
                $completedAt = $comp->date;
                $completedBy = ['id' => $comp->instructor->id, 'name' => $comp->instructor->name, 'role' => 'instructor', 'is_super_admin' => false, 'is_branch_manager' => false];
            }
            return [
                'id' => $examTask->id,
                'task_name' => $examTask->task_name,
                'description' => $examTask->description,
                'order' => $examTask->order,
                'is_completed' => $isCompleted,
                'completed_at' => $completedAt,
                'completed_by' => $completedBy,
            ];
        })->values()->all();

        return Inertia::render('Students/Progress', [
            'student' => $student,
            'categoryTasks' => $categoryTasks, // Legacy support (single category)
            'categoriesWithTasks' => $categoriesWithTasks, // New: All categories with tasks
            'examTasks' => $examTasks,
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

            return $notifications;
        } catch (\Exception $e) {
            \Log::error('Error fetching notifications in DashboardController: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Student Online Booking Page
     * 
     * @param Request $request
     * @return Response
     */
    public function studentOnlineBooking(Request $request): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isStudent()) {
            abort(403, 'Only students can access this page.');
        }

        return Inertia::render('Students/OnlineBooking');
    }
}
