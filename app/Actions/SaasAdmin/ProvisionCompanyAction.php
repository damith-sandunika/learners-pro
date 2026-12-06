<?php

namespace App\Actions\SaasAdmin;

use App\Models\Tenant;
use App\Models\User;
use App\UserRole;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ProvisionCompanyAction
{
    public function execute(array $validated): Tenant
    {
        $slug = Str::slug($validated['subdomain']);
        $centralDomain = $this->resolveCentralDomain();
        $primaryDomain = strtolower("{$slug}.{$centralDomain}");
        $customDomain = !empty($validated['custom_domain']) ? strtolower(trim($validated['custom_domain'])) : null;

        $tenant = Tenant::create([
            'id' => $slug,
            'company' => $validated['company'],
            'email' => $validated['owner_email'],
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'logo_path' => $validated['logo_path'] ?? null,
            'subdomain' => $slug,
            'custom_domain' => $customDomain,
            'status' => 'active',
            'notification_enabled' => (bool) ($validated['notification_enabled'] ?? true),
            'sms_enabled' => (bool) ($validated['sms_enabled'] ?? false),
            'sms_balance' => (int) ($validated['sms_balance'] ?? 0),
        ]);

        try {
            $tenant->domains()->create(['domain' => $primaryDomain]);
            if ($customDomain && $customDomain !== $primaryDomain) {
                $tenant->domains()->create(['domain' => $customDomain]);
            }

            // Provision Company Owner inside the tenant's isolated database (if DB lifecycle ran)
            $skipDbLifecycle = app()->runningUnitTests()
                && config('database.default') === 'sqlite'
                && config('database.connections.sqlite.database') === ':memory:';

            if (!$skipDbLifecycle) {
                tenancy()->initialize($tenant);
                try {
                    User::withoutGlobalScopes()->create([
                        'name' => $validated['owner_name'],
                        'email' => $validated['owner_email'],
                        'password' => Hash::make($validated['owner_password']),
                        'role' => UserRole::OWNER->value,
                        'branch_id' => null, // Global access across all company branches
                        'email_verified_at' => now(),
                    ]);
                } finally {
                    tenancy()->end();
                }
            }
        } catch (\Throwable $e) {
            if (function_exists('tenancy') && tenancy()->initialized) {
                tenancy()->end();
            }

            Log::error('Company provisioning failed, running compensating cleanup', [
                'tenant_id' => $tenant->id,
                'error' => $e->getMessage(),
            ]);

            try {
                $tenant->delete();
            } catch (\Throwable $cleanupEx) {
                Log::error('Tenant cleanup after failed provisioning also failed', [
                    'tenant_id' => $tenant->id,
                    'error' => $cleanupEx->getMessage(),
                ]);
            }

            throw $e;
        }

        Log::info('Company tenant provisioned', [
            'tenant_id' => $tenant->id,
            'company' => $tenant->company,
            'domain' => $primaryDomain,
            'custom_domain' => $customDomain,
            'provisioned_by' => auth()->id(),
        ]);

        return $tenant->load('domains');
    }

    public function resolveCentralDomain(): string
    {
        $configured = config('tenancy.central_domain', 'localhost');
        if ($configured === '127.0.0.1') {
            return 'localhost';
        }
        return strtolower($configured);
    }
}
