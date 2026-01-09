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
     * Adds additional fields to students table for license category,
     * package pricing, and financial tracking.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->date('date_of_birth')->nullable()->after('address')->comment('Student date of birth');
            $table->string('license_category', 10)->nullable()->after('date_of_birth')->comment('License category (B, B1, A, etc.)');
            $table->decimal('package_price', 10, 2)->default(0)->after('license_category')->comment('Total package price');
            $table->decimal('paid_amount', 10, 2)->default(0)->after('package_price')->comment('Total amount paid');
            $table->decimal('balance', 10, 2)->default(0)->after('paid_amount')->comment('Outstanding balance');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['date_of_birth', 'license_category', 'package_price', 'paid_amount', 'balance']);
        });
    }
};
