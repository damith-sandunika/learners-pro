<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds raw_password field for admin viewing of generated passwords.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('raw_password', 20)->nullable()->after('password')->comment('Raw password for admin viewing (encrypted)');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn('raw_password');
        });
    }
};
