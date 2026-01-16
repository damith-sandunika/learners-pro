<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->enum('session_type', ['Theory', 'Practical'])->default('Practical')->after('status')->comment('Type of session: Theory or Practical');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->dropColumn('session_type');
        });
    }
};
