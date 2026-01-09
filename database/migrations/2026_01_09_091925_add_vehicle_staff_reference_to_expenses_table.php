<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds vehicle_id, staff_id (user_id), and reference_period to expenses table
     * for detailed expense tracking.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::table('expenses', function (Blueprint $table) {
            $table->foreignId('vehicle_id')
                ->nullable()
                ->after('branch_id')
                ->constrained('vehicles')
                ->onDelete('set null')
                ->comment('Foreign key to vehicles table for Fuel/Service expenses');

            $table->foreignId('staff_id')
                ->nullable()
                ->after('vehicle_id')
                ->constrained('users')
                ->onDelete('set null')
                ->comment('Foreign key to users table for Salary expenses');

            $table->string('reference_period', 20)
                ->nullable()
                ->after('expense_date')
                ->comment('Reference period for Rent/Bills (e.g., "2026-01", "2026-Q1")');

            // Add indexes for performance
            $table->index('vehicle_id');
            $table->index('staff_id');
            $table->index('reference_period');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::table('expenses', function (Blueprint $table) {
            $table->dropForeign(['vehicle_id']);
            $table->dropForeign(['staff_id']);
            $table->dropIndex(['vehicle_id']);
            $table->dropIndex(['staff_id']);
            $table->dropIndex(['reference_period']);
            $table->dropColumn(['vehicle_id', 'staff_id', 'reference_period']);
        });
    }
};
