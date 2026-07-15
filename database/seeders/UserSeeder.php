<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\User;
use App\UserRole;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * User Seeder
 * 
 * Seeds initial user data for the application.
 * Creates a super admin and sample branch users.
 * 
 * @package Database\Seeders
 */
class UserSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     * 
     * Creates the Super Admin user and sample branch users.
     * Super Admin has branch_id as null for global access across all branches.
     * 
     * @return void
     */
    public function run(): void
    {
        // Create Super Admin (branch_id = null for global access)
        // This user can access all branches due to BranchScope logic
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@learners.com',
            'password' => Hash::make('admin123'),
            'branch_id' => null, // null = global access to all branches
            'role' => UserRole::SUPER_ADMIN->value,
        ]);

        // Get the main branch for assigning branch-specific users
        $mainBranch = Branch::where('name', 'Main Branch - Colombo')->first();
        $northBranch = Branch::where('name', 'North Branch - Kandy')->first();

        if ($mainBranch) {
            // Main Branch Admin
            User::create([
                'name' => 'Colombo Branch Admin',
                'email' => 'colombo.admin@learners.com',
                'password' => Hash::make('password123'),
                'branch_id' => $mainBranch->id,
                'role' => UserRole::BRANCH_MANAGER->value,
            ]);

            // Main Branch Receptionist
            User::create([
                'name' => 'Colombo Receptionist',
                'email' => 'colombo.receptionist@learners.com',
                'password' => Hash::make('password123'),
                'branch_id' => $mainBranch->id,
                'role' => UserRole::RECEPTIONIST->value,
            ]);

            // Main Branch Instructor
            User::create([
                'name' => 'Colombo Instructor',
                'email' => 'colombo.instructor@learners.com',
                'password' => Hash::make('password123'),
                'branch_id' => $mainBranch->id,
                'role' => UserRole::INSTRUCTOR->value,
            ]);
        }

        if ($northBranch) {
            // North Branch Admin
            User::create([
                'name' => 'Kandy Branch Admin',
                'email' => 'kandy.admin@learners.com',
                'password' => Hash::make('password123'),
                'branch_id' => $northBranch->id,
                'role' => UserRole::BRANCH_MANAGER->value,
            ]);
        }
    }
}
