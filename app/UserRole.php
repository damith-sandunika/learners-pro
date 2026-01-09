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
    case SUPER_ADMIN = 'super_admin';
    case BRANCH_MANAGER = 'branch_manager';
    case INSTRUCTOR = 'instructor';
    case RECEPTIONIST = 'receptionist';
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
        return in_array($this, [self::SUPER_ADMIN, self::BRANCH_MANAGER], true);
    }

    /**
     * Check if the role is super admin
     * 
     * @return bool
     */
    public function isSuperAdmin(): bool
    {
        return $this === self::SUPER_ADMIN;
    }

    /**
     * Check if the role is branch manager
     * 
     * @return bool
     */
    public function isBranchManager(): bool
    {
        return $this === self::BRANCH_MANAGER;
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
