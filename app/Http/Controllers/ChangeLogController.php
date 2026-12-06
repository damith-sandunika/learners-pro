<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\ChangeLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ChangeLogController extends Controller
{
    public function index(Request $request): Response
    {
        $startDate = $request->input('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->toDateString());
        $branchId = $request->input('branch_id');
        $reference = $request->input('reference');
        $module = $request->input('module');

        $query = ChangeLog::with(['branch:id,name', 'user:id,name,role'])
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->when($branchId, fn ($q) => $q->where('branch_id', $branchId))
            ->when($module, fn ($q) => $q->where('module', $module))
            ->when($reference, fn ($q) => $q->where('reference_no', 'like', "%{$reference}%"))
            ->orderByDesc('created_at');

        return Inertia::render('Audit/ChangeLogs', [
            'logs' => $query->paginate(15)->withQueryString(),
            'branches' => Branch::orderBy('name')->get(['id', 'name']),
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
                'branch_id' => $branchId ?? '',
                'reference' => $reference ?? '',
                'module' => $module ?? '',
            ],
        ]);
    }
}
