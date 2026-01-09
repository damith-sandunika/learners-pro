<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the expenses table to store expense records.
     * Each expense is linked to a specific branch for data isolation.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')
                ->constrained('branches')
                ->onDelete('restrict')
                ->comment('Foreign key to branches table for data isolation');

            $table->string('category', 50)->comment('Expense category: Fuel, Service, Salary, Utilities, Rent, Other');
            $table->decimal('amount', 15, 2)->comment('Expense amount');
            $table->text('description')->nullable()->comment('Optional expense description');
            $table->date('expense_date')->comment('Date of the expense');

            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance and data isolation queries
            $table->index('branch_id');
            $table->index('category');
            $table->index('expense_date');
            $table->index(['branch_id', 'expense_date']);
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};
