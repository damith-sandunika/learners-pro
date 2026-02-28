<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('profile_photo_path', 500)->nullable()->after('remember_token')->comment('Profile/avatar image path');
            $table->string('experience', 100)->nullable()->after('profile_photo_path')->comment('e.g. 10+ years');
            $table->text('bio')->nullable()->after('experience')->comment('Short description for team display');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['profile_photo_path', 'experience', 'bio']);
        });
    }
};
