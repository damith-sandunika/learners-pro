<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Fixes invalid user roles in the database.
     * Changes "receptionist" and other invalid roles to "instructor" (default).
     */
    public function up(): void
    {
        // Get valid roles
        $validRoles = ['super_admin', 'branch_manager', 'instructor', 'student'];
        
        // Update users with invalid roles to 'instructor' (default)
        DB::table('users')
            ->whereNotIn('role', $validRoles)
            ->orWhereNull('role')
            ->update([
                'role' => 'instructor',
                'updated_at' => now(),
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Cannot reverse this migration as we don't know what the original invalid roles were
    }
};
