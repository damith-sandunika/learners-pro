<?php

namespace App\Http\Controllers;

use App\Actions\Reports\GenerateDsr01Action;
use App\Actions\Reports\GenerateDsr02Action;
use App\Actions\Reports\GenerateDsr03Action;
use App\Actions\Reports\GenerateDsr04Action;
use App\Actions\Reports\GenerateDsr05Action;
use App\Models\Branch;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class DsrReportController extends Controller
{
    public function __construct(
        private GenerateDsr01Action $dsr01,
        private GenerateDsr02Action $dsr02,
        private GenerateDsr03Action $dsr03,
        private GenerateDsr04Action $dsr04,
        private GenerateDsr05Action $dsr05,
    ) {}

    public function index(Request $request, ?string $type = null): InertiaResponse
    {
        $user = auth()->user();
        $reportType = $type ?: $request->get('report_type', 'dsr-01');
        $filters = [
            'report_type' => $reportType,
            'branch_id' => $request->get('branch_id'),
            'date_from' => $request->get('date_from', now()->startOfMonth()->toDateString()),
            'date_to' => $request->get('date_to', now()->endOfMonth()->toDateString()),
            'exam_date' => $request->get('exam_date', $reportType === 'dsr-04' ? now()->toDateString() : null),
            'trial_date' => $request->get('trial_date', $reportType === 'dsr-05' ? now()->toDateString() : null),
            'index_number' => $request->get('index_number'),
            'nic' => $request->get('nic'),
        ];

        return Inertia::render('DSRReports/Index', [
            'branches' => ($user && ($user->isSaasAdmin() || $user->isOwner())) ? Branch::orderBy('name')->get(['id', 'name']) : null,
            'filters' => $filters,
            'previewData' => $this->resolveReportData($reportType, $filters, true),
        ]);
    }

    public function downloadDsr01(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-01']));
    }

    public function downloadDsr02(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-02']));
    }

    public function downloadDsr03(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-03']));
    }

    public function downloadDsr04(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-04']));
    }

    public function downloadDsr05(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-05']));
    }

    public function printReport(Request $request, string $type)
    {
        if (!in_array($type, ['dsr-01', 'dsr-02', 'dsr-03', 'dsr-04', 'dsr-05'], true)) {
            abort(404, 'Invalid report type.');
        }

        $user = auth()->user();
        $branchId = $request->query('branch_id');
        $hasGlobalAccess = $user && ($user->isSaasAdmin() || $user->isOwner());
        if ($branchId && !$hasGlobalAccess && $branchId != $user->branch_id) {
            abort(403, 'You do not have permission to access reports for this branch.');
        }
        if (!$branchId && !$hasGlobalAccess) {
            $branchId = $user->branch_id;
        }

        $filters = [
            'branch_id' => $branchId,
            'date_from' => $request->query('date_from') ?: $request->query('start_date'),
            'date_to' => $request->query('date_to') ?: $request->query('end_date'),
            'exam_date' => $request->query('exam_date'),
            'trial_date' => $request->query('trial_date'),
            'index_number' => $request->query('index_number'),
            'nic' => $request->query('nic'),
        ];

        if (in_array($type, ['dsr-01', 'dsr-03'], true) && !$filters['date_from'] && !$filters['date_to'] && !$filters['index_number'] && !$filters['nic']) {
            $filters['date_from'] = now()->startOfMonth()->toDateString();
            $filters['date_to'] = now()->endOfMonth()->toDateString();
        }
        if ($type === 'dsr-02' && !$filters['index_number'] && !$filters['nic']) {
            abort(400, 'Index Number or NIC is required for DSR-02.');
        }
        if ($type === 'dsr-04' && !$filters['exam_date']) {
            abort(400, 'Exam date is required for DSR-04.');
        }
        if ($type === 'dsr-05' && !$filters['trial_date']) {
            abort(400, 'Trial date is required for DSR-05.');
        }

        $data = $this->resolveReportData($type, $filters, false);
        if ($type === 'dsr-02' && empty($data['student'])) {
            abort(404, 'Student not found with the provided Index Number or NIC.');
        }

        return view("reports.print.{$type}", $data);
    }

    private function resolveReportData(string $type, array $filters, bool $preview): ?array
    {
        return match ($type) {
            'dsr-01' => ($preview && (empty($filters['date_from']) || empty($filters['date_to'])))
                ? null
                : $this->dsr01->execute($filters, $preview),
            'dsr-02' => (!empty($filters['index_number']) || !empty($filters['nic']))
                ? $this->dsr02->execute($filters['index_number'] ?? null, $filters['nic'] ?? null, $preview)
                : null,
            'dsr-03' => ($preview && (empty($filters['date_from']) || empty($filters['date_to'])))
                ? null
                : $this->dsr03->execute($filters, $preview),
            'dsr-04' => ($preview && empty($filters['exam_date']))
                ? null
                : $this->dsr04->execute($filters, $preview),
            'dsr-05' => ($preview && empty($filters['trial_date']))
                ? null
                : $this->dsr05->execute($filters, $preview),
            default => null,
        };
    }
}
