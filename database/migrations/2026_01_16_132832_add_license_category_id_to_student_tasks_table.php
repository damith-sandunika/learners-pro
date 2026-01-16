<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds license_category_id to student_tasks table to isolate task completions by category.
     * This ensures that completing a task for Category B does not mark it as done for Category A.
     */
    public function up(): void
    {
        // Skip if column already exists (from previous failed migration attempt)
        if (Schema::hasColumn('student_tasks', 'license_category_id')) {
            // Column already exists - migration already partially applied
            return;
        }
        
        Schema::table('student_tasks', function (Blueprint $table) {
            $table->foreignId('license_category_id')
                ->nullable()
                ->after('student_id')
                ->constrained('license_categories')
                ->onDelete('cascade')
                ->comment('License category this task belongs to (for multi-category isolation)');
        });
        
        // Add indexes separately (skip task_name index due to length limit)
        Schema::table('student_tasks', function (Blueprint $table) {
            try {
                $table->dropIndex(['student_id', 'is_completed']);
            } catch (\Exception $e) {
                // Index might not exist
            }
            $table->index(['student_id', 'license_category_id', 'is_completed'], 'student_category_status_index');
            // Note: Cannot index task_name (VARCHAR 255) due to MySQL key length limit
            // We'll query by student_id + license_category_id + task_name in code
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('student_tasks', function (Blueprint $table) {
            // Restore original index
            $table->index(['student_id', 'is_completed']);
            $table->dropIndex('student_category_task_unique');
            $table->dropForeign(['license_category_id']);
            $table->dropColumn('license_category_id');
        });
    }
};
