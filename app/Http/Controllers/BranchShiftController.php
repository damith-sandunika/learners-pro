<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\BranchLog;
use App\Models\BranchReopenRequest;
use App\Models\BranchShift;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BranchShiftController extends Controller
{
    public function index(): Response
    {
        $user = auth()->user();
        $today = now()->toDateString();

        $shifts = BranchShift::with(['branch:id,name', 'openedBy:id,name', 'closedBy:id,name'])
            ->orderByDesc('shift_date')
            ->orderByDesc('id')
            ->paginate(15);

        $reopenRequests = BranchReopenRequest::with(['branch:id,name', 'requestedBy:id,name', 'reviewedBy:id,name'])
            ->orderByDesc('created_at')
            ->paginate(15, ['*'], 'req_page');

        $currentShift = BranchShift::with('branch:id,name')
            ->whereDate('shift_date', $today)
            ->when($user && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->latest('id')
            ->first();

        $branches = ($user && $user->isOwner()) ? Branch::orderBy('name')->get(['id', 'name']) : null;

        return Inertia::render('Branches/Shifts', [
            'shifts' => $shifts,
            'reopenRequests' => $reopenRequests,
            'currentShift' => $currentShift,
            'branches' => $branches,
            'today' => $today,
        ]);
    }

    public function open(Request $request): RedirectResponse
    {
        $user = auth()->user();
        $validated = $request->validate([
            'branch_id' => [$user?->isOwner() ? 'required' : 'nullable', 'exists:branches,id'],
            'opening_cash' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $branchId = $user?->isOwner() ? (int) $validated['branch_id'] : (int) $user->branch_id;

        if (!$user?->isOwner() && BranchShift::where('branch_id', $branchId)->whereDate('shift_date', now()->toDateString())->where('status', 'closed')->exists()) {
            return back()->with('error', 'Branch is closed & locked for today. Please submit a Re-Open Request for Owner approval.');
        }

        BranchShift::create([
            'branch_id' => $branchId,
            'opened_by' => $user->id,
            'shift_date' => now()->toDateString(),
            'opening_cash' => $validated['opening_cash'] ?? 0,
            'status' => 'open',
            'opened_at' => now(),
            'notes' => $validated['notes'] ?? null,
        ]);

        BranchLog::record($branchId, 'shift_opened', "{$user->name} opened the branch shift.");

        return back()->with('success', 'Branch opened for today.');
    }

    public function close(Request $request, BranchShift $shift): RedirectResponse
    {
        $validated = $request->validate([
            'closing_cash' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $shift->update([
            'closed_by' => auth()->id(),
            'closing_cash' => $validated['closing_cash'] ?? $shift->opening_cash,
            'status' => 'closed',
            'closed_at' => now(),
            'notes' => $validated['notes'] ?? $shift->notes,
        ]);

        BranchLog::record($shift->branch_id, 'shift_closed', auth()->user()->name . ' closed the branch shift.');

        return back()->with('success', 'Branch closed successfully.');
    }

    public function requestReopen(Request $request): RedirectResponse
    {
        $user = auth()->user();
        $validated = $request->validate([
            'branch_id' => [$user?->isOwner() ? 'required' : 'nullable', 'exists:branches,id'],
            'reason' => ['required', 'string', 'max:500'],
        ]);

        $branchId = $user?->isOwner() ? (int) $validated['branch_id'] : (int) $user->branch_id;

        BranchReopenRequest::create([
            'branch_id' => $branchId,
            'requested_by' => $user->id,
            'reason' => $validated['reason'],
            'status' => 'pending',
            'request_date' => now()->toDateString(),
        ]);

        BranchLog::record($branchId, 'reopen_requested', "{$user->name} requested branch shift re-open: {$validated['reason']}");

        return back()->with('success', 'Branch reopen request submitted for Owner approval.');
    }

    public function reviewReopen(Request $request, BranchReopenRequest $reopenRequest): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
            'admin_notes' => ['nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($reopenRequest, $validated) {
            $reopenRequest->update([
                'status' => $validated['status'],
                'reviewed_by' => auth()->id(),
                'reviewed_at' => now(),
                'admin_notes' => $validated['admin_notes'] ?? null,
            ]);

            if ($validated['status'] === 'approved') {
                BranchShift::where('branch_id', $reopenRequest->branch_id)
                    ->whereDate('shift_date', $reopenRequest->request_date)
                    ->latest('id')
                    ->first()
                    ?->update(['status' => 'open', 'closed_at' => null, 'closed_by' => null]);
            }

            BranchLog::record($reopenRequest->branch_id, "reopen_{$validated['status']}", auth()->user()->name . " {$validated['status']} re-open request #{$reopenRequest->id}.");
        });

        return back()->with('success', "Reopen request {$validated['status']}.");
    }
}
