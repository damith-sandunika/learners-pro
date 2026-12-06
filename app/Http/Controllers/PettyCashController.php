<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\ChangeLog;
use App\Models\CompanyBankAccount;
use App\Services\PettyCashService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PettyCashController extends Controller
{
    public function __construct(private PettyCashService $pettyCashService) {}

    public function index(Request $request): Response
    {
        $user = auth()->user();
        $isOwnerOrAdmin = $user && ($user->isOwner() || $user->isSaasAdmin());
        $tab = $request->get('tab', 'expenses');
        $branchId = $isOwnerOrAdmin
            ? ($request->filled('branch_id') ? (int) $request->get('branch_id') : null)
            : (int) $user->branch_id;
        $month = $request->get('month', '');

        $branches = Branch::withoutGlobalScopes()->orderBy('name')->get(['id', 'name'])
            ->map(fn ($b) => [
                'id' => $b->id,
                'name' => $b->name,
                'balance' => $this->pettyCashService->getBalance((int) $b->id),
            ])->values();

        $currentBranch = $branchId
            ? $branches->firstWhere('id', $branchId)
            : (!$isOwnerOrAdmin && $user?->branch_id ? $branches->firstWhere('id', (int) $user->branch_id) : null);

        $topupsQuery = ChangeLog::withoutGlobalScopes()
            ->with(['user:id,name', 'branch:id,name'])
            ->where('module', 'petty_cash')
            ->where('action', 'top_up')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->when($month, fn ($q) => $q->where('created_at', 'like', "{$month}%"))
            ->latest();

        $expensesQuery = ChangeLog::withoutGlobalScopes()
            ->with(['user:id,name', 'branch:id,name'])
            ->where('module', 'petty_cash')
            ->where('action', 'expense')
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->when($month, fn ($q) => $q->where('created_at', 'like', "{$month}%"))
            ->latest();

        return Inertia::render('Finance/PettyCash/Index', [
            'tab' => in_array($tab, ['expenses', 'topups'], true) ? $tab : 'expenses',
            'branches' => $isOwnerOrAdmin ? $branches : [],
            'currentBranch' => $currentBranch,
            'selectedBranchId' => $branchId,
            'selectedMonth' => $month,
            'topups' => $topupsQuery->paginate(15, ['*'], 'topups_page')->withQueryString(),
            'pettyExpenses' => $expensesQuery->paginate(15, ['*'], 'expenses_page')->withQueryString(),
            'bankAccounts' => CompanyBankAccount::where('is_active', true)->orderByDesc('is_default')->get(['id', 'bank_name', 'account_number', 'current_balance']),
        ]);
    }

    public function topUp(Request $request): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isOwner() && !$user->isSaasAdmin())) {
            abort(403, 'Only Company Owner can top up Petty Cash.');
        }

        $validated = $request->validate([
            'branch_id' => ['required', 'exists:branches,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'notes' => ['nullable', 'string', 'max:255'],
            'bank_account_id' => ['nullable', 'exists:company_bank_accounts,id'],
        ]);

        try {
            $this->pettyCashService->topUp(
                (int) $validated['branch_id'],
                (float) $validated['amount'],
                $validated['notes'] ?? null,
                !empty($validated['bank_account_id']) ? (int) $validated['bank_account_id'] : null
            );

            return redirect()->back()->with('success', 'Petty Cash topped up successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->withInput()->with('error', $e->getMessage());
        }
    }
}
