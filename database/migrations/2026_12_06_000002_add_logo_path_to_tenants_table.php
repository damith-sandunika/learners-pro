<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (function_exists('tenancy') && tenancy()->initialized) {
            return;
        }

        if (Schema::hasTable('tenants') && !Schema::hasColumn('tenants', 'logo_path')) {
            Schema::table('tenants', function (Blueprint $table) {
                $table->string('logo_path', 191)->nullable()->after('address');
            });
        }
    }

    public function down(): void
    {
        if (function_exists('tenancy') && tenancy()->initialized) {
            return;
        }

        if (Schema::hasTable('tenants') && Schema::hasColumn('tenants', 'logo_path')) {
            Schema::table('tenants', function (Blueprint $table) {
                $table->dropColumn('logo_path');
            });
        }
    }
};
