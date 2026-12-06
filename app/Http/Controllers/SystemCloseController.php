<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\BranchLog;
use App\Models\BranchShift;
use App\Models\CashBookSession;
use App\Models\ExamAttempt;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\PracticalSession;
use App\Models\Student;
use App\Models\User;
use App\Mail\DailySummaryReportMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class SystemCloseController extends Controller
{
    /**
     * Preview daily close summary
     */
    public function preview(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isManager() && !$user->isOwner())) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $branchId = $this->resolveBranchId($user, $request);
        $data = $this->getDailySummaryData($branchId);
        return response()->json($data);
    }

    /**
     * Process daily close, close open cash books & branch shift, and notify Owner/Admin.
     */
    public function closeToday(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isManager() && !$user->isOwner())) {
            return back()->with('error', 'Only Branch Managers or Owners can close the branch.');
        }

        $branchId = $this->resolveBranchId($user, $request);
        if (!$branchId) {
            return back()->with('error', 'No branch selected to close.');
        }

        $data = $this->getDailySummaryData($branchId);

        DB::transaction(function () use ($branchId, $user) {
            $openCashBooks = CashBookSession::where('branch_id', $branchId)->where('status', 'open')->lockForUpdate()->get();
            foreach ($openCashBooks as $cb) {
                $closing = $cb->currentCashBalance();
                $cb->update([
                    'closing_cash' => $closing,
                    'deposited_to_bank' => 0,
                    'carried_forward_cash' => max(0, $closing),
                    'status' => 'closed',
                    'closed_at' => now(),
                    'closed_by' => $user->id,
                ]);
            }

            $closedShifts = BranchShift::where('branch_id', $branchId)->where('status', 'open')->update([
                'status' => 'closed',
                'closed_at' => now(),
                'closed_by' => $user->id,
            ]);

            if ($closedShifts === 0) {
                BranchShift::updateOrCreate(
                    ['branch_id' => $branchId, 'shift_date' => now()->toDateString()],
                    [
                        'opened_by' => $user->id,
                        'opened_at' => now(),
                        'status' => 'closed',
                        'closed_at' => now(),
                        'closed_by' => $user->id,
                    ]
                );
            }

            BranchLog::record($branchId, 'branch_closed', "{$user->name} closed the branch for today.");
        });

        try {
            $recipients = User::whereIn('role', [\App\UserRole::OWNER->value, \App\UserRole::SAAS_ADMIN->value])->get();
            foreach ($recipients as $recipient) {
                if (!empty($recipient->email)) {
                    Mail::to($recipient->email)->send(new DailySummaryReportMail($data));
                }
            }
        } catch (\Throwable $e) {
            Log::warning('Daily summary email skipped during branch close: ' . $e->getMessage());
        }

        return redirect()->route('dashboard')->with('success', 'Branch closed successfully. Cash carried forward to next shift.');
    }

    private function resolveBranchId(User $user, Request $request): ?int
    {
        if ($user->isOwner()) {
            return $request->filled('branch_id')
                ? (int) $request->input('branch_id')
                : Branch::orderBy('id')->value('id');
        }

        return $user->branch_id ? (int) $user->branch_id : null;
    }

    /**
     * Collect summary data for today
     */
    private function getDailySummaryData(?int $branchId)
    {
        $branch = Branch::find($branchId);
        $today = Carbon::today()->format('Y-m-d');

        // 1. New Registrations Today
        $registrationsCount = Student::where('branch_id', $branchId)
            ->whereDate('admission_date', $today)
            ->count();

        // 2. Income (Payments)
        $payments = Payment::where('branch_id', $branchId)
            ->whereDate('payment_date', $today)
            ->get();
        $totalIncome = $payments->sum('amount');

        // 3. Trials Today
        $trialsCount = Student::where('branch_id', $branchId)
            ->whereHas('licenseCategories', function($q) use ($today) {
                $q->whereDate('student_license_categories.result_date', $today);
            })->count();
            
        // (Fallback if direct trial_date is used instead)
        $trialsRawCount = Student::where('branch_id', $branchId)
            ->whereDate('trial_date', $today)
            ->count();
        $trialsCount = max($trialsCount, $trialsRawCount);

        // 4. Exams Today
        $examsCount = ExamAttempt::whereDate('exam_date', $today)
            ->whereHas('student', function ($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            })->count();

        // 5. Practises & Instructors
        $practices = PracticalSession::where('branch_id', $branchId)
            ->whereDate('session_date', $today)
            ->where('is_present', true)
            ->with('instructor')
            ->get();
        
        $practicesCount = $practices->count();
        $instructors = $practices->pluck('instructor.name')->filter()->unique()->implode(', ');

        // 6. Expenses
        $expenses = Expense::where('branch_id', $branchId)
            ->whereDate('expense_date', $today)
            ->get();
        $totalExpenses = $expenses->sum('amount');

        $expensesDetails = [];
        foreach($expenses as $exp) {
            $expensesDetails[] = [
                'category' => $exp->category,
                'description' => $exp->description,
                'amount' => $exp->amount
            ];
        }

        $data = [
            'branch_name' => $branch->name ?? 'Unknown Branch',
            'date' => $today,
            'closed_by' => auth()->user()?->name ?? 'System',
            'registrations_count' => $registrationsCount,
            'total_income' => $totalIncome,
            'trials_count' => $trialsCount,
            'exams_count' => $examsCount,
            'practices_count' => $practicesCount,
            'instructors_involved' => $instructors ?: 'None',
            'total_expenses' => $totalExpenses,
            'expenses_list' => $expensesDetails,
            'net_balance' => $totalIncome - $totalExpenses
        ];

        return [
            'branch_name' => $branch->name ?? 'Unknown Branch',
            'date' => $today,
            'closed_by' => auth()->user()?->name ?? 'System',
            'registrations_count' => $registrationsCount,
            'total_income' => $totalIncome,
            'trials_count' => $trialsCount,
            'exams_count' => $examsCount,
            'practices_count' => $practicesCount,
            'instructors_involved' => $instructors ?: 'None',
            'total_expenses' => $totalExpenses,
            'expenses_list' => $expensesDetails,
            'net_balance' => $totalIncome - $totalExpenses
        ];
    }
}
