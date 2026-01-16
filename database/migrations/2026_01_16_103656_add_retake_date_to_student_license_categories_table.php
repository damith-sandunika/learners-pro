<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    /**
     * Run the migrations.
     * 
     * Adds retake_date column to track when a failed category's retake is scheduled.
     */
    public function up(): void
    {
        Schema::table('student_license_categories', function (Blueprint $table) {
            $table->date('retake_date')->nullable()->after('result_date')->comment('Date scheduled for retake after failure');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('student_license_categories', function (Blueprint $table) {
            $table->dropColumn('retake_date');
        });
    }
};
