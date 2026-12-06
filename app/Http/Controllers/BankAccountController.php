<?php

namespace App\Http\Controllers;

use App\Models\BankAccountTransaction;
use App\Models\CompanyBankAccount;
use App\Models\Setting;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BankAccountController extends Controller
{
    public function index(): Response
    {
        $accounts = CompanyBankAccount::orderByDesc('is_default')->orderBy('bank_name')->paginate(15);
        $transactions = BankAccountTransaction::with(['bankAccount:id,bank_name,account_number', 'user:id,name'])
            ->orderByDesc('transaction_date')
            ->paginate(15, ['*'], 'tx_page');

        return Inertia::render('Finance/BankAccounts/Index', [
            'accounts' => $accounts,
            'transactions' => $transactions,
            'totalBalance' => (float) CompanyBankAccount::where('is_active', true)->sum('current_balance'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Finance/BankAccounts/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'bank_name' => ['required', 'string', 'max:191'],
            'account_name' => ['required', 'string', 'max:191'],
            'account_number' => ['required', 'string', 'max:191'],
            'branch_name' => ['nullable', 'string', 'max:191'],
            'swift_code' => ['nullable', 'string', 'max:50'],
            'opening_balance' => ['required', 'numeric', 'min:0'],
            'is_default' => ['boolean'],
        ]);

        DB::transaction(function () use ($validated) {
            if (!empty($validated['is_default'])) {
                CompanyBankAccount::query()->update(['is_default' => false]);
            }
            $account = CompanyBankAccount::create([
                ...$validated,
                'current_balance' => $validated['opening_balance'],
                'is_active' => true,
                'created_by' => auth()->id(),
            ]);

            if ((float) $validated['opening_balance'] > 0) {
                BankAccountTransaction::create([
                    'company_bank_account_id' => $account->id,
                    'type' => 'deposit',
                    'source' => 'opening',
                    'amount' => $validated['opening_balance'],
                    'balance_after' => $validated['opening_balance'],
                    'description' => 'Opening bank balance',
                    'transaction_date' => now(),
                    'user_id' => auth()->id(),
                ]);
            }
        });

        return redirect()->route('bank-accounts.index')->with('success', 'Bank account created successfully.');
    }

    public function edit(CompanyBankAccount $bankAccount): Response
    {
        return Inertia::render('Finance/BankAccounts/Edit', [
            'bankAccount' => $bankAccount,
        ]);
    }

    public function transact(Request $request, CompanyBankAccount $bankAccount): RedirectResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:deposit,withdrawal'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'reference_number' => ['nullable', 'string', 'max:191'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        if ($validated['type'] === 'withdrawal' && (float) $bankAccount->current_balance < (float) $validated['amount']) {
            return back()->with('error', "Insufficient balance in {$bankAccount->bank_name}.");
        }

        DB::transaction(function () use ($bankAccount, $validated) {
            $locked = CompanyBankAccount::lockForUpdate()->findOrFail($bankAccount->id);
            $amount = (float) $validated['amount'];
            $newBalance = $validated['type'] === 'deposit'
                ? (float) $locked->current_balance + $amount
                : (float) $locked->current_balance - $amount;

            $locked->update(['current_balance' => $newBalance]);

            BankAccountTransaction::create([
                'company_bank_account_id' => $locked->id,
                'type' => $validated['type'],
                'source' => 'manual',
                'amount' => $amount,
                'balance_after' => $newBalance,
                'reference_number' => $validated['reference_number'] ?? null,
                'description' => $validated['description'] ?? ucfirst($validated['type']),
                'transaction_date' => now(),
                'user_id' => auth()->id(),
            ]);
        });

        return back()->with('success', 'Bank transaction recorded.');
    }

    public function show(Request $request, CompanyBankAccount $bankAccount): Response
    {
        [$startDate, $endDate, $periodLabel] = $this->resolveDates($request);
        $query = $bankAccount->transactions()->with('user:id,name');
        if ($startDate && $endDate) {
            $query->whereBetween('transaction_date', [$startDate->copy()->startOfDay(), $endDate->copy()->endOfDay()]);
        }
        $type = $request->input('type');
        if ($type && in_array($type, ['deposit', 'withdrawal'], true)) {
            $query->where('type', $type);
        }

        $totalDeposits = (float) (clone $query)->where('type', 'deposit')->sum('amount');
        $totalWithdrawals = (float) (clone $query)->where('type', 'withdrawal')->sum('amount');
        $transactions = $query->orderByDesc('transaction_date')->orderByDesc('id')->paginate(25)->withQueryString();

        return Inertia::render('Finance/BankAccounts/Show', [
            'bankAccount' => $bankAccount,
            'transactions' => $transactions,
            'totalDeposits' => $totalDeposits,
            'totalWithdrawals' => $totalWithdrawals,
            'periodLabel' => $periodLabel,
            'filters' => [
                'period' => $request->input('period', 'this_month'),
                'type' => $type ?? '',
                'start_date' => $startDate?->toDateString() ?? '',
                'end_date' => $endDate?->toDateString() ?? '',
            ],
        ]);
    }

    public function update(Request $request, CompanyBankAccount $bankAccount): RedirectResponse
    {
        $validated = $request->validate([
            'bank_name' => ['required', 'string', 'max:191'],
            'account_name' => ['required', 'string', 'max:191'],
            'account_number' => ['required', 'string', 'max:191'],
            'branch_name' => ['nullable', 'string', 'max:191'],
            'swift_code' => ['nullable', 'string', 'max:50'],
        ]);
        $bankAccount->update($validated);
        return redirect()->route('bank-accounts.index')->with('success', "{$bankAccount->bank_name} updated successfully.");
    }

    public function toggleStatus(CompanyBankAccount $bankAccount): RedirectResponse
    {
        if ($bankAccount->is_active && $bankAccount->is_default) {
            return back()->with('error', 'Cannot disable the primary default account.');
        }
        $bankAccount->update(['is_active' => !$bankAccount->is_active]);
        return back()->with('success', "{$bankAccount->bank_name} status updated.");
    }

    public function exportPdf(Request $request, CompanyBankAccount $bankAccount): Response
    {
        [$startDate, $endDate, $periodLabel] = $this->resolveDates($request);
        $query = $bankAccount->transactions()->with('user:id,name');
        if ($startDate && $endDate) {
            $query->whereBetween('transaction_date', [$startDate->copy()->startOfDay(), $endDate->copy()->endOfDay()]);
        }
        if (($type = $request->input('type')) && in_array($type, ['deposit', 'withdrawal'], true)) {
            $query->where('type', $type);
        }
        $transactions = $query->orderBy('transaction_date')->orderBy('id')->limit(2000)->get();

        return Inertia::render('Finance/BankAccounts/StatementPdf', [
            'bankAccount' => $bankAccount,
            'transactions' => $transactions,
            'periodLabel' => $periodLabel,
            'totalDeposits' => (float) $transactions->where('type', 'deposit')->sum('amount'),
            'totalWithdrawals' => (float) $transactions->where('type', 'withdrawal')->sum('amount'),
            'companyName' => Setting::getValue('company_name', config('app.name', 'Learners Pro')),
        ]);
    }

    protected function resolveDates(Request $request): array
    {
        $period = $request->input('period', 'this_month');
        $now = Carbon::now();
        return match ($period) {
            'today' => [$now->copy(), $now->copy(), 'Today (' . $now->format('d M Y') . ')'],
            'yesterday' => [$now->copy()->subDay(), $now->copy()->subDay(), 'Yesterday (' . $now->copy()->subDay()->format('d M Y') . ')'],
            'all' => [null, null, 'All Time Ledger'],
            'custom' => [
                $request->filled('start_date') ? Carbon::parse($request->start_date) : $now->copy()->startOfMonth(),
                $request->filled('end_date') ? Carbon::parse($request->end_date) : $now->copy()->endOfDay(),
                'Custom Range',
            ],
            default => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth(), 'This Month (' . $now->format('F Y') . ')'],
        };
    }

    public function setDefault(CompanyBankAccount $bankAccount): RedirectResponse
    {
        DB::transaction(function () use ($bankAccount) {
            CompanyBankAccount::query()->update(['is_default' => false]);
            $bankAccount->update(['is_default' => true]);
        });

        return back()->with('success', 'Default bank account updated.');
    }

    public function destroy(CompanyBankAccount $bankAccount): RedirectResponse
    {
        $bankAccount->delete();
        return back()->with('success', 'Bank account removed.');
    }
}
