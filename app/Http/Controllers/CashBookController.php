<?php

namespace App\Http\Controllers;

use App\Models\BankAccountTransaction;
use App\Models\Branch;
use App\Models\CashBookEntry;
use App\Models\CashBookSession;
use App\Models\ChangeLog;
use App\Models\CompanyBankAccount;
use App\Models\User;
use App\Services\PettyCashService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class CashBookController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();
        $openSession = CashBookSession::with(['branch:id,name', 'user:id,name'])
            ->where('status', 'open')
            ->when($user && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->latest('opened_at')
            ->first();

        $lastClosed = CashBookSession::where('status', 'closed')
            ->when($user && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->latest('closed_at')
            ->first();

        $sessions = CashBookSession::with(['branch:id,name', 'user:id,name', 'closedBy:id,name'])
            ->withCount('entries')
            ->when($user && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->latest('opened_at')
            ->paginate(15);

        return Inertia::render('Finance/CashBooks/Index', [
            'openSession' => $openSession,
            'currentCashInDrawer' => $openSession?->currentCashBalance() ?? 0,
            'prevClosingBalance' => (float) ($lastClosed?->carried_forward_cash ?? 0),
            'sessions' => $sessions,
            'branches' => ($user && $user->isOwner()) ? Branch::orderBy('name')->get(['id', 'name']) : null,
            'bankAccounts' => CompanyBankAccount::where('is_active', true)->orderByDesc('is_default')->get(['id', 'bank_name', 'account_number']),
        ]);
    }

    public function show(CashBookSession $session, PettyCashService $pettyCashService): Response
    {
        $session->load(['branch:id,name', 'user:id,name', 'closedBy:id,name']);
        $entries = CashBookEntry::with('user:id,name')
            ->where('cash_book_session_id', $session->id)
            ->latest()
            ->paginate(15);

        $pettyCashBalance = $pettyCashService->getBalance((int) $session->branch_id);
        $pettyCashLogs = ChangeLog::withoutGlobalScopes()
            ->with('user:id,name')
            ->where('module', 'petty_cash')
            ->where('branch_id', $session->branch_id)
            ->latest()
            ->take(10)
            ->get();

        return Inertia::render('Finance/CashBooks/Show', [
            'session' => $session,
            'entries' => $entries,
            'currentCashInDrawer' => $session->currentCashBalance(),
            'pettyCashBalance' => $pettyCashBalance,
            'pettyCashLogs' => $pettyCashLogs,
            'bankAccounts' => CompanyBankAccount::where('is_active', true)->orderByDesc('is_default')->get(['id', 'bank_name', 'account_number']),
        ]);
    }

    public function open(Request $request): RedirectResponse
    {
        $user = auth()->user();
        $validated = $request->validate([
            'branch_id' => [$user?->isOwner() ? 'required' : 'nullable', 'exists:branches,id'],
            'additional_opening_cash' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $branchId = $user?->isOwner() ? (int) $validated['branch_id'] : (int) $user->branch_id;

        DB::transaction(function () use ($branchId, $user, $validated) {
            if (CashBookSession::where('branch_id', $branchId)->where('status', 'open')->lockForUpdate()->exists()) {
                abort(422, 'An open cash book already exists for this branch.');
            }

            $prev = (float) (CashBookSession::where('branch_id', $branchId)->where('status', 'closed')->latest('closed_at')->value('carried_forward_cash') ?? 0);
            $additional = (float) ($validated['additional_opening_cash'] ?? 0);
            $opening = $prev + $additional;

            $session = CashBookSession::create([
                'branch_id' => $branchId,
                'user_id' => $user->id,
                'previous_day_balance' => $prev,
                'additional_opening_cash' => $additional,
                'opening_cash' => $opening,
                'status' => 'open',
                'opened_at' => now(),
                'notes' => $validated['notes'] ?? null,
            ]);

            if ($opening > 0) {
                CashBookEntry::create([
                    'cash_book_session_id' => $session->id,
                    'branch_id' => $branchId,
                    'user_id' => $user->id,
                    'type' => 'opening',
                    'direction' => 'in',
                    'amount' => $opening,
                    'running_balance' => $opening,
                    'description' => "Opening cash (Carry Forward: {$prev}, Float: {$additional})",
                ]);
            }
        });

        return back()->with('success', 'Cash Book opened successfully.');
    }

    public function addEntry(Request $request, CashBookSession $session): RedirectResponse
    {
        $validated = $request->validate([
            'direction' => ['required', 'in:in,out'],
            'payment_method' => ['nullable', 'in:cash,card,bank'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'reference_no' => ['nullable', 'string', 'max:191'],
            'description' => ['required', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($session, $validated) {
            $locked = CashBookSession::lockForUpdate()->findOrFail($session->id);
            $amount = (float) $validated['amount'];
            $method = $validated['payment_method'] ?? 'cash';

            if ($validated['direction'] === 'in') {
                if ($method === 'card') {
                    $locked->total_card_collected = (float) $locked->total_card_collected + $amount;
                } elseif ($method === 'bank') {
                    $locked->total_bank_collected = (float) $locked->total_bank_collected + $amount;
                } else {
                    $locked->total_cash_in = (float) $locked->total_cash_in + $amount;
                }
            } else {
                $locked->total_cash_out = (float) $locked->total_cash_out + $amount;
            }
            $locked->save();

            CashBookEntry::create([
                'cash_book_session_id' => $locked->id,
                'branch_id' => $locked->branch_id,
                'user_id' => auth()->id(),
                'type' => $validated['direction'] === 'in' ? ($method === 'cash' ? 'cash_in' : $method) : 'cash_out',
                'direction' => $validated['direction'],
                'amount' => $amount,
                'running_balance' => $locked->currentCashBalance(),
                'reference_no' => $validated['reference_no'] ?? null,
                'description' => $validated['description'],
            ]);
        });

        return back()->with('success', 'Cash Book entry recorded.');
    }

    public function close(Request $request, CashBookSession $session): RedirectResponse
    {
        $validated = $request->validate([
            'closing_cash' => ['required', 'numeric', 'min:0'],
            'deposited_to_bank' => ['nullable', 'numeric', 'min:0'],
            'company_bank_account_id' => ['nullable', 'exists:company_bank_accounts,id'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($session, $validated) {
            $locked = CashBookSession::lockForUpdate()->findOrFail($session->id);
            $deposited = (float) ($validated['deposited_to_bank'] ?? 0);
            $closing = (float) $validated['closing_cash'];

            $locked->update([
                'closing_cash' => $closing,
                'deposited_to_bank' => $deposited,
                'carried_forward_cash' => max(0, $closing - $deposited),
                'status' => 'closed',
                'closed_at' => now(),
                'closed_by' => auth()->id(),
                'notes' => $validated['notes'] ?? $locked->notes,
            ]);

            if ($deposited > 0 && !empty($validated['company_bank_account_id'])) {
                $bank = CompanyBankAccount::lockForUpdate()->findOrFail($validated['company_bank_account_id']);
                $newBal = (float) $bank->current_balance + $deposited;
                $bank->update(['current_balance' => $newBal]);

                BankAccountTransaction::create([
                    'company_bank_account_id' => $bank->id,
                    'type' => 'deposit',
                    'source' => 'cash_book_close',
                    'amount' => $deposited,
                    'balance_after' => $newBal,
                    'reference_number' => 'CB-' . $locked->id,
                    'description' => "Cash Book #{$locked->id} closing bank deposit",
                    'transaction_date' => now(),
                    'user_id' => auth()->id(),
                ]);
            }
        });

        return redirect()->route('cash-books.index')->with('success', 'Cash Book closed & reconciled successfully.');
    }

    public function logs(Request $request): Response
    {
        $user = auth()->user();
        $isOwner = $user && $user->isOwner();
        $branchId = $request->input('branch_id', $isOwner ? null : $user?->branch_id);
        $userId = $request->input('user_id');
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        $status = $request->input('status');

        $sessions = CashBookSession::with(['branch:id,name', 'user:id,name', 'closedBy:id,name'])
            ->withCount('entries')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->when($userId, fn ($q) => $q->where('user_id', $userId))
            ->when($startDate, fn ($q) => $q->where('opened_at', '>=', Carbon::parse($startDate)->startOfDay()))
            ->when($endDate, fn ($q) => $q->where('opened_at', '<=', Carbon::parse($endDate)->endOfDay()))
            ->when($status, fn ($q) => $q->where('status', $status))
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Finance/CashBooks/Logs', [
            'sessions' => $sessions,
            'branches' => $isOwner ? Branch::orderBy('name')->get(['id', 'name']) : null,
            'staffMembers' => User::orderBy('name')->get(['id', 'name', 'branch_id']),
            'filters' => compact('branchId', 'userId', 'startDate', 'endDate', 'status'),
        ]);
    }

    public function exportPdf(CashBookSession $session): Response
    {
        $session->load([
            'branch:id,name',
            'user:id,name,role',
            'closedBy:id,name',
            'entries' => fn ($q) => $q->with('user:id,name')->orderBy('id'),
        ]);

        return Inertia::render('Finance/CashBooks/Pdf', [
            'session' => $session,
            'entries' => $session->entries,
            'currentCash' => $session->currentCashBalance(),
            'companyName' => \App\Models\Setting::getValue('company_name', config('app.name', 'Learners Pro')),
        ]);
    }
}
