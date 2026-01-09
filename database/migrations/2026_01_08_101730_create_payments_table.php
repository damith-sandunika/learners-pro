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
     * Creates the payments table to track all student payments.
     * Each payment is linked to a student and branch for data isolation.
     */
    /**
     * Run the migrations.
     * 
     * Creates the payments table to track all student payments.
     * Each payment is linked to a student and branch for data isolation.
     */
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('restrict')
                ->comment('Foreign key to students table');

            $table->foreignId('branch_id')
                ->constrained('branches')
                ->onDelete('restrict')
                ->comment('Foreign key to branches table for data isolation');

            // Payment Information
            $table->decimal('amount', 10, 2)->comment('Payment amount');
            $table->date('payment_date')->comment('Date of payment');
            $table->text('remarks')->nullable()->comment('Payment remarks/notes');

            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance and data isolation queries
            $table->index('student_id');
            $table->index('branch_id');
            $table->index('payment_date');
            $table->index(['branch_id', 'payment_date']);
            $table->index(['student_id', 'payment_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
