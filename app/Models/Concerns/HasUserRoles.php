<?php

namespace App\Models\Concerns;

use App\UserRole;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

trait HasUserRoles
{
    public function getRoleAttribute($value): ?UserRole
    {
        if ($value === null) {
            return null;
        }
        if ($value instanceof UserRole) {
            return $value;
        }

        try {
            return UserRole::from($value);
        } catch (\ValueError) {
            Log::warning("Invalid user role '{$value}' for user ID {$this->id}. Defaulting to 'manager'.");
            if (isset($this->attributes['id'])) {
                DB::table('users')->where('id', $this->attributes['id'])->update(['role' => UserRole::MANAGER->value]);
                $this->attributes['role'] = UserRole::MANAGER->value;
            }
            return UserRole::MANAGER;
        }
    }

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

    public function getRawRoleValue(): ?string
    {
        return $this->getRawOriginal('role');
    }

    public function isSaasAdmin(): bool
    {
        return $this->role === UserRole::SAAS_ADMIN;
    }

    public function isManager(): bool
    {
        return $this->role === UserRole::MANAGER;
    }

    public function isOwner(): bool
    {
        return $this->role === UserRole::OWNER;
    }

    public function isBranchAdmin(): bool
    {
        return $this->isManager();
    }

    public function isAdmin(): bool
    {
        return $this->role?->isAdmin() ?? false;
    }

    public function isInstructor(): bool
    {
        return $this->role === UserRole::INSTRUCTOR;
    }

    public function isStaff(): bool
    {
        return $this->role === UserRole::STAFF;
    }

    public function isStudent(): bool
    {
        return $this->role === UserRole::STUDENT;
    }

    public function canAccessBranch(?int $branchId): bool
    {
        return $this->isSaasAdmin() || $this->isOwner() || $this->branch_id === $branchId;
    }

    public function getBranchId(): ?int
    {
        return $this->branch_id;
    }
}
