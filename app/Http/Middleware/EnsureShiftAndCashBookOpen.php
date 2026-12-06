<?php

namespace App\Http\Middleware;

use App\Models\BranchShift;
use App\Models\CashBookSession;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureShiftAndCashBookOpen
{
    private const ESSENTIAL_ROUTES = [
        'logout',
        'profile.edit',
        'profile.update',
        'profile.destroy',
        'password.update',
        'notifications.index',
        'notifications.store',
        'notifications.destroy',
        'notifications.mark-read',
        'push.subscribe',
        'push.unsubscribe',
        'fcm.token.store',
        'fcm.token.destroy',
    ];

    private const SHIFT_GATE_ROUTES = [
        'dashboard',
        'branch-shifts.index',
        'branch-shifts.open',
        'branch-shifts.reopen-request',
    ];

    private const CASH_BOOK_GATE_ROUTES = [
        'cash-books.index',
        'cash-books.open',
        'cash-books.show',
        'cash-books.pdf',
        'cash-books.logs',
    ];

    private const MANAGER_SHIFT_ROUTES = [
        'dashboard',
        'branch-shifts.index',
        'branch-shifts.close',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->user();
        if (!$user) {
            return redirect()->route('login');
        }

        if (isset($user->status) && $user->status === 'inactive') {
            auth()->logout();
            return redirect()->route('login')->withErrors(['email' => 'Your account has been disabled.']);
        }

        $routeName = $request->route()?->getName();
        if ($routeName !== null && in_array($routeName, self::ESSENTIAL_ROUTES, true)) {
            return $next($request);
        }

        if ($user->isSaasAdmin() || $user->isOwner() || (!$user->isManager() && !$user->isStaff())) {
            return $next($request);
        }

        if (!$user->branch_id) {
            return $this->isAllowed($routeName, self::SHIFT_GATE_ROUTES)
                ? $next($request)
                : $this->deny($request, 'dashboard', 'No active branch assigned to your account.');
        }

        $branchShiftOpen = BranchShift::where('branch_id', $user->branch_id)
            ->where('status', 'open')
            ->exists();

        if (!$branchShiftOpen) {
            return $this->isAllowed($routeName, self::SHIFT_GATE_ROUTES)
                ? $next($request)
                : $this->deny($request, 'branch-shifts.index', "Branch shift is closed. Please open today's branch shift first.");
        }

        $cashBookOpen = CashBookSession::where('user_id', $user->id)
            ->where('branch_id', $user->branch_id)
            ->where('status', 'open')
            ->exists();

        if (!$cashBookOpen) {
            $allowed = self::CASH_BOOK_GATE_ROUTES;
            if ($user->isManager()) {
                $allowed = array_merge($allowed, self::MANAGER_SHIFT_ROUTES);
            }

            return $this->isAllowed($routeName, $allowed)
                ? $next($request)
                : $this->deny($request, 'cash-books.index', 'Your Cash Book shift is not open. Please open your Cash Book before accessing other pages.');
        }

        return $next($request);
    }

    private function isAllowed(?string $routeName, array $allowed): bool
    {
        return $routeName !== null && in_array($routeName, $allowed, true);
    }

    private function deny(Request $request, string $redirectRoute, string $message): Response
    {
        if ($request->expectsJson() && !$request->header('X-Inertia')) {
            return response()->json(['success' => false, 'message' => $message, 'redirect' => route($redirectRoute)], 403);
        }

        return redirect()->route($redirectRoute)->with('error', $message);
    }
}
