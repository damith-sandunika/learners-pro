<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\LicenseCategory;
use App\Models\Student;
use App\Models\User;
use App\UserRole;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Language selector popup (root URL).
     */
    public function languageSelect(): Response
    {
        return Inertia::render('Frontend/LanguageSelect', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
        ]);
    }

    /**
     * Shared data for all language home pages.
     */
    private function getHomeData(): array
    {
        $categories = LicenseCategory::orderBy('letter')->get()->map(function ($c) {
            return [
                'id' => $c->id,
                'letter' => $c->letter,
                'name' => $c->name,
                'description' => $c->description,
                'vehicle_list' => $c->vehicle_list,
                'image' => $c->image ? asset(Storage::url($c->image)) : null,
            ];
        })->toArray();

        $branches = Branch::orderBy('name')->get()->map(function ($b) {
            return [
                'id' => $b->id,
                'name' => $b->name,
                'address' => $b->address,
                'phone' => $b->phone,
                'email' => $b->email,
                'image' => $b->image ? '/storage/' . ltrim($b->image, '/') : null,
                'map_url' => $b->map_url,
                'latitude' => $b->latitude,
                'longitude' => $b->longitude,
            ];
        })->toArray();

        $mapTeamMember = function ($u, $roleLabel) {
            return [
                'id' => $u->id,
                'name' => $u->name,
                'role_label' => $roleLabel,
                'experience' => $u->experience,
                'bio' => $u->bio,
                'profile_photo_url' => $u->profile_photo_path && Storage::disk('public')->exists($u->profile_photo_path)
                    ? '/storage/' . ltrim($u->profile_photo_path, '/')
                    : null,
                'branch_id' => $u->branch_id,
                'branch_name' => $u->branch?->name,
            ];
        };

        $teamStaff = User::whereIn('role', [
            UserRole::SUPER_ADMIN->value,
            UserRole::BRANCH_MANAGER->value,
            UserRole::INSTRUCTOR->value,
        ])->with('branch')->orderBy('name')->get();

        $teamCeos = $teamStaff->filter(fn ($u) => ($u->role->value ?? $u->getRawOriginal('role')) === UserRole::SUPER_ADMIN->value)
            ->values()
            ->map(fn ($u) => $mapTeamMember($u, 'Company CEO'))
            ->values()
            ->toArray();

        $teamBranchManagers = $teamStaff->filter(fn ($u) => ($u->role->value ?? $u->getRawOriginal('role')) === UserRole::BRANCH_MANAGER->value)
            ->values()
            ->sortBy([fn ($u) => $u->branch?->name ?? '', 'name'])
            ->values()
            ->map(fn ($u) => $mapTeamMember($u, 'Branch Manager'))
            ->values()
            ->toArray();

        $teamInstructors = $teamStaff->filter(fn ($u) => ($u->role->value ?? $u->getRawOriginal('role')) === UserRole::INSTRUCTOR->value)
            ->values()
            ->sortBy([fn ($u) => $u->branch?->name ?? '', 'name'])
            ->values()
            ->map(fn ($u) => $mapTeamMember($u, 'Instructor'))
            ->values()
            ->toArray();

        $stats = [
            'students' => Student::count(),
            'instructors' => User::where('role', UserRole::INSTRUCTOR->value)->count(),
            'branches' => Branch::count(),
        ];

        $settingsList = \App\Models\Setting::pluck('value', 'key')->toArray();
        $defaultSettings = [
            'phone' => '+94 77 123 4567',
            'email' => 'info@sisira.lk',
            'address' => 'No 123, Main Road, Colombo',
            'open_time' => '8:00 AM',
            'close_time' => '6:00 PM',
            'whatsapp' => '+94771234567',
            'facebook' => 'https://facebook.com',
            'instagram' => 'https://instagram.com',
            'tiktok' => 'https://tiktok.com',
        ];
        $settings = array_merge($defaultSettings, $settingsList);

        return [
            'categories' => $categories,
            'branches' => $branches,
            'teamCeos' => $teamCeos,
            'teamBranchManagers' => $teamBranchManagers,
            'teamInstructors' => $teamInstructors,
            'stats' => $stats,
            'settings' => $settings,
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'laravelVersion' => Application::VERSION,
            'phpVersion' => PHP_VERSION,
        ];
    }

    /**
     * Main Frontend Home Page.
     */
    public function index(): Response
    {
        return Inertia::render('Frontend/Home', $this->getHomeData());
    }
}
