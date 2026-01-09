<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds advanced workflow fields for gated student progression:
     * - Document uploads (NIC copy, medical report)
     * - Document verification status
     * - Exam date for countdown
     * - License pick-up date
     * - Archiving flag
     * - Student login credentials
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Document uploads
            $table->string('nic_copy_path')->nullable()->after('nic')->comment('Path to uploaded NIC copy document');
            $table->string('medical_report_path')->nullable()->after('medical_date')->comment('Path to uploaded medical report');
            
            // Document verification
            $table->boolean('nic_verified')->default(false)->after('nic_copy_path')->comment('Admin verification status for NIC copy');
            $table->boolean('medical_verified')->default(false)->after('medical_report_path')->comment('Admin verification status for medical report');
            
            // Exam date for countdown (separate from written_exam_date which is when they took it)
            $table->date('exam_scheduled_date')->nullable()->after('written_exam_date')->comment('Scheduled exam date for countdown display');
            
            // License pick-up
            $table->date('license_pickup_date')->nullable()->after('license_issued_date')->comment('Date when license was picked up by student');
            $table->boolean('license_picked_up')->default(false)->after('license_pickup_date')->comment('Flag indicating if license has been picked up');
            
            // Archiving
            $table->boolean('is_archived')->default(false)->after('status')->comment('Flag to archive completed students');
            $table->timestamp('archived_at')->nullable()->after('is_archived')->comment('Timestamp when student was archived');
            
            // Student login credentials
            $table->string('username')->nullable()->unique()->after('email')->comment('Unique username for student login');
            $table->string('password')->nullable()->after('username')->comment('Hashed password for student login');
            $table->timestamp('credentials_generated_at')->nullable()->after('password')->comment('When credentials were generated');
            
            // Indexes
            $table->index('is_archived');
            $table->index('username');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'nic_copy_path',
                'medical_report_path',
                'nic_verified',
                'medical_verified',
                'exam_scheduled_date',
                'license_pickup_date',
                'license_picked_up',
                'is_archived',
                'archived_at',
                'username',
                'password',
                'credentials_generated_at',
            ]);
        });
    }
};
