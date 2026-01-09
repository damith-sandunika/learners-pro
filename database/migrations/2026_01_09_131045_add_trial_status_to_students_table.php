<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds trial_status field to track trial pass/fail status.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('trial_status', 20)->nullable()->default('Pending')->after('trial_date')->comment('Trial status: Pending, Passed, Failed');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn('trial_status');
        });
    }
};

