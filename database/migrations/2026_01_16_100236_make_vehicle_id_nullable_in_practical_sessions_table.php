<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Makes vehicle_id nullable to support Theory sessions that don't require a vehicle.
     */
    public function up(): void
    {
        Schema::table('practical_sessions', function (Blueprint $table) {
            // Drop the existing foreign key constraint
            $table->dropForeign(['vehicle_id']);
        });
        
        // Modify the column to be nullable (must be in separate statement)
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->unsignedBigInteger('vehicle_id')->nullable()->change();
        });
        
        // Re-add the foreign key constraint
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->foreign('vehicle_id')
                ->references('id')
                ->on('vehicles')
                ->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('practical_sessions', function (Blueprint $table) {
            // Drop the nullable foreign key
            $table->dropForeign(['vehicle_id']);
        });
        
        // Make it NOT NULL again (this will fail if there are NULL values)
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->unsignedBigInteger('vehicle_id')->nullable(false)->change();
        });
        
        // Re-add the foreign key constraint
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->foreign('vehicle_id')
                ->references('id')
                ->on('vehicles')
                ->onDelete('restrict');
        });
    }
};
