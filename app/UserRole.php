<?php

namespace App;

/**
 * User Role Enumeration
 * 
 * Defines all available user roles in the system.
 * Used for Role-Based Access Control (RBAC).
 * 
 * @package App
 */
enum UserRole: string
{
    case SAAS_ADMIN = 'saas_admin';
    case OWNER = 'owner';
    case MANAGER = 'manager';
    case STAFF = 'staff';
    case INSTRUCTOR = 'instructor';
    case STUDENT = 'student';

    /**
     * Get all role values as an array
     * 
     * @return array<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Check if the role has admin privileges
     * 
     * @return bool
     */
    public function isAdmin(): bool
    {
        return in_array($this, [self::SAAS_ADMIN, self::OWNER, self::MANAGER], true);
    }

    /**
     * Check if the role is saas admin
     * 
     * @return bool
     */
    public function isSaasAdmin(): bool
    {
        return $this === self::SAAS_ADMIN;
    }

    /**
     * Check if the role is owner
     * 
     * @return bool
     */
    public function isOwner(): bool
    {
        return $this === self::OWNER;
    }

    /**
     * Check if the role is manager
     * 
     * @return bool
     */
    public function isManager(): bool
    {
        return $this === self::MANAGER;
    }

    public function isStaff(): bool
    {
        return $this === self::STAFF;
    }

    /**
     * Check if the role is instructor
     * 
     * @return bool
     */
    public function isInstructor(): bool
    {
        return $this === self::INSTRUCTOR;
    }

    /**
     * Check if the role is student
     * 
     * @return bool
     */
    public function isStudent(): bool
    {
        return $this === self::STUDENT;
    }
}
