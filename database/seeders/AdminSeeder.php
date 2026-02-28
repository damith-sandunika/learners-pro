<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Branch;
use App\UserRole;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        // Create Super Admin
        $superAdmin = User::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('password'),
                'role' => UserRole::SUPER_ADMIN->value,
                'branch_id' => null
            ]
        );

        // Get a branch if available, or create one
        $branch = Branch::first();
        if (!$branch) {
            $branch = Branch::create([
                'name' => 'Main Branch',
                'address' => '123 Main St',
                'phone' => '0112345678',
            ]);
        }

        // Create Branch Admin
        $branchAdmin = User::updateOrCreate(
            ['email' => 'manager@admin.com'],
            [
                'name' => 'Branch Manager',
                'password' => Hash::make('password'),
                'role' => UserRole::BRANCH_MANAGER->value,
                'branch_id' => $branch->id
            ]
        );
        
        $this->command->info('Super Admin created: admin@admin.com / password');
        $this->command->info('Branch Manager created: manager@admin.com / password');
    }
}
