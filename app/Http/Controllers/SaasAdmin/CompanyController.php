<?php

namespace App\Http\Controllers\SaasAdmin;

use App\Actions\SaasAdmin\ProvisionCompanyAction;
use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CompanyController extends Controller
{
    public function index(Request $request, ProvisionCompanyAction $action): Response
    {
        $port = $request->getPort();
        $companies = Tenant::with('domains')
            ->orderByDesc('created_at')
            ->paginate(15);

        return Inertia::render('SaasAdmin/Companies/Index', [
            'companies' => $companies,
            'dbPrefix' => (string) config('tenancy.database.prefix', 'learners_tenant_'),
            'centralDomain' => $action->resolveCentralDomain(),
            'appScheme' => $request->getScheme(),
            'appPortSuffix' => in_array($port, [80, 443, null], true) ? '' : ":{$port}",
        ]);
    }

    public function create(Request $request, ProvisionCompanyAction $action): Response
    {
        $port = $request->getPort();

        return Inertia::render('SaasAdmin/Companies/Create', [
            'centralDomain' => $action->resolveCentralDomain(),
            'appScheme' => $request->getScheme(),
            'appPortSuffix' => in_array($port, [80, 443, null], true) ? '' : ":{$port}",
            'dbPrefix' => (string) config('tenancy.database.prefix', 'learners_tenant_'),
        ]);
    }

    public function store(Request $request, ProvisionCompanyAction $action): RedirectResponse|\Illuminate\Http\JsonResponse
    {
        $request->merge([
            'subdomain' => Str::slug((string) $request->input('subdomain', $request->input('company', ''))),
        ]);

        $validated = $request->validate([
            'company' => ['required', 'string', 'max:255'],
            'subdomain' => ['required', 'string', 'max:60', 'alpha_dash', 'unique:tenants,id', 'unique:tenants,subdomain'],
            'custom_domain' => ['nullable', 'string', 'max:191', 'unique:tenants,custom_domain', 'unique:domains,domain'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
            'owner_name' => ['required', 'string', 'max:255'],
            'owner_email' => ['required', 'email', 'max:255'],
            'owner_password' => ['required', 'string', 'min:8', 'confirmed'],
            'notification_enabled' => ['boolean'],
            'sms_enabled' => ['boolean'],
            'sms_balance' => ['nullable', 'integer', 'min:0'],
        ]);

        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            $filename = Str::slug($validated['subdomain']) . '-' . Str::random(8) . '.' . $file->getClientOriginalExtension();
            $destination = public_path('uploads/company-logos');
            if (!is_dir($destination)) {
                mkdir($destination, 0755, true);
            }
            $file->move($destination, $filename);
            $validated['logo_path'] = 'uploads/company-logos/' . $filename;
        }

        $tenant = $action->execute($validated);

        if ($request->wantsJson()) {
            $port = $request->getPort();
            $portSuffix = in_array($port, [80, 443, null], true) ? '' : ":{$port}";
            $scheme = $request->getScheme();
            $primaryDomain = $tenant->domains()->first()?->domain ?? "{$tenant->subdomain}.{$action->resolveCentralDomain()}";
            $liveUrl = "{$scheme}://{$primaryDomain}{$portSuffix}";

            return response()->json([
                'message' => "Company '{$tenant->company}' provisioned successfully.",
                'tenant' => [
                    'id' => $tenant->id,
                    'name' => $tenant->company,
                    'database_name' => config('tenancy.database.prefix', 'learners_tenant_') . $tenant->id,
                    'url' => $liveUrl,
                    'login_url' => "{$liveUrl}/login",
                    'custom_url' => $tenant->custom_domain ? "{$scheme}://{$tenant->custom_domain}{$portSuffix}" : null,
                    'owner_email' => $validated['owner_email'],
                ],
            ], 201);
        }

        return redirect()
            ->route('saas-admin.companies.index')
            ->with('success', "Company '{$tenant->company}' and its isolated database were provisioned successfully.");
    }

    public function update(Request $request, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'company' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'owner_name' => ['nullable', 'string', 'max:255'],
            'owner_email' => ['nullable', 'email', 'max:255'],
            'plan' => ['nullable', 'string', 'max:50'],
            'status' => ['required', 'in:active,suspended,inactive'],
            'notification_enabled' => ['boolean'],
            'sms_enabled' => ['boolean'],
            'sms_balance' => ['nullable', 'integer', 'min:0'],
            'sms_rate' => ['nullable', 'numeric', 'min:0'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
        ]);

        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            $filename = Str::slug($tenant->subdomain ?: $tenant->id) . '-' . Str::random(8) . '.' . $file->getClientOriginalExtension();
            $destination = public_path('uploads/company-logos');
            if (!is_dir($destination)) {
                mkdir($destination, 0755, true);
            }
            $file->move($destination, $filename);
            $validated['logo_path'] = 'uploads/company-logos/' . $filename;
        }
        unset($validated['logo']);

        $tenant->update($validated);

        return redirect()
            ->route('saas-admin.companies.index')
            ->with('success', "Company '{$tenant->company}' updated successfully.");
    }

    public function toggleStatus(Tenant $tenant): RedirectResponse
    {
        $tenant->status = $tenant->status === 'active' ? 'suspended' : 'active';
        $tenant->save();

        return back()->with('success', "Company '{$tenant->company}' status updated to {$tenant->status}.");
    }

    public function destroy(Tenant $tenant): RedirectResponse
    {
        $name = $tenant->company;
        $tenant->delete();

        return redirect()
            ->route('saas-admin.companies.index')
            ->with('success', "Company '{$name}' and its isolated database were deleted.");
    }
}
