<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Payment;
use App\Models\Expense;
use App\Models\ExamAttempt;
use App\Models\PracticalSession;
use App\Models\User;
use App\Models\Branch;
use App\Mail\DailySummaryReportMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use Inertia\Inertia;

class SystemCloseController extends Controller
{
    /**
     * Preview daily close summary
     */
    public function preview(Request $request)
    {
        $user = auth()->user();
        if (!$user->isBranchManager()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $data = $this->getDailySummaryData($user);
        return response()->json($data);
    }

    /**
     * Process daily close and send report to Super Admin.
     */
    public function closeToday(Request $request)
    {
        $user = auth()->user();
        
        if (!$user->isBranchManager()) {
            return back()->with('error', 'Only Branch Managers can close the system.');
        }

        $data = $this->getDailySummaryData($user);

        // Ensure Super Admin is found
        $superAdmins = User::where('role', \App\UserRole::SUPER_ADMIN->value)
            ->orWhereNull('branch_id')
            ->get();

        if ($superAdmins->isEmpty()) {
            return back()->with('error', 'Super Admin not found. Cannot send email.');
        }

        foreach ($superAdmins as $admin) {
            Mail::to($admin->email)->send(new DailySummaryReportMail($data));
        }

        // Log the user out since they are closing the branch
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/')->with('success', 'System closed successfully. Daily summary emailed to Super Admin.');
    }

    /**
     * Collect summary data for today
     */
    private function getDailySummaryData(User $user)
    {
        $branchId = $user->branch_id;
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
            'closed_by' => $user->name,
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
            'closed_by' => $user->name,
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
