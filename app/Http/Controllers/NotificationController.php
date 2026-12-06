<?php

namespace App\Http\Controllers;

use App\Actions\Notifications\GetNotificationsPageAction;
use App\Models\Notification;
use App\Models\NotificationTopup;
use App\Models\Setting;
use App\Services\PushNotificationService;
use App\Services\FcmNotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    protected PushNotificationService $pushService;
    protected FcmNotificationService $fcmService;

    public function __construct(PushNotificationService $pushService, FcmNotificationService $fcmService)
    {
        $this->pushService = $pushService;
        $this->fcmService = $fcmService;
    }

    public function index(GetNotificationsPageAction $action): Response
    {
        return Inertia::render('Notifications/Index', [
            'notifications' => $action->execute(auth()->user()),
        ]);
    }

    /**
     * Store a newly created notification.
     *
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSaasAdmin()) {
            abort(403, 'Only Super Admins can create notifications.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:1000'],
            'target_roles' => ['required', 'array', 'min:1'],
            'target_roles.*' => ['string', 'in:All,Staff,Students,Super Admin,Branch Manager,Instructor,Receptionist'],
        ]);

        // If "All" is selected, use single target_role for backward compatibility
        $targetRole = in_array('All', $validated['target_roles']) ? 'All' : $validated['target_roles'][0];

        $notification = Notification::create([
            'title' => $validated['title'],
            'message' => $validated['message'],
            'created_by' => $user->id,
            'target_role' => $targetRole,
            'target_roles' => $validated['target_roles'],
        ]);

        // Send push notifications asynchronously (both Web Push and FCM)
        $pushService = app(PushNotificationService::class);
        $fcmService = app(FcmNotificationService::class);
        $targetRoles = $validated['target_roles'];
        dispatch(function () use ($targetRoles, $notification, $pushService, $fcmService) {
            // Map notification roles to user roles
            $roleMap = [
                'Super Admin' => 'saas_admin',
                'Branch Manager' => 'manager',
                'Instructor' => 'instructor',
                'Receptionist' => 'receptionist',
                'Students' => 'student',
            ];

            $userRoles = [];
            foreach ($targetRoles as $role) {
                if ($role === 'All') {
                    // Send to all users
                    $pushService->sendToRole(['saas_admin', 'manager', 'instructor', 'receptionist', 'student'], 
                        $notification->title, 
                        $notification->message,
                        ['url' => route('dashboard'), 'notification_id' => $notification->id]
                    );
                    return;
                } elseif ($role === 'Staff') {
                    $userRoles = array_merge($userRoles, ['saas_admin', 'manager', 'instructor', 'receptionist']);
                } elseif (isset($roleMap[$role])) {
                    $userRoles[] = $roleMap[$role];
                }
            }

            if (!empty($userRoles)) {
                $pushService->sendToRole(
                    array_unique($userRoles),
                    $notification->title,
                    $notification->message,
                    ['url' => route('dashboard'), 'notification_id' => $notification->id]
                );
                $fcmService->sendToRole(
                    array_unique($userRoles),
                    $notification->title,
                    $notification->message,
                    ['url' => route('dashboard'), 'notification_id' => $notification->id]
                );
            }
        })->afterResponse();

        return redirect()->back()->with('success', 'Notification created successfully.');
    }


    /**
     * Delete a notification.
     *
     * @param int $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroy(int $id)
    {
        $user = auth()->user();
        
        // Only Super Admin can delete notifications
        if (!$user || !$user->isSaasAdmin()) {
            abort(403, 'Only Super Admins can delete notifications.');
        }

        $notification = Notification::findOrFail($id);
        $notification->delete();

        return redirect()->back()->with('success', 'Notification deleted successfully.');
    }

    /**
     * Get latest notifications for dashboard.
     *
     * @param Request $request
     * @return \Illuminate\Support\Collection
     */
    public function getLatest(Request $request)
    {
        $user = auth()->user();
        
        if (!$user) {
            return collect();
        }

        // Map user role to notification target role
        $targetRole = match($user->role->value) {
            'saas_admin' => 'Super Admin',
            'manager' => 'Branch Manager',
            'instructor' => 'Instructor',
            'student' => 'Students',
            default => 'All',
        };

        $notifications = Notification::forRole($targetRole)
            ->with('creator')
            ->get()
            ->map(function ($notification) use ($user) {
                $isRead = $notification->isReadBy($user->id);
                return [
                    'id' => $notification->id,
                    'title' => $notification->title,
                    'message' => $notification->message,
                    'created_at' => $notification->created_at,
                    'creator' => $notification->creator,
                    'is_read' => $isRead,
                ];
            })
            ->sortBy([
                ['is_read', 'asc'], // Unread first (false before true)
                ['created_at', 'desc'], // Then newest first
            ])
            ->values()
            ->take(5);

        return $notifications;
    }

    /**
     * Mark a notification as read for the current user.
     *
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function markAsRead(Request $request, int $id)
    {
        $user = auth()->user();
        
        if (!$user) {
            abort(401, 'Unauthorized');
        }

        $notification = Notification::findOrFail($id);
        $notification->markAsRead($user->id);

        // Return redirect response for Inertia compatibility
        // The frontend will reload only the notifications data
        return redirect()->back();
    }

    public function topUps(): Response
    {
        $defaultPackages = [
            ['id' => 'pkg_1', 'name' => 'Starter 500 SMS', 'credits' => 500, 'amount' => 1500, 'is_active' => true],
            ['id' => 'pkg_2', 'name' => 'Growth 1,500 SMS', 'credits' => 1500, 'amount' => 3500, 'is_active' => true],
            ['id' => 'pkg_3', 'name' => 'Pro 5,000 SMS', 'credits' => 5000, 'amount' => 10000, 'is_active' => true],
            ['id' => 'pkg_4', 'name' => 'Enterprise 10,000 SMS', 'credits' => 10000, 'amount' => 18000, 'is_active' => true],
        ];

        $packages = $defaultPackages;
        $bankInstructions = '';

        try {
            if (function_exists('tenancy') && tenancy()->initialized) {
                tenancy()->central(function () use (&$packages, &$bankInstructions) {
                    $raw = Setting::getValue('saas_sms_packages');
                    if ($raw) {
                        $decoded = json_decode((string) $raw, true);
                        if (is_array($decoded) && count($decoded) > 0) {
                            $packages = array_values(array_filter($decoded, fn ($p) => ($p['is_active'] ?? true)));
                        }
                    }
                    $saasCfg = json_decode((string) Setting::getValue('saas_platform_settings', '{}'), true) ?: [];
                    $bankInstructions = (string) ($saasCfg['topup_bank_instructions'] ?? '');
                });
            }
        } catch (\Throwable $e) {
            // fallback to defaults
        }

        return Inertia::render('Notifications/TopUps', [
            'topups' => NotificationTopup::with(['user:id,name', 'approver:id,name'])->latest()->paginate(15),
            'creditBalance' => (int) Setting::getValue('sms_credit_balance', '0'),
            'packages' => $packages,
            'bankInstructions' => $bankInstructions,
        ]);
    }

    public function requestTopUp(Request $request)
    {
        $validated = $request->validate([
            'package_name' => ['required', 'string', 'max:120'],
            'credits' => ['required', 'integer', 'min:1'],
            'amount' => ['required', 'numeric', 'min:0'],
            'reference_no' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $tenantInfo = null;
        if (function_exists('tenancy') && tenancy()->initialized && ($t = tenant())) {
            $tenantInfo = ['id' => $t->id, 'company' => $t->company ?? $t->id];
        }

        $topup = NotificationTopup::create($validated + [
            'user_id' => auth()->id(),
            'status' => 'pending',
        ]);

        if ($tenantInfo) {
            try {
                $centralNote = "[TenantID:{$tenantInfo['id']}] {$tenantInfo['company']} (LocalReq #{$topup->id})" . ($validated['notes'] ? ' — ' . $validated['notes'] : '');
                tenancy()->central(function () use ($validated, $centralNote) {
                    NotificationTopup::create([
                        'package_name' => $validated['package_name'],
                        'credits' => $validated['credits'],
                        'amount' => $validated['amount'],
                        'reference_no' => $validated['reference_no'],
                        'notes' => $centralNote,
                        'user_id' => null,
                        'status' => 'pending',
                    ]);
                });
            } catch (\Throwable $e) {
                // ignore central sync failure in tests
            }
        }

        return back()->with('success', 'Top-up request sent to SaaS Admin for approval.');
    }

    public function approveTopUp(NotificationTopup $topup)
    {
        if (!auth()->user()?->isSaasAdmin()) {
            abort(403, 'Only SaaS Admin can approve top-ups.');
        }

        if ($topup->status !== 'approved') {
            $topup->update([
                'status' => 'approved',
                'approved_by' => auth()->id(),
                'approved_at' => now(),
            ]);
            $current = (int) Setting::getValue('sms_credit_balance', '0');
            Setting::setValue('sms_credit_balance', (string) ($current + $topup->credits));
        }

        return back()->with('success', 'Top-up approved and credits added.');
    }
}
