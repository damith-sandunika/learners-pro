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
     * Creates the students table to store learner/student information.
     * Each student is linked to a specific branch for data isolation.
     */
    /**
     * Run the migrations.
     * 
     * Creates the students table to store learner/student information.
     * Each student is linked to a specific branch for data isolation.
     */
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')
                ->constrained('branches')
                ->onDelete('restrict')
                ->comment('Foreign key to branches table for data isolation');

            // Student Information
            $table->string('full_name', 191)->comment('Student full name');
            $table->string('nic', 50)->nullable()->unique()->comment('National Identity Card number');
            $table->string('phone', 20)->nullable()->comment('Student phone number');
            $table->text('address')->nullable()->comment('Student address');
            $table->date('date_of_birth')->nullable()->comment('Student date of birth');
            $table->string('license_category', 10)->nullable()->comment('License category (B, B1, A, etc.)');
            $table->decimal('package_price', 10, 2)->default(0)->comment('Total package price');
            $table->decimal('paid_amount', 10, 2)->default(0)->comment('Total amount paid');
            $table->decimal('balance', 10, 2)->default(0)->comment('Outstanding balance');
            $table->date('admission_date')->nullable()->comment('Date of admission');
            $table->string('status', 50)->default('active')->comment('Student status (active, inactive, completed, etc.)');
            
            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance and data isolation queries
            $table->index('branch_id');
            $table->index('status');
            $table->index('nic');
            $table->index(['branch_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
