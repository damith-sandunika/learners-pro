<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds progress tracking fields for step-by-step student workflow.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->enum('current_step', ['registration', 'written_exam', 'trial', 'license_issued'])
                ->default('registration')
                ->after('status')
                ->comment('Current step in student progress workflow');

            $table->boolean('medical_completed')->default(false)
                ->after('current_step')
                ->comment('Whether medical examination is completed');

            $table->boolean('application_submitted')->default(false)
                ->after('medical_completed')
                ->comment('Whether license application is submitted');

            $table->date('license_issued_date')->nullable()
                ->after('trial_date')
                ->comment('Date when license was issued');

            // Add index for filtering by current step
            $table->index('current_step');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropIndex(['current_step']);
            $table->dropColumn([
                'current_step',
                'medical_completed',
                'application_submitted',
                'license_issued_date',
            ]);
        });
    }
};
