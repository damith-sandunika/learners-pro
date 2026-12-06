<?php

namespace App\Actions\Reports;

use App\Models\Expense;
use App\Models\Payment;
use App\Models\Student;
use Carbon\Carbon;

class GetComprehensiveReportAction
{
    public function __construct(private GetBranchAndPerformanceStatsAction $statsAction) {}

    public function execute(string $dateFrom, string $dateTo, ?int $branchId = null): array
    {
        $user = auth()->user();
        $startDate = Carbon::parse($dateFrom)->startOfDay();
        $endDate = Carbon::parse($dateTo)->endOfDay();
        $hasGlobalAccess = $user && ($user->isSaasAdmin() || $user->isOwner());
        $scopeBranch = $hasGlobalAccess && $branchId !== null;

        $totalIncome = (float) (Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->when($scopeBranch, fn ($q) => $q->where('branch_id', $branchId))
            ->sum('amount') ?? 0);

        $totalExpenses = (float) (Expense::whereBetween('expense_date', [$startDate, $endDate])
            ->when($scopeBranch, fn ($q) => $q->where('branch_id', $branchId))
            ->sum('amount') ?? 0);

        $dailyIncome = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->when($scopeBranch, fn ($q) => $q->where('branch_id', $branchId))
            ->selectRaw('DATE(payment_date) as date, SUM(amount) as total')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn ($item) => ['date' => $item->date, 'income' => (float) $item->total]);

        $paymentsList = Payment::with(['student:id,full_name,index_number', 'branch:id,name'])
            ->whereBetween('payment_date', [$startDate, $endDate])
            ->when($scopeBranch, fn ($q) => $q->where('branch_id', $branchId))
            ->orderByDesc('payment_date')
            ->limit(250)
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'receipt_number' => $p->receipt_number ?? ('PAY-' . $p->id),
                'student_name' => $p->student?->full_name ?? 'Unknown',
                'index_number' => $p->student?->index_number ?? '-',
                'branch_name' => $p->branch?->name ?? '-',
                'method' => ucfirst($p->payment_method ?? 'cash'),
                'date' => optional($p->payment_date)->format('Y-m-d') ?? '-',
                'amount' => (float) $p->amount,
            ]);

        $expensesList = Expense::with(['branch:id,name', 'vehicle:id,vehicle_number', 'staff:id,name'])
            ->whereBetween('expense_date', [$startDate, $endDate])
            ->when($scopeBranch, fn ($q) => $q->where('branch_id', $branchId))
            ->orderByDesc('expense_date')
            ->limit(250)
            ->get()
            ->map(fn ($e) => [
                'id' => $e->id,
                'date' => optional($e->expense_date)->format('Y-m-d') ?? '-',
                'category' => $e->category,
                'description' => $e->description ?: '-',
                'reference' => $e->vehicle?->vehicle_number ?? $e->staff?->name ?? '-',
                'branch_name' => $e->branch?->name ?? '-',
                'amount' => (float) $e->amount,
            ]);

        $vehicleCosts = Expense::whereBetween('expense_date', [$startDate, $endDate])
            ->whereIn('category', ['Fuel', 'Maintenance', 'Service'])
            ->when($scopeBranch, fn ($q) => $q->where('branch_id', $branchId))
            ->whereNotNull('vehicle_id')
            ->with('vehicle:id,vehicle_number,model,license_expiry,insurance_expiry')
            ->selectRaw("vehicle_id, SUM(CASE WHEN category = 'Fuel' THEN amount ELSE 0 END) as fuel_costs, SUM(CASE WHEN category IN ('Maintenance', 'Service') THEN amount ELSE 0 END) as maintenance_costs, SUM(amount) as total_costs")
            ->groupBy('vehicle_id')
            ->orderByDesc('total_costs')
            ->get()
            ->map(fn ($row) => [
                'vehicle_id' => $row->vehicle_id,
                'vehicle_number' => $row->vehicle?->vehicle_number ?? 'Unknown',
                'vehicle_model' => $row->vehicle?->model ?? 'Unknown',
                'license_expiry' => optional($row->vehicle?->license_expiry)->format('Y-m-d') ?? '-',
                'insurance_expiry' => optional($row->vehicle?->insurance_expiry)->format('Y-m-d') ?? '-',
                'fuel_costs' => (float) $row->fuel_costs,
                'maintenance_costs' => (float) $row->maintenance_costs,
                'total_costs' => (float) $row->total_costs,
            ])
            ->values();

        $outstanding = Student::with('branch:id,name')
            ->where('balance', '>', 0)
            ->when($scopeBranch, fn ($q) => $q->where('branch_id', $branchId))
            ->orderByDesc('balance')
            ->limit(250)
            ->get()
            ->map(function ($student) {
                $price = (float) ($student->package_price ?? 0);
                $balance = (float) ($student->balance ?? 0);
                return [
                    'student_id' => $student->id,
                    'index_number' => $student->index_number ?? '-',
                    'student_name' => $student->full_name,
                    'phone' => $student->phone ?? '-',
                    'package_price' => $price,
                    'paid_amount' => (float) ($student->paid_amount ?? 0),
                    'balance' => $balance,
                    'percentage_pending' => $price > 0 ? round(($balance / $price) * 100, 1) : 0,
                    'branch_name' => $student->branch->name ?? '-',
                ];
            })
            ->values();

        return [
            'financial_summary' => [
                'total_income' => $totalIncome,
                'total_expenses' => $totalExpenses,
                'net_profit' => $totalIncome - $totalExpenses,
                'daily_income' => $dailyIncome,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
            'payments_list' => $paymentsList,
            'expenses_list' => $expensesList,
            'branch_summary' => $this->statsAction->branchSummary($startDate, $endDate, $branchId, $scopeBranch),
            'student_performance' => $this->statsAction->examAndTrialPerformance($startDate, $endDate, $branchId, $scopeBranch),
            'vehicle_costs' => $vehicleCosts,
            'outstanding_balances' => $outstanding,
        ];
    }
}
