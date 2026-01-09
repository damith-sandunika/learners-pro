<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the questions table to store MCQ theory questions.
     * Questions are global (shared across all branches) for standardized testing.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            
            $table->text('question_text')->comment('The question text');
            $table->string('option_a', 500)->comment('Option A');
            $table->string('option_b', 500)->comment('Option B');
            $table->string('option_c', 500)->comment('Option C');
            $table->string('option_d', 500)->comment('Option D');
            $table->enum('correct_option', ['A', 'B', 'C', 'D'])->comment('Correct option (A, B, C, or D)');
            $table->text('explanation')->nullable()->comment('Optional explanation for the correct answer');

            $table->timestamps();
            $table->softDeletes();

            // Index for performance
            $table->index('correct_option');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
