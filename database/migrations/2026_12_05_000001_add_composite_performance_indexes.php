<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Add composite indexes for multi-tenant 100+ branch scale queries.
     */
    public function up(): void
    {
        $this->addIndexIfMissing('students', ['branch_id', 'created_at'], 'idx_students_branch_created');
        $this->addIndexIfMissing('students', ['branch_id', 'is_archived'], 'idx_students_branch_archived');
        $this->addIndexIfMissing('expenses', ['branch_id', 'category'], 'idx_expenses_branch_category');
        $this->addIndexIfMissing('practical_sessions', ['branch_id', 'session_date', 'status'], 'idx_sessions_branch_date_status');
        $this->addIndexIfMissing('payments', ['branch_id', 'created_at'], 'idx_payments_branch_created');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $this->dropIndexIfExists('students', 'idx_students_branch_created');
        $this->dropIndexIfExists('students', 'idx_students_branch_archived');
        $this->dropIndexIfExists('expenses', 'idx_expenses_branch_category');
        $this->dropIndexIfExists('practical_sessions', 'idx_sessions_branch_date_status');
        $this->dropIndexIfExists('payments', 'idx_payments_branch_created');
    }

    private function addIndexIfMissing(string $table, array $columns, string $indexName): void
    {
        if (!Schema::hasTable($table)) {
            return;
        }

        foreach ($columns as $column) {
            if (!Schema::hasColumn($table, $column)) {
                return;
            }
        }

        try {
            Schema::table($table, function (Blueprint $tableBlueprint) use ($columns, $indexName) {
                $tableBlueprint->index($columns, $indexName);
            });
        } catch (\Throwable) {
            // Index already exists
        }
    }

    private function dropIndexIfExists(string $table, string $indexName): void
    {
        if (!Schema::hasTable($table)) {
            return;
        }

        try {
            Schema::table($table, function (Blueprint $tableBlueprint) use ($indexName) {
                $tableBlueprint->dropIndex($indexName);
            });
        } catch (\Throwable) {
            // Index does not exist
        }
    }
};
