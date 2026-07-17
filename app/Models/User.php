<?php

namespace App\Models;

use App\UserRole;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * User Model
 * 
 * Represents a system user with role-based access control.
 * Users are linked to branches (except super_admin) for data isolation.
 * 
 * @package App\Models
 */
use App\Traits\BelongsToBranch;

class User extends Authenticatable
{
    use BelongsToBranch;

    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'branch_id',
        'role',
        'profile_photo_path',
        'experience',
        'bio',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            // Note: role casting is handled manually via getRoleAttribute to handle invalid values gracefully
        ];
    }

    /**
     * Get the user's role with graceful handling of invalid values.
     * If the role in the database is invalid, defaults to INSTRUCTOR.
     * 
     * @return UserRole
     */
    public function getRoleAttribute($value): UserRole
    {
        if ($value === null) {
            return UserRole::INSTRUCTOR; // Default role
        }

        try {
            return UserRole::from($value);
        } catch (\ValueError $e) {
            // Log the error and fix the database value
            Log::warning("Invalid user role '{$value}' for user ID {$this->id}. Fixing to INSTRUCTOR.", [
                'user_id' => $this->id ?? 'unknown',
                'invalid_role' => $value,
            ]);
            
            // Fix the database value if we have an ID
            if (isset($this->attributes['id'])) {
                DB::table('users')
                    ->where('id', $this->attributes['id'])
                    ->update(['role' => UserRole::INSTRUCTOR->value]);
                $this->attributes['role'] = UserRole::INSTRUCTOR->value;
            }
            
            // Return default role to prevent crashes
            return UserRole::INSTRUCTOR;
        }
    }

    /**
     * Set the user's role.
     * 
     * @param UserRole|string $value
     * @return void
     */
    public function setRoleAttribute($value): void
    {
        if ($value instanceof UserRole) {
            $this->attributes['role'] = $value->value;
        } elseif (is_string($value) && UserRole::tryFrom($value)) {
            $this->attributes['role'] = $value;
        } else {
            throw new \InvalidArgumentException("Invalid role value: {$value}");
        }
    }

    /**
     * Get the branch that this user belongs to.
     * Returns null for super_admin users.
     * 
     * @return BelongsTo|null
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /**
     * Get all payments recorded by this user.
     * 
     * @return HasMany
     */
    public function recordedPayments(): HasMany
    {
        return $this->hasMany(Payment::class, 'recorded_by');
    }

    /**
     * Check if the user is a super admin.
     * 
     * @return bool
     */
    public function isSaasAdmin(): bool
    {
        return $this->role === UserRole::SAAS_ADMIN;
    }
    
    /**
     * Get the raw role value from the database (bypassing enum casting).
     * Useful for checking invalid roles before fixing them.
     * 
     * @return string|null
     */
    public function getRawRoleValue(): ?string
    {
        return $this->getRawOriginal('role');
    }

    /**
     * Check if the user is a branch manager.
     * 
     * @return bool
     */
    public function isManager(): bool
    {
        return $this->role === UserRole::MANAGER;
    }

    /**
     * Alias for backward compatibility
     * 
     * @return bool
     */
    public function isBranchAdmin(): bool
    {
        return $this->isManager();
    }

    /**
     * Check if the user has admin privileges (super_admin or branch_manager).
     * 
     * @return bool
     */
    public function isAdmin(): bool
    {
        return $this->role?->isAdmin() ?? false;
    }

    /**
     * Check if the user is an instructor.
     * 
     * @return bool
     */
    public function isInstructor(): bool
    {
        return $this->role === UserRole::INSTRUCTOR;
    }

    /**
     * Check if the user is a student.
     * 
     * @return bool
     */
    public function isStudent(): bool
    {
        return $this->role === UserRole::STUDENT;
    }

    /**
     * Check if the user can access a specific branch.
     * Super admins can access all branches.
     * 
     * @param int|null $branchId
     * @return bool
     */
    public function canAccessBranch(?int $branchId): bool
    {
        if ($this->isSaasAdmin()) {
            return true;
        }

        return $this->branch_id === $branchId;
    }

    /**
     * Get the user's current branch ID.
     * Returns null for super_admin users.
     * 
     * @return int|null
     */
    public function getBranchId(): ?int
    {
        return $this->branch_id;
    }

    /**
     * The "booted" method of the model.
     *
     * @return void
     */
    protected static function booted(): void
    {
        static::deleting(function ($user) {
            if ($user->profile_photo_path) {
                try {
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($user->profile_photo_path);
                } catch (\Exception $e) {
                    \Illuminate\Support\Facades\Log::warning("Failed to delete profile photo for deleted user: {$user->profile_photo_path}");
                }
            }
        });
    }
}
