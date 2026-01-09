<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds exam tracking fields to students table.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->date('medical_date')->nullable()->after('status')->comment('Medical examination date');
            $table->date('written_exam_date')->nullable()->after('medical_date')->comment('Written exam date');
            $table->date('trial_date')->nullable()->after('written_exam_date')->comment('Trial exam date');
            $table->string('exam_status', 20)->nullable()->default('Pending')->after('trial_date')->comment('Exam status: Pending, Passed, Failed');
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
            $table->dropColumn(['medical_date', 'written_exam_date', 'trial_date', 'exam_status']);
        });
    }
};
