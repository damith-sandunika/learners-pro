<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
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

Route::middleware(['auth', 'verified'])->prefix('student')->name('student.')->group(function () {
    Route::get('/progress', [DashboardController::class, 'studentProgress'])->name('progress');
    Route::get('/payments', [DashboardController::class, 'studentPayments'])->name('payments');
    Route::get('/quizzes', [DashboardController::class, 'studentQuizzes'])->name('quizzes');
});

// Instructor routes
Route::middleware(['auth', 'verified'])->prefix('instructor')->name('instructor.')->group(function () {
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

    // Students routes - protected by auth and Global Scope
    // Exclude update from resource and define separately to allow POST for file uploads
    Route::resource('students', \App\Http\Controllers\StudentController::class)->except(['update']);
    // Allow both PATCH and POST for update route (POST needed for file uploads)
    Route::match(['patch', 'post'], '/students/{student}', [\App\Http\Controllers\StudentController::class, 'update'])->name('students.update');

    // Document routes - protected by auth and Global Scope (via student relationship)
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

    // Payments routes - protected by auth and Global Scope
    Route::resource('payments', \App\Http\Controllers\PaymentController::class)->except(['show', 'edit', 'update']);

    // Expenses routes - protected by auth and Global Scope
    Route::resource('expenses', \App\Http\Controllers\ExpenseController::class)->except(['show', 'create', 'edit']);

    // Vehicles routes - protected by auth and Global Scope
    Route::resource('vehicles', \App\Http\Controllers\VehicleController::class);

    // Sessions routes - protected by auth and Global Scope
    Route::resource('sessions', \App\Http\Controllers\SessionController::class);
    Route::post('/sessions/{id}/update-progress', [\App\Http\Controllers\SessionController::class, 'updateProgress'])->name('sessions.update-progress');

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

    // Reports routes - protected by auth and Global Scope
    Route::prefix('reports')->name('reports.')->group(function () {
        Route::get('/', [\App\Http\Controllers\ReportController::class, 'index'])->name('index');
        Route::get('/monthly-revenue', [\App\Http\Controllers\ReportController::class, 'monthlyRevenue'])->name('monthly-revenue');
        Route::get('/student-profile/{student}', [\App\Http\Controllers\ReportController::class, 'studentProfile'])->name('student-profile');
        Route::get('/export/financial-summary', [\App\Http\Controllers\ReportController::class, 'exportFinancialSummary'])->name('export.financial-summary');
        Route::get('/export/student-performance', [\App\Http\Controllers\ReportController::class, 'exportStudentPerformance'])->name('export.student-performance');
        Route::get('/export/vehicle-costs', [\App\Http\Controllers\ReportController::class, 'exportVehicleCosts'])->name('export.vehicle-costs');
        Route::get('/export/outstanding-balances', [\App\Http\Controllers\ReportController::class, 'exportOutstandingBalances'])->name('export.outstanding-balances');
    });

    // Branch routes - Super admins can manage all branches
    Route::resource('branches', \App\Http\Controllers\BranchController::class)
        ->middleware('super_admin');

    // User/Staff routes - Super admins and branch managers can manage staff
    Route::resource('users', \App\Http\Controllers\UserController::class);

    // License Categories routes - Super Admin only
    Route::resource('license-categories', \App\Http\Controllers\LicenseCategoryController::class)
        ->middleware('super_admin');
});

require __DIR__.'/auth.php';
