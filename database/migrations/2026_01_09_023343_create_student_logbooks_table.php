<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the student_logbooks table to store instructor feedback and lesson progress.
     * Each entry is linked to a student and an instructor.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('student_logbooks', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade')
                ->comment('Foreign key to students table');

            $table->foreignId('instructor_id')
                ->constrained('users')
                ->onDelete('restrict')
                ->comment('Foreign key to users table (instructor)');

            $table->json('skills_covered')->nullable()->comment('Array of skills covered in this lesson (e.g., Reversing, Parking, Hill Start)');
            $table->tinyInteger('rating')->unsigned()->comment('Rating from 1 to 5');
            $table->text('instructor_comments')->nullable()->comment('Instructor feedback and comments');
            $table->date('date')->comment('Date of the lesson');

            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance
            $table->index('student_id');
            $table->index('instructor_id');
            $table->index('date');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('student_logbooks');
    }
};
