<?php

declare(strict_types=1);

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

        if (!Schema::hasTable('tenants')) {
            Schema::create('tenants', function (Blueprint $table) {
                $table->string('id', 191)->primary();
                $table->string('company')->nullable();
                $table->string('email')->nullable();
                $table->string('phone')->nullable();
                $table->string('address')->nullable();
                $table->string('subdomain')->nullable()->unique();
                $table->string('custom_domain')->nullable()->unique();
                $table->string('status')->default('active');
                $table->boolean('notification_enabled')->default(true);
                $table->boolean('sms_enabled')->default(false);
                $table->integer('sms_balance')->default(0);
                $table->timestamps();
                $table->json('data')->nullable();
            });
        }

        if (!Schema::hasTable('domains')) {
            Schema::create('domains', function (Blueprint $table) {
                $table->increments('id');
                $table->string('domain', 191)->unique();
                $table->string('tenant_id', 191);
                $table->timestamps();

                $table->foreign('tenant_id')
                    ->references('id')
                    ->on('tenants')
                    ->onUpdate('cascade')
                    ->onDelete('cascade');
            });
        }
    }

    public function down(): void
    {
        if (function_exists('tenancy') && tenancy()->initialized) {
            return;
        }
        Schema::dropIfExists('domains');
        Schema::dropIfExists('tenants');
    }
};
