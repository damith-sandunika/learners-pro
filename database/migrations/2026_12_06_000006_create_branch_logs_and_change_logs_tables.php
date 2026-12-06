<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('branch_logs')) {
            Schema::create('branch_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('action', 60);
                $table->text('description');
                $table->json('meta')->nullable();
                $table->timestamps();
                $table->index(['branch_id', 'created_at']);
            });
        }

        if (!Schema::hasTable('change_logs')) {
            Schema::create('change_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('module', 60);
                $table->unsignedBigInteger('record_id')->nullable();
                $table->string('reference_no', 120)->nullable();
                $table->string('action', 60);
                $table->text('reason')->nullable();
                $table->json('old_values')->nullable();
                $table->json('new_values')->nullable();
                $table->string('status', 40)->default('recorded');
                $table->timestamps();
                $table->index(['branch_id', 'module', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('change_logs');
        Schema::dropIfExists('branch_logs');
    }
};
