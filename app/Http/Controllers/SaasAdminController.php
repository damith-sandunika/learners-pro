<?php

namespace App\Http\Controllers;

use App\Models\NotificationTopup;
use App\Models\Setting;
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
    public function owners(): Response
    {
        $tenants = Tenant::with('domains')->orderByDesc('created_at')->paginate(15);
        return Inertia::render('SaasAdmin/Owners', [
            'tenants' => $tenants,
        ]);
    }

    public function smsTopUps(): Response
    {
        $defaultPackages = [
            ['id' => 'pkg_1', 'name' => 'Starter 500 SMS', 'credits' => 500, 'amount' => 1500, 'is_active' => true],
            ['id' => 'pkg_2', 'name' => 'Growth 1,500 SMS', 'credits' => 1500, 'amount' => 3500, 'is_active' => true],
            ['id' => 'pkg_3', 'name' => 'Pro 5,000 SMS', 'credits' => 5000, 'amount' => 10000, 'is_active' => true],
            ['id' => 'pkg_4', 'name' => 'Enterprise 10,000 SMS', 'credits' => 10000, 'amount' => 18000, 'is_active' => true],
        ];
        $rawPackages = Setting::getValue('saas_sms_packages');
        $packages = $rawPackages ? (json_decode((string) $rawPackages, true) ?: $defaultPackages) : $defaultPackages;

        $topups = NotificationTopup::with(['user:id,name', 'approver:id,name'])->latest()->paginate(15);
        $tenants = Tenant::orderBy('company')->get(['id', 'company', 'sms_balance']);

        return Inertia::render('SaasAdmin/SmsTopUps', [
            'packages' => $packages,
            'topups' => $topups,
            'tenants' => $tenants,
            'creditBalance' => (int) Setting::getValue('sms_credit_balance', '0'),
        ]);
    }

    public function manualAddCredits(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'tenant_id' => ['required', 'exists:tenants,id'],
            'credits' => ['required', 'integer', 'min:1'],
            'amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $tenant = Tenant::findOrFail($validated['tenant_id']);
        $credits = (int) $validated['credits'];
        $tenant->increment('sms_balance', $credits);

        NotificationTopup::create([
            'package_name' => 'Manual Credit Addition (' . $tenant->company . ')',
            'credits' => $credits,
            'amount' => (float) ($validated['amount'] ?? 0),
            'reference_no' => 'MANUAL-' . now()->format('YmdHis'),
            'notes' => "[TenantID:{$tenant->id}] " . ($validated['notes'] ?: 'Added manually by SaaS Admin'),
            'user_id' => auth()->id(),
            'status' => 'approved',
            'approved_by' => auth()->id(),
            'approved_at' => now(),
        ]);

        try {
            $tenant->run(function () use ($credits) {
                $current = (int) Setting::getValue('sms_credit_balance', '0');
                Setting::setValue('sms_credit_balance', (string) ($current + $credits));
            });
        } catch (\Throwable $e) {
            // ignore if tenant db not initialized
        }

        return back()->with('success', "Added {$credits} SMS credits to {$tenant->company}.");
    }

    public function storeSmsPackage(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'credits' => ['required', 'integer', 'min:1'],
            'amount' => ['required', 'numeric', 'min:0'],
        ]);

        $raw = Setting::getValue('saas_sms_packages');
        $packages = $raw ? (json_decode((string) $raw, true) ?: []) : [];
        $packages[] = [
            'id' => 'pkg_' . uniqid(),
            'name' => $validated['name'],
            'credits' => (int) $validated['credits'],
            'amount' => (float) $validated['amount'],
            'is_active' => true,
        ];
        Setting::setValue('saas_sms_packages', json_encode(array_values($packages)));

        return back()->with('success', 'SMS package created successfully.');
    }

    public function toggleSmsPackage(string $packageId): RedirectResponse
    {
        $raw = Setting::getValue('saas_sms_packages');
        $packages = $raw ? (json_decode((string) $raw, true) ?: []) : [];
        $packages = array_map(function ($pkg) use ($packageId) {
            if (($pkg['id'] ?? '') === $packageId) {
                $pkg['is_active'] = !($pkg['is_active'] ?? true);
            }
            return $pkg;
        }, $packages);
        Setting::setValue('saas_sms_packages', json_encode(array_values($packages)));

        return back()->with('success', 'Package status updated.');
    }

    public function approveTopUp(NotificationTopup $topup): RedirectResponse
    {
        if ($topup->status !== 'approved') {
            $topup->update([
                'status' => 'approved',
                'approved_by' => auth()->id(),
                'approved_at' => now(),
            ]);
            $current = (int) Setting::getValue('sms_credit_balance', '0');
            Setting::setValue('sms_credit_balance', (string) ($current + (int) $topup->credits));

            if (preg_match('/\[TenantID:([^\]]+)\]/', (string) $topup->notes, $m)) {
                if ($tenant = Tenant::find($m[1])) {
                    $tenant->increment('sms_balance', (int) $topup->credits);
                    try {
                        $credits = (int) $topup->credits;
                        $tenant->run(function () use ($credits) {
                            $c = (int) Setting::getValue('sms_credit_balance', '0');
                            Setting::setValue('sms_credit_balance', (string) ($c + $credits));
                        });
                    } catch (\Throwable $e) {
                        // ignore
                    }
                }
            }
        }

        return back()->with('success', 'Top-up request approved and credits added.');
    }

    public function settings(): Response
    {
        $defaults = [
            'platform_name' => 'Learners Pro Cloud',
            'support_email' => 'support@dsrzone.com',
            'support_phone' => '',
            'default_trial_days' => '14',
            'default_sms_rate' => '2.50',
            'topup_bank_instructions' => '',
        ];
        $saved = json_decode((string) Setting::getValue('saas_platform_settings', '{}'), true) ?: [];

        return Inertia::render('SaasAdmin/Settings', [
            'saasSettings' => array_merge($defaults, $saved),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'platform_name' => ['required', 'string', 'max:191'],
            'support_email' => ['nullable', 'email', 'max:191'],
            'support_phone' => ['nullable', 'string', 'max:50'],
            'default_trial_days' => ['required', 'integer', 'min:0', 'max:365'],
            'default_sms_rate' => ['required', 'numeric', 'min:0'],
            'topup_bank_instructions' => ['nullable', 'string', 'max:1000'],
        ]);

        Setting::setValue('saas_platform_settings', json_encode($validated));

        return back()->with('success', 'SaaS platform settings updated successfully.');
    }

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
