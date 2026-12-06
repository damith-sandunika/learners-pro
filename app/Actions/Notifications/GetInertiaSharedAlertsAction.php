<?php

namespace App\Actions\Notifications;

use App\Models\Notification;
use App\Models\User;
use App\Models\Vehicle;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class GetInertiaSharedAlertsAction
{
    public function getLatestNotifications(?User $user): array
    {
        if (!$user) {
            return [];
        }

        try {
            $targetRole = match ($user->role?->value) {
                'saas_admin' => 'Super Admin',
                'manager' => 'Branch Manager',
                'owner' => 'Branch Owner',
                'instructor' => 'Instructor',
                'receptionist' => 'Receptionist',
                default => 'All',
            };

            return Notification::forRole($targetRole)
                ->with('creator:id,name,email')
                ->get()
                ->map(fn ($n) => [
                    'id' => $n->id,
                    'title' => $n->title,
                    'message' => $n->message,
                    'created_at' => $n->created_at,
                    'creator' => $n->creator ? [
                        'id' => $n->creator->id,
                        'name' => $n->creator->name,
                        'email' => $n->creator->email,
                    ] : null,
                    'is_read' => $n->isReadBy($user->id),
                ])
                ->sortBy([['is_read', 'asc'], ['created_at', 'desc']])
                ->values()
                ->take(5)
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Error fetching notifications in middleware: ' . $e->getMessage());
            return [];
        }
    }

    public function getMaintenanceAlerts(?User $user): array
    {
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            return [];
        }

        if ((int) now()->format('H') < 10) {
            return [];
        }

        $branchKey = $user->isSaasAdmin() ? 'all' : ($user->branch_id ?? 'none');

        return Cache::remember("maintenance_alerts_{$branchKey}_" . today()->toDateString(), now()->addMinutes(10), function () use ($user) {
            try {
                $today = Carbon::today();
                $alertDays = [7, 3, 1];
                $fields = [
                    'license_expiry' => ['key' => 'license', 'label' => 'License'],
                    'insurance_expiry' => ['key' => 'insurance', 'label' => 'Insurance'],
                    'emission_test_expiry' => ['key' => 'emission_test', 'label' => 'Emission Test'],
                ];

                $vehicles = Vehicle::query()
                    ->when(!$user->isSaasAdmin() && $user->branch_id, fn ($q) => $q->where('branch_id', $user->branch_id))
                    ->where('is_active', true)
                    ->get();

                $alerts = [];
                foreach ($vehicles as $vehicle) {
                    foreach ($fields as $col => $meta) {
                        if (!$vehicle->$col) {
                            continue;
                        }
                        $days = $today->diffInDays(Carbon::parse($vehicle->$col), false);
                        if (in_array($days, $alertDays, true)) {
                            $alerts[] = [
                                'vehicle_id' => $vehicle->id,
                                'vehicle_number' => $vehicle->vehicle_number,
                                'model' => $vehicle->model,
                                'vehicle_photo' => $vehicle->vehicle_photo,
                                'document_type' => $meta['label'],
                                'document_type_key' => $meta['key'],
                                'expiry_date' => $vehicle->$col->format('Y-m-d'),
                                'days_until_expiry' => $days,
                            ];
                        }
                    }
                }

                return $alerts;
            } catch (\Exception) {
                return [];
            }
        });
    }
}
