<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class SaasAdminController extends Controller
{
    public function subscriptions(): Response
    {
        $tenants = Tenant::with('domains')
            ->orderByDesc('created_at')
            ->paginate(15);

        $summary = [
            'total_tenants' => Tenant::count(),
            'active_tenants' => Tenant::where('status', 'active')->count(),
            'sms_enabled_tenants' => Tenant::where('sms_enabled', true)->count(),
            'total_sms_credits' => (int) Tenant::sum('sms_balance'),
        ];

        return Inertia::render('SaasAdmin/Subscriptions', [
            'tenants' => $tenants,
            'summary' => $summary,
        ]);
    }

    public function deploy(): Response
    {
        $pendingMigrations = 0;
        $dbConnected = false;

        try {
            DB::connection()->getPdo();
            $dbConnected = true;
            $ran = DB::table('migrations')->pluck('migration')->all();
            $files = collect(glob(database_path('migrations/*.php')))
                ->map(fn ($path) => pathinfo($path, PATHINFO_FILENAME));
            $pendingMigrations = $files->diff($ran)->count();
        } catch (\Throwable $e) {
            Log::warning('Deploy health check DB error', ['error' => $e->getMessage()]);
        }

        return Inertia::render('SaasAdmin/Deploy', [
            'systemStatus' => [
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'app_env' => config('app.env'),
                'app_debug' => (bool) config('app.debug'),
                'db_connection' => config('database.default'),
                'db_connected' => $dbConnected,
                'pending_migrations' => $pendingMigrations,
                'storage_linked' => file_exists(public_path('storage')),
                'assets_built' => file_exists(public_path('build/manifest.json')),
                'queue_driver' => config('queue.default'),
                'cache_driver' => config('cache.default'),
                'session_driver' => config('session.driver'),
                'tenant_count' => Tenant::count(),
            ],
        ]);
    }

    public function runAction(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'string', 'in:optimize_clear,cache_clear,migrate,storage_link'],
        ]);

        $commandMap = [
            'optimize_clear' => 'optimize:clear',
            'cache_clear' => 'cache:clear',
            'migrate' => 'migrate',
            'storage_link' => 'storage:link',
        ];

        $command = $commandMap[$validated['action']];
        $params = $command === 'migrate' ? ['--force' => true] : [];

        Artisan::call($command, $params);

        Log::info('SaaS Admin deployment action executed', [
            'user_id' => auth()->id(),
            'action' => $validated['action'],
            'command' => $command,
        ]);

        return back()->with('success', "Executed '{$command}' successfully.");
    }
}
