<?php

namespace App\Http\Controllers\SaasAdmin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class DatabaseController extends Controller
{
    public function index(): Response
    {
        $prefix = (string) config('tenancy.database.prefix', 'learners_tenant_');
        $suffix = (string) config('tenancy.database.suffix', '');

        $tenants = Tenant::with('domains')
            ->orderByDesc('created_at')
            ->paginate(15)
            ->through(fn (Tenant $t) => [
                'id' => $t->id,
                'company' => $t->company,
                'status' => $t->status,
                'database_name' => $prefix . $t->id . $suffix,
                'domain' => $t->domains->first()?->domain,
                'created_at' => $t->created_at,
            ]);

        return Inertia::render('SaasAdmin/Databases/Index', [
            'tenants' => $tenants,
        ]);
    }

    public function migrate(Tenant $tenant): RedirectResponse
    {
        Artisan::call('tenants:migrate', [
            '--tenants' => [$tenant->id],
            '--force' => true,
        ]);

        return back()->with('success', "Migrated database for '{$tenant->company}'.");
    }

    public function migrateAll(): RedirectResponse
    {
        $migrated = 0;
        $failed = 0;

        Tenant::query()->orderBy('id')->chunkById(20, function ($tenants) use (&$migrated, &$failed) {
            foreach ($tenants as $tenant) {
                try {
                    Artisan::call('tenants:migrate', [
                        '--tenants' => [$tenant->id],
                        '--force' => true,
                    ]);
                    $migrated++;
                } catch (\Throwable $e) {
                    $failed++;
                    Log::error('Tenant migration failed during migrateAll', [
                        'tenant_id' => $tenant->id,
                        'error' => $e->getMessage(),
                    ]);
                }
            }
        });

        if ($failed > 0) {
            return back()->with('error', "Migrated {$migrated} company databases; {$failed} failed (check logs).");
        }

        return back()->with('success', "All {$migrated} company tenant databases migrated successfully.");
    }
}
