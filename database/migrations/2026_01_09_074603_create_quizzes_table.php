<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the quizzes table to store examination papers.
     * Each quiz is created by a Super Admin and contains multiple questions.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('quizzes', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255)->comment('Quiz/Paper title');
            $table->text('description')->nullable()->comment('Quiz description');
            $table->integer('time_limit_minutes')->default(60)->comment('Time limit in minutes');
            $table->foreignId('created_by')
                ->constrained('users')
                ->onDelete('restrict')
                ->comment('Super Admin who created this quiz');
            $table->boolean('is_active')->default(true)->comment('Whether the quiz is active and available');
            
            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance
            $table->index('created_by');
            $table->index('is_active');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('quizzes');
    }
};
