<?php

namespace App\Services;

use App\Models\BankAccountTransaction;
use App\Models\Branch;
use App\Models\ChangeLog;
use App\Models\CompanyBankAccount;
use App\Models\Setting;
use Illuminate\Support\Facades\DB;

class PettyCashService
{
    public function getBalance(int $branchId): float
    {
        return (float) Setting::getValue("petty_cash_balance_{$branchId}", 0);
    }

    public function topUp(int $branchId, float $amount, ?string $notes = null, ?int $bankAccountId = null): float
    {
        return DB::transaction(function () use ($branchId, $amount, $notes, $bankAccountId) {
            $branch = Branch::withoutGlobalScopes()->findOrFail($branchId);
            $bankAcc = null;

            if ($bankAccountId) {
                $bankAcc = CompanyBankAccount::where('is_active', true)->lockForUpdate()->findOrFail($bankAccountId);
                if ((float) $bankAcc->current_balance < $amount) {
                    throw new \RuntimeException(
                        "Insufficient balance in {$bankAcc->bank_name} ({$bankAcc->account_number}) to fund LKR " . number_format($amount, 2)
                    );
                }

                $bankAcc->decrement('current_balance', $amount);
                $bankAcc->refresh();

                BankAccountTransaction::create([
                    'company_bank_account_id' => $bankAcc->id,
                    'type' => 'withdrawal',
                    'source' => 'petty_cash_topup',
                    'amount' => $amount,
                    'balance_after' => $bankAcc->current_balance,
                    'reference_number' => 'PC-TOPUP-' . now()->format('YmdHis'),
                    'description' => "Petty Cash Top-up for {$branch->name}" . ($notes ? " ({$notes})" : ''),
                    'transaction_date' => now(),
                    'user_id' => auth()->id(),
                ]);
            }

            $oldBalance = $this->getBalance($branchId);
            $newBalance = round($oldBalance + $amount, 2);
            Setting::setValue("petty_cash_balance_{$branchId}", (string) $newBalance);

            ChangeLog::record(
                $branchId,
                'petty_cash',
                $branchId,
                $notes ?: 'Petty Cash Top-Up',
                'top_up',
                $notes ?: 'Owner topped up petty cash',
                ['balance' => $oldBalance],
                [
                    'balance' => $newBalance,
                    'amount' => $amount,
                    'bank_account_id' => $bankAcc?->id,
                    'bank_name' => $bankAcc ? "{$bankAcc->bank_name} ({$bankAcc->account_number})" : null,
                ]
            );

            return $newBalance;
        });
    }

    public function deduct(int $branchId, float $amount, string $referenceNo, ?string $description = null): float
    {
        return DB::transaction(function () use ($branchId, $amount, $referenceNo, $description) {
            $key = "petty_cash_balance_{$branchId}";
            $row = Setting::withoutGlobalScopes()->where('key', $key)->lockForUpdate()->first();
            $oldBalance = (float) ($row?->value ?? 0);

            if ($amount > $oldBalance) {
                throw new \RuntimeException(
                    'Insufficient Petty Cash balance. Available: LKR ' . number_format($oldBalance, 2)
                );
            }

            $newBalance = round($oldBalance - $amount, 2);
            Setting::setValue($key, (string) $newBalance);

            ChangeLog::record(
                $branchId,
                'petty_cash',
                $branchId,
                $referenceNo,
                'expense',
                $description ?: 'Expense paid from Petty Cash',
                ['balance' => $oldBalance],
                ['balance' => $newBalance, 'amount' => $amount]
            );

            return $newBalance;
        });
    }
}
