<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

use App\Traits\BelongsToBranch;

class Notification extends Model
{
    use BelongsToBranch;

    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'title',
        'message',
        'created_by',
        'target_role',
        'target_roles',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'target_roles' => 'array',
        ];
    }

    /**
     * Get the user who created this notification.
     *
     * @return BelongsTo
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the users who have read this notification.
     *
     * @return BelongsToMany
     */
    public function readers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'notification_user')
            ->withPivot('is_read', 'read_at')
            ->withTimestamps();
    }

    /**
     * Check if a specific user has read this notification.
     *
     * @param int|null $userId
     * @return bool
     */
    public function isReadBy(?int $userId): bool
    {
        if (!$userId) {
            return false;
        }

        return $this->readers()
            ->where('user_id', $userId)
            ->wherePivot('is_read', true)
            ->exists();
    }

    /**
     * Mark notification as read for a specific user.
     *
     * @param int $userId
     * @return void
     */
    public function markAsRead(int $userId): void
    {
        $this->readers()->syncWithoutDetaching([
            $userId => [
                'is_read' => true,
                'read_at' => now(),
            ]
        ]);
    }

    /**
     * Scope to filter notifications by target role.
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @param string|null $userRole
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeForRole($query, $userRole = null)
    {
        if (!$userRole) {
            return $query->where('target_role', 'All');
        }

        // Map user role to notification role format
        $roleMap = [
            'saas_admin' => 'Super Admin',
            'manager' => 'Branch Manager',
            'instructor' => 'Instructor',
            'receptionist' => 'Receptionist',
            'student' => 'Students',
        ];
        
        $notificationRole = $roleMap[$userRole] ?? $userRole;
        $staffRoles = ['Super Admin', 'Branch Manager', 'Instructor', 'Receptionist'];

        return $query->where(function ($q) use ($notificationRole, $staffRoles, $userRole) {
            // Legacy single role support
            $q->where('target_role', 'All')
              ->orWhere('target_role', $notificationRole);
            
            // Multi-role support (JSON column)
            $q->orWhereJsonContains('target_roles', 'All')
              ->orWhereJsonContains('target_roles', $notificationRole);
            
            // If user is staff, also show notifications targeted to "Staff"
            if (in_array($notificationRole, $staffRoles)) {
                $q->orWhereJsonContains('target_roles', 'Staff');
            }
        });
    }
}
