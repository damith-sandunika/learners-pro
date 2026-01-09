<?php

namespace Database\Seeders;

use App\Models\Branch;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

/**
 * Branch Seeder
 * 
 * Seeds initial branch data for the application.
 * 
 * @package Database\Seeders
 */
class BranchSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     * 
     * Creates the default main branch and additional sample branches.
     * 
     * @return void
     */
    public function run(): void
    {
        // Create Main Branch - Colombo (Default Branch)
        Branch::create([
            'name' => 'Main Branch - Colombo',
            'address' => '123 Galle Road, Colombo 03, Sri Lanka',
            'phone' => '+94 11 234 5678',
            'email' => 'colombo@learners.com',
        ]);

        // Optional: Create additional sample branches for testing
        Branch::create([
            'name' => 'North Branch - Kandy',
            'address' => '456 Peradeniya Road, Kandy, Sri Lanka',
            'phone' => '+94 81 234 5678',
            'email' => 'kandy@learners.com',
        ]);

        Branch::create([
            'name' => 'South Branch - Galle',
            'address' => '789 Church Street, Galle, Sri Lanka',
            'phone' => '+94 91 234 5678',
            'email' => 'galle@learners.com',
        ]);
    }
}
