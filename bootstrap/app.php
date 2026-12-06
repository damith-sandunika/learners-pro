<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Console\Scheduling\Schedule;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Initialize multi-tenant database before session/auth when on a tenant domain
        $middleware->web(prepend: [
            \App\Http\Middleware\InitializeTenancyByDomainIfNotCentral::class,
        ]);

        // Register Inertia middleware (custom HandleInertiaRequests from Breeze)
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);

        // Register middleware aliases
        $middleware->alias([
            'branch.access' => \App\Http\Middleware\EnsureBranchAccess::class,
            'shift.gate' => \App\Http\Middleware\EnsureShiftAndCashBookOpen::class,
            'saas_admin' => \App\Http\Middleware\EnsureSuperAdmin::class,
            'role' => \App\Http\Middleware\EnsureRoleAccess::class,
        ]);
    })
    ->withSchedule(function (Schedule $schedule): void {
        // Run document cleanup daily at 2:00 AM
        $schedule->command('app:cleanup-documents')
            ->dailyAt('02:00')
            ->timezone('Asia/Colombo')
            ->withoutOverlapping()
            ->runInBackground();

        // Send push notifications for vehicle expirations and exam reminders
        $schedule->command('push:send-scheduled')
            ->dailyAt('08:00')
            ->timezone('Asia/Colombo')
            ->withoutOverlapping()
            ->runInBackground();

        // Auto-close branches and cash books at configured company time
        $schedule->command('app:auto-close-branches')
            ->everyMinute()
            ->timezone('Asia/Colombo')
            ->withoutOverlapping();
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->report(function (\Throwable $e): void {
            if ($e instanceof \Illuminate\Validation\ValidationException
                || $e instanceof \Illuminate\Auth\AuthenticationException
                || $e instanceof \Symfony\Component\HttpKernel\Exception\NotFoundHttpException
            ) {
                return;
            }

            try {
                $user = auth()->user();
                \Illuminate\Support\Facades\Log::error('Unhandled application exception', [
                    'exception' => get_class($e),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'user_id' => $user?->id,
                    'branch_id' => $user?->branch_id,
                    'url' => request()?->fullUrl(),
                    'method' => request()?->method(),
                ]);
            } catch (\Throwable) {
                // Prevent logging failure from masking the original exception
            }
        });
    })->create();
