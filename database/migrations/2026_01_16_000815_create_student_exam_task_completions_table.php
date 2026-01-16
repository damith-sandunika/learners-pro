<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates student_exam_task_completions table to track written/exam lesson completions.
     */
    public function up(): void
    {
        Schema::create('student_exam_task_completions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade');
            $table->foreignId('exam_task_id')
                ->constrained('exam_tasks')
                ->onDelete('cascade');
            $table->date('date')->comment('Date of the lesson');
            $table->time('start_time')->comment('Start time of the lesson');
            $table->time('end_time')->comment('End time of the lesson');
            $table->foreignId('instructor_id')
                ->nullable()
                ->constrained('users')
                ->onDelete('set null')
                ->comment('Instructor who conducted the lesson');
            $table->text('notes')->nullable()->comment('Optional notes');
            $table->timestamps();
            
            $table->index(['student_id', 'date']);
            $table->index('exam_task_id');
            $table->index('instructor_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_exam_task_completions');
    }
};
