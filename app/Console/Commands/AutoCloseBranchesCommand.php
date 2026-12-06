<?php

namespace App\Console\Commands;

use App\Models\BranchLog;
use App\Models\BranchShift;
use App\Models\CashBookSession;
use App\Models\Setting;
use App\Models\Tenant;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class AutoCloseBranchesCommand extends Command
{
    protected $signature = 'app:auto-close-branches {--force-time= : Override current HH:MM time for testing}';

    protected $description = 'Automatically close open branch shifts and cash book sessions at the configured company auto-close time.';

    public function handle(): int
    {
        $nowTime = $this->option('force-time') ?: now('Asia/Colombo')->format('H:i');

        // Run in current context (useful in tests or central)
        $this->closeInCurrentConnection($nowTime);

        // Also iterate all tenants when running from central (chunked + fault-isolated per tenant)
        if (!function_exists('tenancy') || !tenancy()->initialized) {
            try {
                Tenant::chunk(50, function ($tenants) use ($nowTime) {
                    foreach ($tenants as $tenant) {
                        try {
                            $tenant->run(fn () => $this->closeInCurrentConnection($nowTime));
                        } catch (\Throwable $e) {
                            \Illuminate\Support\Facades\Log::error('Auto-close failed for tenant', [
                                'tenant_id' => $tenant->id,
                                'error' => $e->getMessage(),
                            ]);
                        }
                    }
                });
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Tenant iteration skipped in AutoCloseBranchesCommand', [
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return self::SUCCESS;
    }

    public function closeInCurrentConnection(string $nowTime): void
    {
        $closeTime = Setting::getValue('branch_auto_close_time');
        if (!$closeTime || $nowTime < $closeTime) {
            return;
        }

        DB::transaction(function () use ($closeTime) {
            $openCashBooks = CashBookSession::where('status', 'open')->lockForUpdate()->get();
            foreach ($openCashBooks as $cb) {
                $closing = $cb->currentCashBalance();
                $cb->update([
                    'closing_cash' => $closing,
                    'deposited_to_bank' => 0,
                    'carried_forward_cash' => max(0, $closing),
                    'status' => 'closed',
                    'closed_at' => now(),
                    'notes' => trim(($cb->notes ? $cb->notes . ' | ' : '') . "Auto-closed at {$closeTime}; cash carried forward."),
                ]);
            }

            $openShifts = BranchShift::where('status', 'open')->lockForUpdate()->get();
            foreach ($openShifts as $shift) {
                $shift->update([
                    'status' => 'closed',
                    'closed_at' => now(),
                    'notes' => trim(($shift->notes ? $shift->notes . ' | ' : '') . "Auto-closed at {$closeTime}"),
                ]);
                BranchLog::record($shift->branch_id, 'shift_auto_closed', "Branch shift #{$shift->id} auto-closed at {$closeTime}. Cash carried forward to next shift.");
            }
        });
    }
}
