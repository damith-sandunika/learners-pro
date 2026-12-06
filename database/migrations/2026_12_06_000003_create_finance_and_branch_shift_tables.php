<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('company_bank_accounts')) {
            Schema::create('company_bank_accounts', function (Blueprint $table) {
                $table->id();
                $table->string('bank_name', 191);
                $table->string('account_name', 191);
                $table->string('account_number', 191)->index();
                $table->string('branch_name', 191)->nullable();
                $table->string('swift_code', 50)->nullable();
                $table->decimal('opening_balance', 15, 2)->default(0.00);
                $table->decimal('current_balance', 15, 2)->default(0.00);
                $table->boolean('is_default')->default(false)->index();
                $table->boolean('is_active')->default(true)->index();
                $table->text('notes')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
                $table->softDeletes();
            });
        }

        if (!Schema::hasTable('bank_account_transactions')) {
            Schema::create('bank_account_transactions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_bank_account_id')->constrained('company_bank_accounts')->cascadeOnDelete();
                $table->enum('type', ['deposit', 'withdrawal'])->index();
                $table->string('source', 50)->index();
                $table->decimal('amount', 15, 2);
                $table->decimal('balance_after', 15, 2);
                $table->string('reference_number', 191)->nullable()->index();
                $table->text('description')->nullable();
                $table->dateTime('transaction_date')->index();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
                $table->index(['company_bank_account_id', 'transaction_date'], 'cba_tx_date_idx');
            });
        }

        if (!Schema::hasTable('cash_book_sessions')) {
            Schema::create('cash_book_sessions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->decimal('opening_cash', 12, 2)->default(0.00);
                $table->decimal('closing_cash', 12, 2)->nullable();
                $table->decimal('deposited_to_bank', 12, 2)->default(0.00);
                $table->decimal('carried_forward_cash', 12, 2)->default(0.00);
                $table->decimal('total_cash_in', 12, 2)->default(0.00);
                $table->decimal('total_cash_out', 12, 2)->default(0.00);
                $table->timestamp('opened_at')->useCurrent();
                $table->timestamp('closed_at')->nullable();
                $table->enum('status', ['open', 'closed'])->default('open');
                $table->foreignId('closed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->text('notes')->nullable();
                $table->timestamps();
                $table->index(['branch_id', 'status']);
                $table->index(['user_id', 'status']);
            });
        }

        if (!Schema::hasTable('cash_book_entries')) {
            Schema::create('cash_book_entries', function (Blueprint $table) {
                $table->id();
                $table->foreignId('cash_book_session_id')->constrained('cash_book_sessions')->cascadeOnDelete();
                $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->string('type', 30);
                $table->enum('direction', ['in', 'out']);
                $table->decimal('amount', 12, 2);
                $table->decimal('running_balance', 12, 2)->default(0.00);
                $table->string('reference_no', 191)->nullable();
                $table->string('description', 255)->nullable();
                $table->timestamps();
                $table->index(['cash_book_session_id', 'direction']);
                $table->index(['branch_id', 'created_at']);
            });
        }

        if (!Schema::hasTable('branch_shifts')) {
            Schema::create('branch_shifts', function (Blueprint $table) {
                $table->id();
                $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
                $table->foreignId('opened_by')->constrained('users')->cascadeOnDelete();
                $table->foreignId('closed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->date('shift_date');
                $table->decimal('opening_cash', 12, 2)->default(0.00);
                $table->decimal('closing_cash', 12, 2)->nullable();
                $table->enum('status', ['open', 'closed'])->default('open');
                $table->timestamp('opened_at')->useCurrent();
                $table->timestamp('closed_at')->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();
                $table->index(['branch_id', 'shift_date', 'status']);
            });
        }

        if (!Schema::hasTable('branch_reopen_requests')) {
            Schema::create('branch_reopen_requests', function (Blueprint $table) {
                $table->id();
                $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
                $table->foreignId('requested_by')->constrained('users')->cascadeOnDelete();
                $table->text('reason')->nullable();
                $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
                $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('reviewed_at')->nullable();
                $table->text('admin_notes')->nullable();
                $table->date('request_date');
                $table->timestamps();
                $table->index(['branch_id', 'request_date', 'status']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('branch_reopen_requests');
        Schema::dropIfExists('branch_shifts');
        Schema::dropIfExists('cash_book_entries');
        Schema::dropIfExists('cash_book_sessions');
        Schema::dropIfExists('bank_account_transactions');
        Schema::dropIfExists('company_bank_accounts');
    }
};
