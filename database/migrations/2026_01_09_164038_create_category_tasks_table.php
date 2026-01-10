<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates category_tasks table for practical tasks specific to each license category.
     */
    public function up(): void
    {
        Schema::create('category_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')
                ->constrained('license_categories')
                ->onDelete('cascade');
            $table->string('task_name', 191)->comment('Task name (e.g., Hill Start, 3-point turn)');
            $table->text('description')->nullable()->comment('Task description');
            $table->integer('order')->default(0)->comment('Display order');
            $table->timestamps();
            
            $table->index(['category_id', 'order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('category_tasks');
    }
};
