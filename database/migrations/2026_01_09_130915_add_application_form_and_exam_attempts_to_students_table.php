<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds application form upload and exam attempt tracking.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Application form upload
            $table->string('application_form_path')->nullable()->after('medical_report_path')->comment('Path to uploaded application form');
            $table->boolean('application_verified')->default(false)->after('application_form_path')->comment('Admin verification status for application form');
            
            // Exam attempt tracking
            $table->integer('exam_attempt_number')->default(0)->after('exam_status')->comment('Number of exam attempts (0 = not attempted, 1 = first attempt, etc.)');
            
            // Index
            $table->index('exam_attempt_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'application_form_path',
                'application_verified',
                'exam_attempt_number',
            ]);
        });
    }
};
