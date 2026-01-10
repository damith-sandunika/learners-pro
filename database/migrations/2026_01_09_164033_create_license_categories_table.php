<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates license_categories table for custom license category management.
     */
    public function up(): void
    {
        Schema::create('license_categories', function (Blueprint $table) {
            $table->id();
            $table->string('letter', 10)->unique()->comment('Category letter (e.g., A, B, B1)');
            $table->string('name', 191)->comment('Category name (e.g., Motorcycle, Light Vehicle)');
            $table->text('description')->nullable()->comment('Category description');
            $table->text('vehicle_list')->nullable()->comment('Comma-separated list of vehicles');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('license_categories');
    }
};
