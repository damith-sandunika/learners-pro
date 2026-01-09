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
     * Creates the branches table to store multi-branch driving school information.
     * Each branch operates independently with its own data isolation.
     */
    /**
     * Run the migrations.
     * 
     * Creates the branches table to store multi-branch driving school information.
     * Each branch operates independently with its own data isolation.
     */
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $table) {
            $table->id();
            $table->string('name', 191)->comment('Branch name');
            $table->text('address')->nullable()->comment('Branch address');
            $table->string('phone', 20)->nullable()->comment('Branch phone number');
            $table->string('email', 255)->nullable()->comment('Branch email address');
            $table->timestamps();
            $table->softDeletes();

            // Note: Index on 'name' removed to avoid MySQL key length issues
            // If indexing is needed, consider using a prefix index or shorter column
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('branches');
    }
};
