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
        // Register Inertia middleware (custom HandleInertiaRequests from Breeze)
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
        ]);

        // Register middleware aliases
        $middleware->alias([
            'branch.access' => \App\Http\Middleware\EnsureBranchAccess::class,
            'super_admin' => \App\Http\Middleware\EnsureSuperAdmin::class,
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
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
