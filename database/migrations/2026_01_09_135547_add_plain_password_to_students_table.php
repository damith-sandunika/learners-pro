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
        Schema::table('students', function (Blueprint $table) {
            if (!Schema::hasColumn('students', 'raw_password')) {
                $table->string('plain_password', 255)->nullable()->comment('Plain text password for admin reference');
            } else {
                $table->string('plain_password', 255)->nullable()->after('raw_password')->comment('Plain text password for admin reference');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn('plain_password');
        });
    }
};
