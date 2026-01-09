<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    /**
     * Run the migrations.
     * 
     * Adds branch_id and role columns to users table for multi-tenancy and RBAC.
     * branch_id is nullable to allow super_admin users who can access all branches.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('branch_id')
                ->nullable()
                ->after('id')
                ->constrained('branches')
                ->onDelete('restrict')
                ->comment('Foreign key to branches table. Null for super_admin users.');

            $table->string('role', 50)
                ->default('student')
                ->after('branch_id')
                ->comment('User role: super_admin, branch_admin, instructor, receptionist, student');

            // Indexes for performance and data isolation queries
            $table->index('branch_id');
            $table->index('role');
            $table->index(['branch_id', 'role']);
        });
    }

    /**
     * Reverse the migrations.
     * 
     * Removes branch_id and role columns from users table.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['branch_id']);
            $table->dropIndex(['branch_id', 'role']);
            $table->dropIndex(['role']);
            $table->dropIndex(['branch_id']);
            $table->dropColumn(['branch_id', 'role']);
        });
    }
};
