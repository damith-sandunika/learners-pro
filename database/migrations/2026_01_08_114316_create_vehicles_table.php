<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the vehicles table to store fleet information.
     * Each vehicle is linked to a specific branch for data isolation.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')
                ->constrained('branches')
                ->onDelete('restrict')
                ->comment('Foreign key to branches table for data isolation');

            $table->string('vehicle_number', 50)->unique()->comment('Vehicle registration number');
            $table->string('model', 100)->comment('Vehicle model name');
            $table->string('type', 20)->comment('Vehicle type: Manual or Auto');
            $table->date('last_service_date')->nullable()->comment('Last service/maintenance date');
            $table->boolean('is_active')->default(true)->comment('Whether vehicle is active and available');
            $table->text('notes')->nullable()->comment('Additional notes about the vehicle');

            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance and data isolation queries
            $table->index('branch_id');
            $table->index('type');
            $table->index('is_active');
            $table->index(['branch_id', 'is_active']);
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
