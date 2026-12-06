<?php

namespace App\Http\Middleware;

use App\Actions\Notifications\GetInertiaSharedAlertsAction;
use App\Support\BrandHelper;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function handle(Request $request, \Closure $next)
    {
        if (
            $request->routeIs('reports.export.*')
            || $request->routeIs('reports.monthly-revenue')
            || $request->routeIs('reports.student-profile')
        ) {
            return $next($request);
        }

        return parent::handle($request, $next);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $alertsAction = app(GetInertiaSharedAlertsAction::class);

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role?->value ?? null,
                    'branch_id' => $user->branch_id,
                    'is_saas_admin' => $user->isSaasAdmin(),
                    'is_admin' => $user->isAdmin(),
                    'is_manager' => $user->isManager(),
                    'is_owner' => $user->isOwner(),
                    'is_staff' => $user->isStaff(),
                    'is_instructor' => $user->isInstructor(),
                    'is_student' => $user->isStudent(),
                ] : null,
            ],
            'latestNotifications' => $alertsAction->getLatestNotifications($user),
            'maintenanceAlerts' => $alertsAction->getMaintenanceAlerts($user),
            'branding' => [
                'name' => BrandHelper::name(),
                'logo_url' => BrandHelper::logoUrl(),
                'default_logo_url' => BrandHelper::defaultLogoUrl(),
            ],
            'layoutConfig' => BrandHelper::layoutConfig(),
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'message' => $request->session()->get('message'),
                'generated_username' => $request->session()->get('generated_username'),
                'generated_password' => $request->session()->get('generated_password'),
                'generated_email' => $request->session()->get('generated_email'),
                'new_payment_id' => $request->session()->get('new_payment_id'),
                'print_payment_id' => $request->session()->get('print_payment_id'),
            ],
        ];
    }
}
