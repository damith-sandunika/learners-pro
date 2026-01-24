<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\LicenseCategory;
use App\Models\Branch;

Route::get('/', function () {
    return Inertia::render('Frontend/Home', [
        'categories' => LicenseCategory::all() ?? [],
        'branches' => Branch::all() ?? [],
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        
    ]);
});

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

Route::get('/student/dashboard', [DashboardController::class, 'studentDashboard'])
    ->middleware(['auth', 'verified'])
    ->name('student.dashboard');

// Student routes - Student role only
Route::middleware(['auth', 'verified', 'role:student'])->prefix('student')->name('student.')->group(function () {
    Route::get('/progress', [DashboardController::class, 'studentProgress'])->name('progress');
    Route::get('/payments', [DashboardController::class, 'studentPayments'])->name('payments');
    Route::get('/quizzes', [DashboardController::class, 'studentQuizzes'])->name('quizzes');
});

// Instructor routes - Instructor role only
Route::middleware(['auth', 'verified', 'role:instructor'])->prefix('instructor')->name('instructor.')->group(function () {
    Route::get('/logbook', [\App\Http\Controllers\InstructorController::class, 'logbook'])->name('logbook');
    Route::get('/salaries', [\App\Http\Controllers\ExpenseController::class, 'instructorSalaries'])->name('salaries');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Notifications routes
    Route::post('/notifications', [\App\Http\Controllers\NotificationController::class, 'store'])->name('notifications.store');
    Route::delete('/notifications/{id}', [\App\Http\Controllers\NotificationController::class, 'destroy'])->name('notifications.destroy');
    Route::post('/notifications/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.mark-read');

    // Push Notification API routes
    Route::prefix('api/push')->name('push.')->group(function () {
        Route::get('/vapid-key', [\App\Http\Controllers\Api\PushNotificationController::class, 'getVapidKey'])->name('vapid-key');
        Route::post('/subscribe', [\App\Http\Controllers\Api\PushNotificationController::class, 'subscribe'])->name('subscribe');
        Route::post('/unsubscribe', [\App\Http\Controllers\Api\PushNotificationController::class, 'unsubscribe'])->name('unsubscribe');
    });

    // Firebase API routes
    Route::prefix('api/firebase')->name('firebase.')->group(function () {
        Route::get('/config', [\App\Http\Controllers\Api\FirebaseController::class, 'getConfig'])->name('config');
        Route::get('/vapid-key', [\App\Http\Controllers\Api\FirebaseController::class, 'getVapidKey'])->name('vapid-key');
    });

    // FCM Token API routes
    Route::prefix('api/fcm')->name('fcm.')->group(function () {
        Route::post('/token', [\App\Http\Controllers\Api\FcmTokenController::class, 'store'])->name('token.store');
        Route::delete('/token', [\App\Http\Controllers\Api\FcmTokenController::class, 'destroy'])->name('token.destroy');
    });

    // Students routes - Admin/Manager/Instructor only (Students can only view their own via student dashboard)
    Route::middleware('role:super_admin,branch_manager,instructor')->group(function () {
        Route::resource('students', \App\Http\Controllers\StudentController::class)->except(['update']);
        // Allow both PATCH and POST for update route (POST needed for file uploads)
        Route::match(['patch', 'post'], '/students/{student}', [\App\Http\Controllers\StudentController::class, 'update'])->name('students.update');
        // Update trial category status
        Route::patch('/students/{student}/trial-category/{category}', [\App\Http\Controllers\StudentController::class, 'updateTrialCategory'])->name('students.update-trial-category');
        // Exam task completions
        Route::post('/students/{student}/exam-task-completions', [\App\Http\Controllers\StudentExamTaskCompletionController::class, 'store'])->name('students.exam-task-completions.store');
        Route::delete('/exam-task-completions/{completion}', [\App\Http\Controllers\StudentExamTaskCompletionController::class, 'destroy'])->name('exam-task-completions.destroy');
    });

    // Document routes - Students can upload their own docs, Admins/Managers can manage all
    Route::post('/students/{student}/documents', [\App\Http\Controllers\DocumentController::class, 'store'])->name('documents.store');
    Route::get('/documents/{id}/view', [\App\Http\Controllers\DocumentController::class, 'view'])->name('documents.view');
    Route::get('/documents/{id}/download', [\App\Http\Controllers\DocumentController::class, 'download'])->name('documents.download');
    Route::delete('/documents/{id}', [\App\Http\Controllers\DocumentController::class, 'destroy'])->name('documents.destroy');

    // Logbook routes - protected by auth and Global Scope (via student relationship)
    Route::post('/students/{student}/logbooks', [\App\Http\Controllers\LogbookController::class, 'store'])->name('logbooks.store');

    // Student Tasks routes - protected by auth and Global Scope (via student relationship)
    Route::post('/students/{student}/tasks', [\App\Http\Controllers\StudentTaskController::class, 'store'])->name('student-tasks.store');
    Route::match(['patch', 'post'], '/student-tasks/{task}', [\App\Http\Controllers\StudentTaskController::class, 'update'])->name('student-tasks.update');
    Route::delete('/student-tasks/{task}', [\App\Http\Controllers\StudentTaskController::class, 'destroy'])->name('student-tasks.destroy');
    
    // Exam task routes
    Route::post('/students/{student}/exam-tasks', [\App\Http\Controllers\StudentExamTaskController::class, 'store'])->name('student-exam-tasks.store');
    Route::match(['patch', 'post'], '/student-exam-tasks/{examTask}', [\App\Http\Controllers\StudentExamTaskController::class, 'update'])->name('student-exam-tasks.update');

    // Payments routes - Admin/Manager only
    Route::resource('payments', \App\Http\Controllers\PaymentController::class)->except(['show', 'edit', 'update'])
        ->middleware('role:super_admin,branch_manager');

    // Expenses routes - Admin/Manager only
    Route::resource('expenses', \App\Http\Controllers\ExpenseController::class)->except(['show', 'create', 'edit'])
        ->middleware('role:super_admin,branch_manager');

    // Vehicles routes - Admin/Manager only
    Route::resource('vehicles', \App\Http\Controllers\VehicleController::class)
        ->middleware('role:super_admin,branch_manager');

    // Sessions routes - Admin/Manager/Instructor only
    Route::middleware('role:super_admin,branch_manager,instructor')->group(function () {
        Route::resource('sessions', \App\Http\Controllers\SessionController::class);
        Route::post('/sessions/{id}/update-progress', [\App\Http\Controllers\SessionController::class, 'updateProgress'])->name('sessions.update-progress');
        Route::post('/sessions/bulk', [\App\Http\Controllers\SessionController::class, 'storeBulk'])->name('sessions.bulk');
    });

    // Examination routes - Super Admin: Paper Management
    Route::prefix('examination')->name('examination.')->middleware('super_admin')->group(function () {
        Route::get('/', [\App\Http\Controllers\QuizController::class, 'index'])->name('index');
        Route::get('/create', [\App\Http\Controllers\QuizController::class, 'create'])->name('create');
        Route::post('/', [\App\Http\Controllers\QuizController::class, 'store'])->name('store');
        Route::get('/{quiz}', [\App\Http\Controllers\QuizController::class, 'show'])->name('show');
        Route::get('/{quiz}/edit', [\App\Http\Controllers\QuizController::class, 'edit'])->name('edit');
        Route::match(['patch', 'post'], '/{quiz}', [\App\Http\Controllers\QuizController::class, 'update'])->name('update');
        Route::delete('/{quiz}', [\App\Http\Controllers\QuizController::class, 'destroy'])->name('destroy');
        
        // Questions management for a specific quiz
        Route::get('/{quiz}/questions', [\App\Http\Controllers\QuestionController::class, 'index'])->name('questions.index');
        Route::get('/{quiz}/questions/create', [\App\Http\Controllers\QuestionController::class, 'create'])->name('questions.create');
        Route::post('/{quiz}/questions', [\App\Http\Controllers\QuestionController::class, 'store'])->name('questions.store');
        Route::get('/questions/{question}/edit', [\App\Http\Controllers\QuestionController::class, 'edit'])->name('questions.edit');
        Route::match(['patch', 'post'], '/questions/{question}', [\App\Http\Controllers\QuestionController::class, 'update'])->name('questions.update');
        Route::delete('/questions/{question}', [\App\Http\Controllers\QuestionController::class, 'destroy'])->name('questions.destroy');
    });

    // Quiz routes - Student functionality for taking timed exams
    Route::prefix('quiz')->name('quiz.')->group(function () {
        Route::get('/available', [\App\Http\Controllers\QuizController::class, 'available'])->name('available');
        Route::get('/{quiz}/start', [\App\Http\Controllers\QuizController::class, 'start'])->name('start');
        Route::post('/{quiz}/submit', [\App\Http\Controllers\QuizController::class, 'submit'])->name('submit');
        Route::get('/result/{result}', [\App\Http\Controllers\QuizResultController::class, 'show'])->name('result');
    });

    // Quiz Results routes - View results
    Route::get('/quiz-results', [\App\Http\Controllers\QuizResultController::class, 'index'])->name('quiz-results.index');

    // Reports routes - Admin/Manager only (Students blocked)
    Route::prefix('reports')->name('reports.')->middleware('role:super_admin,branch_manager')->group(function () {
        Route::get('/', [\App\Http\Controllers\ReportController::class, 'index'])->name('index');
        Route::get('/monthly-revenue', [\App\Http\Controllers\ReportController::class, 'monthlyRevenue'])->name('monthly-revenue');
        Route::get('/student-profile/{student}', [\App\Http\Controllers\ReportController::class, 'studentProfile'])->name('student-profile');
        Route::get('/export/financial-summary', [\App\Http\Controllers\ReportController::class, 'exportFinancialSummary'])->name('export.financial-summary');
        Route::get('/export/student-performance', [\App\Http\Controllers\ReportController::class, 'exportStudentPerformance'])->name('export.student-performance');
        Route::get('/export/vehicle-costs', [\App\Http\Controllers\ReportController::class, 'exportVehicleCosts'])->name('export.vehicle-costs');
        Route::get('/export/outstanding-balances', [\App\Http\Controllers\ReportController::class, 'exportOutstandingBalances'])->name('export.outstanding-balances');
    });

    // DSR Reports routes - Admin/Manager only
    Route::prefix('reports/dsr')->name('dsr-reports.')->middleware('role:super_admin,branch_manager')->group(function () {
        Route::get('/', [\App\Http\Controllers\DsrReportController::class, 'index'])->name('index');
        Route::get('/print/{type}', [\App\Http\Controllers\DsrReportController::class, 'printReport'])->name('print');
        Route::get('/dsr-01/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr01'])->name('dsr-01.download');
        Route::get('/dsr-02/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr02'])->name('dsr-02.download');
        Route::get('/dsr-03/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr03'])->name('dsr-03.download');
        Route::get('/dsr-04/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr04'])->name('dsr-04.download');
        Route::get('/dsr-05/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr05'])->name('dsr-05.download');
    });

    // Branch routes - Super admins can manage all branches
    Route::resource('branches', \App\Http\Controllers\BranchController::class)
        ->middleware('super_admin');

    // User/Staff routes - Super admins and branch managers can manage staff
    Route::resource('users', \App\Http\Controllers\UserController::class)
        ->middleware('role:super_admin,branch_manager');

    // License Categories routes - Super Admin only
    Route::resource('license-categories', \App\Http\Controllers\LicenseCategoryController::class)
        ->middleware('super_admin');
    
    // Exam Tasks routes (for managing theory lessons)
    Route::resource('exam-tasks', \App\Http\Controllers\ExamTaskController::class)
        ->middleware('super_admin');
});

require __DIR__.'/auth.php';
