<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the quiz_results table to store student examination results.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('quiz_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade')
                ->comment('Student who took the quiz');
            $table->foreignId('quiz_id')
                ->constrained('quizzes')
                ->onDelete('cascade')
                ->comment('Quiz/Paper that was taken');
            $table->integer('total_questions')->default(0)->comment('Total number of questions in the quiz');
            $table->integer('correct_answers')->default(0)->comment('Number of correct answers');
            $table->decimal('score', 5, 2)->default(0)->comment('Score percentage');
            $table->integer('time_taken')->default(0)->comment('Time taken in seconds');
            $table->json('answers')->nullable()->comment('JSON array of student answers: [{"question_id": 1, "selected_option": "A", "is_correct": true}]');
            $table->timestamp('started_at')->nullable()->comment('When the student started the quiz');
            $table->timestamp('completed_at')->nullable()->comment('When the student completed the quiz');
            
            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance
            $table->index('student_id');
            $table->index('quiz_id');
            $table->index('completed_at');
            $table->index(['student_id', 'quiz_id']);
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('quiz_results');
    }
};
