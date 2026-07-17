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
 * Creates saas_admin, owner, and manager users.
 * 
 * @package Database\Seeders
 */
class UserSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     * 
     * @return void
     */
    public function run(): void
    {
        // 1. Create SaaS Admin (branch_id = null for global access)
        User::create([
            'name' => 'SaaS Admin',
            'email' => 'admin@learners.com',
            'password' => Hash::make('admin123'),
            'branch_id' => null, // global access
            'role' => UserRole::SAAS_ADMIN->value,
        ]);

        $mainBranch = Branch::where('name', 'Main Branch - Colombo')->first();
        $northBranch = Branch::where('name', 'North Branch - Kandy')->first();

        if ($mainBranch) {
            // 2. Create Branch Owner
            User::create([
                'name' => 'Colombo Branch Owner',
                'email' => 'colombo.owner@learners.com',
                'password' => Hash::make('password123'),
                'branch_id' => $mainBranch->id,
                'role' => UserRole::OWNER->value,
            ]);
        }

        if ($northBranch) {
            // 3. Create Branch Manager
            User::create([
                'name' => 'Kandy Branch Manager',
                'email' => 'kandy.manager@learners.com',
                'password' => Hash::make('password123'),
                'branch_id' => $northBranch->id,
                'role' => UserRole::MANAGER->value,
            ]);
        }
    }
}
