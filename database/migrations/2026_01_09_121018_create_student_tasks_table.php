<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates student_tasks table for practical training task checklist.
     * Tasks are defined by Admin/Owner and marked as done by Instructors.
     */
    public function up(): void
    {
        Schema::create('student_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade')
                ->comment('Student this task belongs to');
            
            $table->string('task_name', 255)->comment('Name of the task (e.g., Hill Start, 3-point turn)');
            $table->text('description')->nullable()->comment('Optional description of the task');
            $table->boolean('is_completed')->default(false)->comment('Whether the task has been completed');
            $table->timestamp('completed_at')->nullable()->comment('When the task was marked as completed');
            
            $table->foreignId('completed_by')->nullable()
                ->constrained('users')
                ->onDelete('set null')
                ->comment('Instructor who marked this task as done');
            
            $table->text('instructor_notes')->nullable()->comment('Optional notes from instructor');
            
            $table->integer('order')->default(0)->comment('Display order for tasks');
            
            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('student_id');
            $table->index('is_completed');
            $table->index(['student_id', 'is_completed']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_tasks');
    }
};
