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
     * Updates existing 'branch_admin' roles to 'branch_manager' to match the new enum.
     * 
     * @return void
     */
    public function up(): void
    {
        // Update existing branch_admin roles to branch_manager
        DB::table('users')
            ->where('role', 'branch_admin')
            ->update(['role' => 'branch_manager']);
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        // Revert branch_manager back to branch_admin
        DB::table('users')
            ->where('role', 'branch_manager')
            ->update(['role' => 'branch_admin']);
    }
};
