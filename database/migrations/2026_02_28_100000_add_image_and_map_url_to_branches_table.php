<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('branches', function (Blueprint $table) {
            $table->string('image', 500)->nullable()->after('email')->comment('Branch image path');
            $table->string('map_url', 500)->nullable()->after('image')->comment('Google Maps / directions URL');
        });
    }

    public function down(): void
    {
        Schema::table('branches', function (Blueprint $table) {
            $table->dropColumn(['image', 'map_url']);
        });
    }
};
