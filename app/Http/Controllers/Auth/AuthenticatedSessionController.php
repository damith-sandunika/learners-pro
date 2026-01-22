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

        // Get the intended URL or determine default based on user role
        $user = Auth::user();
        
        // Block login for archived students
        if ($user && $user->isStudent()) {
            $student = \App\Models\Student::where('user_id', $user->id)->first();
            if ($student && $student->is_archived) {
                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();
                return redirect()->route('login')->with('error', 'Your account has been archived. Please contact the administration.');
            }
        }
        
        $defaultRoute = 'dashboard'; // Default

        if ($user) {
            // Use role value for comparison (enum to string)
            $roleValue = $user->role?->value ?? $user->getRawRoleValue();
            
            if ($roleValue === 'student' || $user->isStudent()) {
                $defaultRoute = 'student.dashboard'; // Student dashboard
            } else {
                // All other roles (instructor, branch_manager, super_admin) go to main dashboard
                $defaultRoute = 'dashboard'; // Admin/Staff dashboard
            }
        }

        // Use intended() which will redirect to the originally requested page, or fallback to default
        return redirect()->intended(route($defaultRoute));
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
