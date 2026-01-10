<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Fix: Add plain_password column if it doesn't exist.
     * The previous migration might have failed because it tried to reference raw_password
     * before it existed.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Check if column exists first
            if (!Schema::hasColumn('students', 'plain_password')) {
                // Try to add after raw_password if it exists, otherwise just add at the end
                if (Schema::hasColumn('students', 'raw_password')) {
                    $table->string('plain_password', 255)->nullable()->after('raw_password')->comment('Plain text password for admin reference');
                } else {
                    $table->string('plain_password', 255)->nullable()->after('password')->comment('Plain text password for admin reference');
                }
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            if (Schema::hasColumn('students', 'plain_password')) {
                $table->dropColumn('plain_password');
            }
        });
    }
};
