<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates pivot table for student-license category relationships.
     * Supports multiple license categories per student.
     */
    public function up(): void
    {
        Schema::create('student_license_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade');
            $table->foreignId('license_category_id')
                ->constrained('license_categories')
                ->onDelete('cascade');
            $table->enum('status', ['pending', 'pass', 'fail'])->default('pending');
            $table->date('result_date')->nullable()->comment('Date when trial result was recorded');
            $table->timestamps();
            
            // Ensure unique combination of student and category
            $table->unique(['student_id', 'license_category_id']);
            
            // Index for faster queries
            $table->index(['student_id', 'status']);
            $table->index('result_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_license_categories');
    }
};
