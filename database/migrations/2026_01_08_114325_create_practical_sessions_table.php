<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the practical_sessions table to store driving lesson sessions.
     * Each session is linked to a branch, student, vehicle, and instructor.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('practical_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')
                ->constrained('branches')
                ->onDelete('restrict')
                ->comment('Foreign key to branches table for data isolation');

            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('restrict')
                ->comment('Foreign key to students table');

            $table->foreignId('vehicle_id')
                ->constrained('vehicles')
                ->onDelete('restrict')
                ->comment('Foreign key to vehicles table');

            $table->foreignId('instructor_id')
                ->nullable()
                ->constrained('users')
                ->onDelete('set null')
                ->comment('Foreign key to users table (instructor)');

            $table->date('session_date')->comment('Date of the practical session');
            $table->time('start_time')->comment('Session start time');
            $table->time('end_time')->comment('Session end time');
            $table->string('status', 20)->default('scheduled')->comment('Session status: Scheduled, Completed, Canceled');
            $table->text('notes')->nullable()->comment('Session notes or remarks');
            $table->text('instructor_notes')->nullable()->comment('Instructor feedback after session');

            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance and data isolation queries
            $table->index('branch_id');
            $table->index('student_id');
            $table->index('vehicle_id');
            $table->index('instructor_id');
            $table->index('session_date');
            $table->index('status');
            $table->index(['branch_id', 'session_date']);
            $table->index(['branch_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('practical_sessions');
    }
};
