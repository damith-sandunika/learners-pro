<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Models\LicenseCategory;
use App\Models\Branch;
use App\Models\User;
use App\Models\Student;
use App\UserRole;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::get('/manifest.json', function () {
    $brandName = \App\Support\BrandHelper::name();
    $logoUrl = \App\Support\BrandHelper::logoUrl();

    return response()->json([
        'name' => $brandName,
        'short_name' => $brandName,
        'description' => "{$brandName} Management System",
        'start_url' => '/login',
        'display' => 'standalone',
        'background_color' => '#ffffff',
        'theme_color' => '#1933C6',
        'orientation' => 'portrait-primary',
        'icons' => [
            [
                'src' => $logoUrl,
                'sizes' => '192x192',
                'type' => 'image/png',
                'purpose' => 'any maskable',
            ],
            [
                'src' => $logoUrl,
                'sizes' => '512x512',
                'type' => 'image/png',
                'purpose' => 'any maskable',
            ],
        ],
        'categories' => ['education', 'productivity'],
        'screenshots' => [],
        'shortcuts' => [
            [
                'name' => 'Dashboard',
                'short_name' => 'Dashboard',
                'description' => 'View your dashboard',
                'url' => '/dashboard',
                'icons' => [['src' => $logoUrl, 'sizes' => '192x192', 'type' => 'image/png']],
            ],
        ],
        'prefer_related_applications' => false,
    ])->header('Content-Type', 'application/manifest+json');
})->name('pwa.manifest');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

    Route::get('/system/close/preview', [\App\Http\Controllers\SystemCloseController::class, 'preview'])
        ->middleware(['auth', 'verified', 'role:saas_admin,manager,owner'])
        ->name('system.close.preview');
    Route::post('/system/close', [\App\Http\Controllers\SystemCloseController::class, 'closeToday'])
        ->middleware(['auth', 'verified', 'role:saas_admin,manager,owner'])
        ->name('system.close');

    // Settings
    Route::get('/settings', [\App\Http\Controllers\SettingController::class, 'index'])
        ->middleware(['auth', 'verified', 'role:saas_admin,owner'])
        ->name('settings.index');
    Route::post('/settings', [\App\Http\Controllers\SettingController::class, 'update'])
        ->middleware(['auth', 'verified', 'role:saas_admin,owner'])
        ->name('settings.update');



// Firebase config (public: client config and VAPID key are not secret)
Route::prefix('api/firebase')->name('firebase.')->group(function () {
    Route::get('/config', [\App\Http\Controllers\Api\FirebaseController::class, 'getConfig'])->name('config');
    Route::get('/vapid-key', [\App\Http\Controllers\Api\FirebaseController::class, 'getVapidKey'])->name('vapid-key');
});

// Push VAPID public key (public; subscribe/unsubscribe stay protected)
Route::get('/api/push/vapid-key', [\App\Http\Controllers\Api\PushNotificationController::class, 'getVapidKey'])->name('push.vapid-key.public');

Route::middleware(['auth', 'branch.access', 'shift.gate'])->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Notifications routes
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index'])->name('notifications.index');
    Route::get('/notifications/top-ups', [\App\Http\Controllers\NotificationController::class, 'topUps'])->name('notifications.top-ups');
    Route::post('/notifications/top-ups', [\App\Http\Controllers\NotificationController::class, 'requestTopUp'])->name('notifications.top-ups.store');
    Route::post('/notifications/top-ups/{topup}/approve', [\App\Http\Controllers\NotificationController::class, 'approveTopUp'])->name('notifications.top-ups.approve');
    Route::post('/notifications', [\App\Http\Controllers\NotificationController::class, 'store'])->name('notifications.store');
    Route::delete('/notifications/{id}', [\App\Http\Controllers\NotificationController::class, 'destroy'])->name('notifications.destroy');
    Route::post('/notifications/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->name('notifications.mark-read');

    // Push Notification API routes (vapid-key is public above)
    Route::prefix('api/push')->name('push.')->group(function () {
        Route::post('/subscribe', [\App\Http\Controllers\Api\PushNotificationController::class, 'subscribe'])->name('subscribe');
        Route::post('/unsubscribe', [\App\Http\Controllers\Api\PushNotificationController::class, 'unsubscribe'])->name('unsubscribe');
    });

    // FCM Token API routes
    Route::prefix('api/fcm')->name('fcm.')->group(function () {
        Route::post('/token', [\App\Http\Controllers\Api\FcmTokenController::class, 'store'])->name('token.store');
        Route::delete('/token', [\App\Http\Controllers\Api\FcmTokenController::class, 'destroy'])->name('token.destroy');
    });

    // Students routes - Manager/Owner only
    Route::middleware('role:manager,owner')->group(function () {
        Route::resource('students', \App\Http\Controllers\StudentController::class)->except(['update']);
        // Allow both PATCH and POST for update route (POST needed for file uploads)
        Route::match(['patch', 'post'], '/students/{student}', [\App\Http\Controllers\StudentController::class, 'update'])->name('students.update');
        // Update trial category status
        Route::patch('/students/{student}/trial-category/{category}', [\App\Http\Controllers\StudentController::class, 'updateTrialCategory'])->name('students.update-trial-category');
        // Exam task completions
        Route::post('/students/{student}/exam-task-completions', [\App\Http\Controllers\StudentExamTaskCompletionController::class, 'store'])->name('students.exam-task-completions.store');
        Route::delete('/exam-task-completions/{completion}', [\App\Http\Controllers\StudentExamTaskCompletionController::class, 'destroy'])->name('exam-task-completions.destroy');
    });

    // Document, Logbook, Student Tasks & Exam Tasks - Manager/Owner/SaaS Admin only
    Route::middleware('role:saas_admin,manager,owner')->group(function () {
        Route::post('/students/{student}/documents', [\App\Http\Controllers\DocumentController::class, 'store'])->name('documents.store');
        Route::get('/documents/{id}/view', [\App\Http\Controllers\DocumentController::class, 'view'])->name('documents.view');
        Route::get('/documents/{id}/download', [\App\Http\Controllers\DocumentController::class, 'download'])->name('documents.download');
        Route::delete('/documents/{id}', [\App\Http\Controllers\DocumentController::class, 'destroy'])->name('documents.destroy');

        Route::post('/students/{student}/logbooks', [\App\Http\Controllers\LogbookController::class, 'store'])->name('logbooks.store');

        Route::post('/students/{student}/tasks', [\App\Http\Controllers\StudentTaskController::class, 'store'])->name('student-tasks.store');
        Route::match(['patch', 'post'], '/student-tasks/{task}', [\App\Http\Controllers\StudentTaskController::class, 'update'])->name('student-tasks.update');
        Route::delete('/student-tasks/{task}', [\App\Http\Controllers\StudentTaskController::class, 'destroy'])->name('student-tasks.destroy');

        Route::post('/students/{student}/exam-tasks', [\App\Http\Controllers\StudentExamTaskController::class, 'store'])->name('student-exam-tasks.store');
        Route::match(['patch', 'post'], '/student-exam-tasks/{examTask}', [\App\Http\Controllers\StudentExamTaskController::class, 'update'])->name('student-exam-tasks.update');
    });

    // Payments routes - Manager/Owner/Staff
    Route::resource('payments', \App\Http\Controllers\PaymentController::class)->except(['show', 'edit'])
        ->middleware('role:manager,owner,staff');
    Route::get('/payments/receipt/{id}', [\App\Http\Controllers\PaymentController::class, 'printReceipt'])
        ->name('payments.receipt')
        ->middleware('role:manager,owner,staff');

    // Expenses routes - Manager/Owner/Staff
    Route::resource('expenses', \App\Http\Controllers\ExpenseController::class)->except(['show', 'create', 'edit'])
        ->middleware('role:manager,owner,staff');
    Route::get('/petty-cash', [\App\Http\Controllers\PettyCashController::class, 'index'])
        ->name('petty-cash.index')
        ->middleware('role:manager,owner,staff');
    Route::post('/petty-cash/top-up', [\App\Http\Controllers\PettyCashController::class, 'topUp'])
        ->name('petty-cash.top-up')
        ->middleware('role:owner');

    // Vehicles routes - Manager/Owner/Staff
    Route::resource('vehicles', \App\Http\Controllers\VehicleController::class)
        ->middleware('role:manager,owner,staff');

    // Sessions routes - Manager/Owner/Staff
    Route::middleware('role:manager,owner,staff')->group(function () {
        Route::get('/sessions/theory', [\App\Http\Controllers\SessionController::class, 'theory'])->name('sessions.theory');
        Route::get('/sessions/practice', [\App\Http\Controllers\SessionController::class, 'practice'])->name('sessions.practice');
        Route::resource('sessions', \App\Http\Controllers\SessionController::class);
        Route::post('/sessions/bulk-attendance', [\App\Http\Controllers\SessionController::class, 'markBulkAttendance'])->name('sessions.bulk-attendance');
        Route::post('/sessions/{id}/update-progress', [\App\Http\Controllers\SessionController::class, 'updateProgress'])->name('sessions.update-progress');
        Route::post('/sessions/bulk', [\App\Http\Controllers\SessionController::class, 'storeBulk'])->name('sessions.bulk');
        Route::put('/sessions/bulk-update', [\App\Http\Controllers\SessionController::class, 'updateBulk'])->name('sessions.bulk-update');
        Route::delete('/sessions/bulk-destroy', [\App\Http\Controllers\SessionController::class, 'destroyBulk'])->name('sessions.bulk-destroy');
        
        // Exam & Trial
        Route::get('/exam-trials', [\App\Http\Controllers\ExamTrialController::class, 'index'])->name('exam-trials.index');
        Route::get('/exam-trials/written', [\App\Http\Controllers\ExamTrialController::class, 'written'])->name('exam-trials.written');
        Route::get('/exam-trials/practical', [\App\Http\Controllers\ExamTrialController::class, 'practical'])->name('exam-trials.practical');
        Route::post('/exam-trials/exam/assign', [\App\Http\Controllers\ExamTrialController::class, 'assignExam'])->name('exam-trials.assign-exam');
        Route::post('/exam-trials/trial/assign', [\App\Http\Controllers\ExamTrialController::class, 'assignTrial'])->name('exam-trials.assign-trial');
        Route::post('/exam-trials/exam/result', [\App\Http\Controllers\ExamTrialController::class, 'markExamResult'])->name('exam-trials.mark-exam');
        Route::post('/exam-trials/trial/result', [\App\Http\Controllers\ExamTrialController::class, 'markTrialResult'])->name('exam-trials.mark-trial');
        Route::post('/exam-trials/exam/bulk-result', [\App\Http\Controllers\ExamTrialController::class, 'markBulkExamResult'])->name('exam-trials.mark-bulk-exam');
        Route::post('/exam-trials/trial/bulk-result', [\App\Http\Controllers\ExamTrialController::class, 'markBulkTrialResult'])->name('exam-trials.mark-bulk-trial');
    });



    // Examination routes - Super Admin: Paper Management
    Route::prefix('examination')->name('examination.')->middleware('saas_admin')->group(function () {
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



    // Reports routes - Owner only
    Route::prefix('reports')->name('reports.')->middleware('role:owner')->group(function () {
        Route::get('/', [\App\Http\Controllers\ReportController::class, 'index'])->name('index');
        Route::get('/monthly-revenue', [\App\Http\Controllers\ReportController::class, 'monthlyRevenue'])->name('monthly-revenue');
        Route::get('/student-profile/{student}', [\App\Http\Controllers\ReportController::class, 'studentProfile'])->name('student-profile');
        Route::get('/export/financial-summary', [\App\Http\Controllers\ReportController::class, 'exportFinancialSummary'])->name('export.financial-summary');
        Route::get('/export/student-performance', [\App\Http\Controllers\ReportController::class, 'exportStudentPerformance'])->name('export.student-performance');
        Route::get('/export/vehicle-costs', [\App\Http\Controllers\ReportController::class, 'exportVehicleCosts'])->name('export.vehicle-costs');
        Route::get('/export/outstanding-balances', [\App\Http\Controllers\ReportController::class, 'exportOutstandingBalances'])->name('export.outstanding-balances');
        Route::get('/{tab}', [\App\Http\Controllers\ReportController::class, 'index'])
            ->whereIn('tab', ['payments', 'pending', 'expenses', 'branches', 'performance', 'vehicles'])
            ->name('tab');
    });

    // DSR Reports routes - Manager/Owner/Staff
    Route::prefix('reports/dsr')->name('dsr-reports.')->middleware('role:manager,owner,staff')->group(function () {
        Route::get('/', [\App\Http\Controllers\DsrReportController::class, 'index'])->name('index');
        Route::get('/{type}', [\App\Http\Controllers\DsrReportController::class, 'index'])
            ->whereIn('type', ['dsr-01', 'dsr-02', 'dsr-03', 'dsr-04', 'dsr-05'])
            ->name('show');
        Route::get('/print/{type}', [\App\Http\Controllers\DsrReportController::class, 'printReport'])->name('print');
        Route::get('/dsr-01/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr01'])->name('dsr-01.download');
        Route::get('/dsr-02/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr02'])->name('dsr-02.download');
        Route::get('/dsr-03/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr03'])->name('dsr-03.download');
        Route::get('/dsr-04/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr04'])->name('dsr-04.download');
        Route::get('/dsr-05/download', [\App\Http\Controllers\DsrReportController::class, 'downloadDsr05'])->name('dsr-05.download');
    });

    // SaaS Admin Central Cloud Portal routes
    Route::middleware('saas_admin')->prefix('saas-admin')->name('saas-admin.')->group(function () {
        Route::get('/companies', [\App\Http\Controllers\SaasAdmin\CompanyController::class, 'index'])->name('companies.index');
        Route::get('/companies/create', [\App\Http\Controllers\SaasAdmin\CompanyController::class, 'create'])->name('companies.create');
        Route::post('/companies', [\App\Http\Controllers\SaasAdmin\CompanyController::class, 'store'])->name('companies.store');
        Route::match(['put', 'patch', 'post'], '/companies/{tenant}', [\App\Http\Controllers\SaasAdmin\CompanyController::class, 'update'])->name('companies.update');
        Route::post('/companies/{tenant}/toggle-status', [\App\Http\Controllers\SaasAdmin\CompanyController::class, 'toggleStatus'])->name('companies.toggle-status');
        Route::delete('/companies/{tenant}', [\App\Http\Controllers\SaasAdmin\CompanyController::class, 'destroy'])->name('companies.destroy');

        Route::get('/owners', [\App\Http\Controllers\SaasAdminController::class, 'owners'])->name('owners');
        Route::get('/sms-topups', [\App\Http\Controllers\SaasAdminController::class, 'smsTopUps'])->name('sms-topups');
        Route::post('/sms-packages', [\App\Http\Controllers\SaasAdminController::class, 'storeSmsPackage'])->name('sms-packages.store');
        Route::post('/sms-packages/{packageId}/toggle', [\App\Http\Controllers\SaasAdminController::class, 'toggleSmsPackage'])->name('sms-packages.toggle');
        Route::post('/sms-topups/manual', [\App\Http\Controllers\SaasAdminController::class, 'manualAddCredits'])->name('sms-topups.manual');
        Route::post('/topups/{topup}/approve', [\App\Http\Controllers\SaasAdminController::class, 'approveTopUp'])->name('topups.approve');
        Route::get('/settings', [\App\Http\Controllers\SaasAdminController::class, 'settings'])->name('settings');
        Route::post('/settings', [\App\Http\Controllers\SaasAdminController::class, 'updateSettings'])->name('settings.update');

        Route::get('/databases', [\App\Http\Controllers\SaasAdmin\DatabaseController::class, 'index'])->name('databases.index');
        Route::post('/databases/{tenant}/migrate', [\App\Http\Controllers\SaasAdmin\DatabaseController::class, 'migrate'])->name('databases.migrate');
        Route::post('/databases/migrate-all', [\App\Http\Controllers\SaasAdmin\DatabaseController::class, 'migrateAll'])->name('databases.migrate-all');

        Route::get('/subscriptions', [\App\Http\Controllers\SaasAdminController::class, 'subscriptions'])->name('subscriptions');
        Route::get('/deploy', [\App\Http\Controllers\SaasAdminController::class, 'deploy'])->name('deploy');
        Route::post('/deploy/action', [\App\Http\Controllers\SaasAdminController::class, 'runAction'])->name('deploy.action');
    });

    // Branch routes - Company Owners manage branches inside their Company
    Route::resource('branches', \App\Http\Controllers\BranchController::class)
        ->except(['update'])
        ->middleware('role:owner');
    Route::match(['put', 'patch', 'post'], 'branches/{branch}', [\App\Http\Controllers\BranchController::class, 'update'])
        ->middleware('role:owner')
        ->name('branches.update');

    // User/Staff routes - SaaS Admin, Company Owner, and Branch Manager (scoped by role)
    Route::resource('users', \App\Http\Controllers\UserController::class)
        ->except(['update'])
        ->middleware('role:saas_admin,owner,manager');
    Route::match(['put', 'patch', 'post'], 'users/{user}', [\App\Http\Controllers\UserController::class, 'update'])
        ->middleware('role:saas_admin,owner,manager')
        ->name('users.update');

    // License Categories routes - Owner only
    Route::resource('license-categories', \App\Http\Controllers\LicenseCategoryController::class)
        ->middleware('role:owner');

    // Branch Settings - Manager (own branch only) & Owner
    Route::get('/branch-settings', [\App\Http\Controllers\BranchSettingController::class, 'index'])
        ->middleware('role:manager,owner')
        ->name('branch-settings.index');
    Route::post('/branch-settings', [\App\Http\Controllers\BranchSettingController::class, 'update'])
        ->middleware('role:manager,owner')
        ->name('branch-settings.update');
    
    // Exam Tasks routes (for managing theory lessons)
    Route::resource('exam-tasks', \App\Http\Controllers\ExamTaskController::class)
        ->middleware('role:saas_admin,owner,manager');

    // Company Bank Accounts - Owner
    Route::prefix('bank-accounts')->name('bank-accounts.')->middleware('role:owner')->group(function () {
        Route::get('/', [\App\Http\Controllers\BankAccountController::class, 'index'])->name('index');
        Route::get('/create', [\App\Http\Controllers\BankAccountController::class, 'create'])->name('create');
        Route::post('/', [\App\Http\Controllers\BankAccountController::class, 'store'])->name('store');
        Route::get('/{bankAccount}/edit', [\App\Http\Controllers\BankAccountController::class, 'edit'])->name('edit');
        Route::get('/{bankAccount}', [\App\Http\Controllers\BankAccountController::class, 'show'])->name('show');
        Route::put('/{bankAccount}', [\App\Http\Controllers\BankAccountController::class, 'update'])->name('update');
        Route::post('/{bankAccount}/toggle-status', [\App\Http\Controllers\BankAccountController::class, 'toggleStatus'])->name('toggle-status');
        Route::get('/{bankAccount}/statement/pdf', [\App\Http\Controllers\BankAccountController::class, 'exportPdf'])->name('statement.pdf');
        Route::post('/{bankAccount}/transact', [\App\Http\Controllers\BankAccountController::class, 'transact'])->name('transact');
        Route::post('/{bankAccount}/default', [\App\Http\Controllers\BankAccountController::class, 'setDefault'])->name('default');
        Route::delete('/{bankAccount}', [\App\Http\Controllers\BankAccountController::class, 'destroy'])->name('destroy');
    });

    // Cash Books & Logs - Owner, Manager, Staff
    Route::prefix('cash-books')->name('cash-books.')->middleware('role:owner,manager,staff')->group(function () {
        Route::get('/', [\App\Http\Controllers\CashBookController::class, 'index'])->name('index');
        Route::get('/logs', [\App\Http\Controllers\CashBookController::class, 'logs'])->name('logs');
        Route::get('/{session}/pdf', [\App\Http\Controllers\CashBookController::class, 'exportPdf'])->name('pdf');
        Route::get('/{session}', [\App\Http\Controllers\CashBookController::class, 'show'])->name('show');
        Route::post('/open', [\App\Http\Controllers\CashBookController::class, 'open'])->name('open');
        Route::post('/{session}/entry', [\App\Http\Controllers\CashBookController::class, 'addEntry'])->name('entry');
        Route::post('/{session}/close', [\App\Http\Controllers\CashBookController::class, 'close'])->name('close');
    });

    // Branch Open/Close & Reopen Requests
    Route::prefix('branch-shifts')->name('branch-shifts.')->middleware('role:owner,manager,staff')->group(function () {
        Route::get('/', [\App\Http\Controllers\BranchShiftController::class, 'index'])->name('index');
        Route::post('/open', [\App\Http\Controllers\BranchShiftController::class, 'open'])->name('open');
        Route::post('/{shift}/close', [\App\Http\Controllers\BranchShiftController::class, 'close'])->name('close');
        Route::post('/reopen-request', [\App\Http\Controllers\BranchShiftController::class, 'requestReopen'])->name('reopen-request');
        Route::post('/reopen-request/{reopenRequest}/review', [\App\Http\Controllers\BranchShiftController::class, 'reviewReopen'])
            ->middleware('role:owner')
            ->name('reopen-review');
    });

    // Branch Activity Logs, Re-Open Requests & System Change Logs (Owner)
    Route::middleware('role:owner')->group(function () {
        Route::get('/branch-logs', [\App\Http\Controllers\BranchLogController::class, 'index'])->name('branch-logs.index');
        Route::get('/change-logs', [\App\Http\Controllers\ChangeLogController::class, 'index'])->name('change-logs.index');
    });

    // Notification Templates - SaaS Admin & Owner
    Route::post('/notifications/send-manual', [\App\Http\Controllers\StudentNotificationController::class, 'sendManual'])
        ->name('notifications.send-manual')
        ->middleware('role:saas_admin,owner,manager,staff');

    Route::prefix('notification-templates')->name('notification-templates.')->middleware('role:saas_admin,owner')->group(function () {
        Route::get('/', [\App\Http\Controllers\NotificationTemplateController::class, 'index'])->name('index');
        Route::post('/', [\App\Http\Controllers\NotificationTemplateController::class, 'store'])->name('store');
        Route::put('/{template}', [\App\Http\Controllers\NotificationTemplateController::class, 'update'])->name('update');
        Route::post('/{template}/toggle', [\App\Http\Controllers\NotificationTemplateController::class, 'toggle'])->name('toggle');
    });

    // Layout & Theme Customization - SaaS Admin & Owner
    Route::prefix('layout-settings')->name('layout-settings.')->middleware('role:saas_admin,owner')->group(function () {
        Route::get('/', [\App\Http\Controllers\LayoutSettingController::class, 'index'])->name('index');
        Route::post('/', [\App\Http\Controllers\LayoutSettingController::class, 'update'])->name('update');
    });
});

require __DIR__.'/auth.php';
