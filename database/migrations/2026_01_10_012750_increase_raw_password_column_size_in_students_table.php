<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Increases the raw_password column size from VARCHAR(20) to TEXT
     * to accommodate Laravel's encrypted password strings.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->text('raw_password')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('raw_password', 20)->nullable()->change();
        });
    }
};
