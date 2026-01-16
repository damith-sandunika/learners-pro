<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates exam_tasks table for managing written/exam lessons.
     */
    public function up(): void
    {
        Schema::create('exam_tasks', function (Blueprint $table) {
            $table->id();
            $table->string('task_name', 255)->comment('Name of the exam task/lesson (e.g., Road Signs, Traffic Rules)');
            $table->text('description')->nullable()->comment('Optional description of the task');
            $table->integer('order')->default(0)->comment('Display order');
            $table->boolean('is_active')->default(true)->comment('Whether this task is active');
            $table->timestamps();
            
            $table->index('order');
            $table->index('is_active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exam_tasks');
    }
};
