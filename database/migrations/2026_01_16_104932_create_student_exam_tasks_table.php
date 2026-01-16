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
     * Creates student_exam_tasks table for written exam task checklist.
     * Tasks are defined in exam_tasks and marked as done by Admins/Instructors.
     */
    public function up(): void
    {
        Schema::create('student_exam_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade')
                ->comment('Student this task belongs to');
            
            $table->foreignId('exam_task_id')
                ->constrained('exam_tasks')
                ->onDelete('cascade')
                ->comment('Reference to the exam task definition');
            
            $table->boolean('is_completed')->default(false)->comment('Whether the task has been completed');
            $table->timestamp('completed_at')->nullable()->comment('When the task was marked as completed');
            
            $table->foreignId('completed_by')->nullable()
                ->constrained('users')
                ->onDelete('set null')
                ->comment('User who marked this task as done');
            
            $table->text('notes')->nullable()->comment('Optional notes');
            
            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('student_id');
            $table->index('exam_task_id');
            $table->index('is_completed');
            $table->index(['student_id', 'exam_task_id']);
            $table->unique(['student_id', 'exam_task_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_exam_tasks');
    }
};
