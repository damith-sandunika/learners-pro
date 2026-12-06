<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Removes the unique constraint from the nic column to allow
     * multiple student profiles with the same NIC (e.g., for different license categories).
     */
    public function up(): void
    {
        if (\DB::getDriverName() === 'sqlite') {
            try {
                Schema::table('students', function (Blueprint $table) {
                    $table->dropUnique(['nic']);
                });
            } catch (\Exception $e) {
                // Index might not exist in SQLite
            }
            return;
        }

        $indexes = \DB::select("SHOW INDEXES FROM students WHERE Column_name = 'nic' AND Non_unique = 0");
        foreach ($indexes as $index) {
            try {
                \DB::statement("ALTER TABLE `students` DROP INDEX `{$index->Key_name}`");
            } catch (\Exception $e) {
                continue;
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Re-add the unique constraint on nic column
            // Note: This may fail if there are duplicate NICs in the database
            $table->unique('nic');
        });
    }
};
