<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds vehicle photo and license issued date fields to vehicles table.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->string('vehicle_photo', 500)->nullable()->after('model')->comment('Path to vehicle photo');
            $table->date('license_issued_date')->nullable()->after('license_expiry')->comment('Vehicle license issued date');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->dropColumn(['vehicle_photo', 'license_issued_date']);
        });
    }
};
