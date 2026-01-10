<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        // Redirect based on user role
        $user = Auth::user();
        $dashboardRoute = 'dashboard'; // Default

        if ($user) {
            switch ($user->role) {
                case \App\UserRole::STUDENT:
                    $dashboardRoute = 'student.dashboard'; // Student dashboard
                    break;
                case \App\UserRole::INSTRUCTOR:
                case \App\UserRole::BRANCH_MANAGER:
                case \App\UserRole::SUPER_ADMIN:
                    $dashboardRoute = 'dashboard'; // Admin/Staff dashboard
                    break;
                default:
                    $dashboardRoute = 'dashboard';
            }
        }

        return redirect()->intended(route($dashboardRoute, absolute: false));
    }

    /**
     * Destroy an authenticated session.
     * 
     * Logs out the user and redirects to the login page.
     * 
     * @param Request $request
     * @return RedirectResponse
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
