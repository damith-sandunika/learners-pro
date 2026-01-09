<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds expiry date fields for vehicle documents: license, insurance, and emission test.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->date('license_expiry')->nullable()->after('last_service_date')->comment('Vehicle license expiry date');
            $table->date('insurance_expiry')->nullable()->after('license_expiry')->comment('Vehicle insurance expiry date');
            $table->date('emission_test_expiry')->nullable()->after('insurance_expiry')->comment('Vehicle emission test expiry date');

            // Indexes for efficient expiry queries
            $table->index('license_expiry');
            $table->index('insurance_expiry');
            $table->index('emission_test_expiry');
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
            $table->dropIndex(['license_expiry']);
            $table->dropIndex(['insurance_expiry']);
            $table->dropIndex(['emission_test_expiry']);
            
            $table->dropColumn(['license_expiry', 'insurance_expiry', 'emission_test_expiry']);
        });
    }
};
