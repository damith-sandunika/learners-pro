<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $addIndex = function (string $table, array $columns, string $name): void {
            if (!Schema::hasTable($table)) {
                return;
            }
            try {
                Schema::table($table, function (Blueprint $t) use ($columns, $name) {
                    $t->index($columns, $name);
                });
            } catch (\Throwable) {
                // Index already exists
            }
        };

        $addIndex('payments', ['branch_id', 'payment_date'], 'idx_payments_branch_date');
        $addIndex('expenses', ['branch_id', 'expense_date'], 'idx_expenses_branch_date');
        $addIndex('practical_sessions', ['branch_id', 'session_date', 'session_type'], 'idx_sessions_branch_date_type');
        $addIndex('change_logs', ['branch_id', 'module', 'created_at'], 'idx_changelogs_branch_module_created');
        $addIndex('branch_logs', ['branch_id', 'created_at'], 'idx_branchlogs_branch_created');
    }

    public function down(): void
    {
        $dropIndex = function (string $table, string $name): void {
            if (!Schema::hasTable($table)) {
                return;
            }
            try {
                Schema::table($table, fn (Blueprint $t) => $t->dropIndex($name));
            } catch (\Throwable) {
                // Ignore if missing
            }
        };

        $dropIndex('payments', 'idx_payments_branch_date');
        $dropIndex('expenses', 'idx_expenses_branch_date');
        $dropIndex('practical_sessions', 'idx_sessions_branch_date_type');
        $dropIndex('change_logs', 'idx_changelogs_branch_module_created');
        $dropIndex('branch_logs', 'idx_branchlogs_branch_created');
    }
};
