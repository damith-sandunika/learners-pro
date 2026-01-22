<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Add all document verification columns (if they don't exist)
            if (!Schema::hasColumn('students', 'profile_picture_verified')) {
                $table->boolean('profile_picture_verified')->default(false)->after('application_verified');
            }
            if (!Schema::hasColumn('students', 'nic_front_verified')) {
                $table->boolean('nic_front_verified')->default(false)->after('nic_verified');
            }
            if (!Schema::hasColumn('students', 'nic_back_verified')) {
                $table->boolean('nic_back_verified')->default(false)->after('nic_front_verified');
            }
            if (!Schema::hasColumn('students', 'medical_report_verified')) {
                $table->boolean('medical_report_verified')->default(false)->after('medical_verified');
            }
            if (!Schema::hasColumn('students', 'application_form_verified')) {
                $table->boolean('application_form_verified')->default(false)->after('application_verified');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn([
                'profile_picture_verified',
                'nic_front_verified',
                'nic_back_verified',
                'medical_report_verified',
                'application_form_verified',
            ]);
        });
    }
};
