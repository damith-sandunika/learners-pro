<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates exam_attempts table to track exam attempt history.
     */
    public function up(): void
    {
        Schema::create('exam_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade');
            $table->date('exam_date')->comment('Date of the exam attempt');
            $table->enum('status', ['Passed', 'Failed'])->comment('Result of the attempt');
            $table->integer('attempt_number')->comment('1st, 2nd, 3rd, etc.');
            $table->text('notes')->nullable()->comment('Optional notes about the attempt');
            $table->timestamps();
            
            $table->index(['student_id', 'attempt_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exam_attempts');
    }
};
