<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('cash_book_sessions')) {
            Schema::table('cash_book_sessions', function (Blueprint $table) {
                if (!Schema::hasColumn('cash_book_sessions', 'previous_day_balance')) {
                    $table->decimal('previous_day_balance', 12, 2)->default(0.00)->after('user_id');
                }
                if (!Schema::hasColumn('cash_book_sessions', 'additional_opening_cash')) {
                    $table->decimal('additional_opening_cash', 12, 2)->default(0.00)->after('previous_day_balance');
                }
                if (!Schema::hasColumn('cash_book_sessions', 'total_card_collected')) {
                    $table->decimal('total_card_collected', 12, 2)->default(0.00)->after('total_cash_out');
                }
                if (!Schema::hasColumn('cash_book_sessions', 'total_bank_collected')) {
                    $table->decimal('total_bank_collected', 12, 2)->default(0.00)->after('total_card_collected');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('cash_book_sessions')) {
            Schema::table('cash_book_sessions', function (Blueprint $table) {
                foreach (['previous_day_balance', 'additional_opening_cash', 'total_card_collected', 'total_bank_collected'] as $col) {
                    if (Schema::hasColumn('cash_book_sessions', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};
