<?php

namespace App\Http\Controllers;

use App\Services\ReportService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Report Controller
 * 
 * Handles PDF report generation.
 * All reports respect branch_id isolation.
 * 
 * @package App\Http\Controllers
 */
class ReportController extends Controller
{
    /**
     * Report Service instance.
     * 
     * @var ReportService
     */
    protected ReportService $reportService;

    /**
     * Constructor.
     * 
     * @param ReportService $reportService
     */
    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    /**
     * Generate monthly revenue report PDF.
     * 
     * @param Request $request
     * @return Response
     */
    public function monthlyRevenue(Request $request): Response
    {
        $year = $request->get('year', now()->year);
        $month = $request->get('month', now()->month);
        $branchId = $request->get('branch_id');

        // Get report data (respects branch isolation)
        $data = $this->reportService->getMonthlyRevenueReport($year, $month, $branchId);

        // Generate PDF
        $pdf = Pdf::loadView('reports.monthly-revenue', $data);

        $filename = 'monthly-revenue-' . $data['month_name'] . '-' . $year . '.pdf';

        // Force download - the download() method already sets proper headers (Content-Type: application/pdf, Content-Disposition: attachment)
        return $pdf->download($filename);
    }

    /**
     * Generate student profile PDF.
     * 
     * @param int $studentId
     * @return Response
     */
    public function studentProfile(int $studentId): Response
    {
        // Get student profile data (respects branch isolation via Global Scope)
        $data = $this->reportService->getStudentProfileData($studentId);

        // Generate PDF
        $pdf = Pdf::loadView('reports.student-profile', $data);

        $filename = 'student-profile-' . $data['student']->id . '-' . str_replace(' ', '-', $data['student']->full_name) . '.pdf';

        // Force download - the download() method already sets proper headers (Content-Type: application/pdf, Content-Disposition: attachment)
        return $pdf->download($filename);
    }

    /**
     * Display comprehensive reports and analytics page.
     * 
     * @param Request $request
     * @return \Inertia\Response
     */
    public function index(Request $request, ?string $tab = null): \Inertia\Response
    {
        $user = auth()->user();
        $activeTab = $tab ?: $request->get('tab', 'payments');
        
        // Get filters
        $dateFrom = $request->get('date_from', now()->startOfMonth()->toDateString());
        $dateTo = $request->get('date_to', now()->endOfMonth()->toDateString());
        $branchId = $request->get('branch_id');
        
        // Get branches for filter (only for super admin)
        $branches = null;
        if ($user && ($user->isSaasAdmin() || $user->isOwner())) {
            $branches = \App\Models\Branch::orderBy('name')->get(['id', 'name']);
        }

        // Get report data
        $reportData = $this->reportService->getComprehensiveReport($dateFrom, $dateTo, $branchId ? (int) $branchId : null);

        return \Inertia\Inertia::render('Analytics/Index', [
            'activeReportTab' => $activeTab,
            'financialSummary' => $reportData['financial_summary'],
            'paymentsList' => $reportData['payments_list'],
            'expensesList' => $reportData['expenses_list'],
            'branchSummary' => $reportData['branch_summary'],
            'studentPerformance' => $reportData['student_performance'],
            'vehicleCosts' => $reportData['vehicle_costs'],
            'outstandingBalances' => $reportData['outstanding_balances'],
            'filters' => [
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'branch_id' => $branchId,
            ],
            'branches' => $branches,
        ]);
    }

    /**
     * Export financial summary PDF.
     * 
     * @param Request $request
     * @return Response
     */
    public function exportFinancialSummary(Request $request): Response
    {
        $dateFrom = $request->get('date_from', now()->startOfMonth()->toDateString());
        $dateTo = $request->get('date_to', now()->endOfMonth()->toDateString());
        $branchId = $request->get('branch_id');

        $data = $this->reportService->getComprehensiveReport($dateFrom, $dateTo, $branchId);
        $data['report_type'] = 'financial_summary';

        $pdf = Pdf::loadView('reports.financial-summary', $data);
        $filename = 'financial-summary-' . $dateFrom . '-to-' . $dateTo . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * Export student performance PDF.
     * 
     * @param Request $request
     * @return Response
     */
    public function exportStudentPerformance(Request $request): Response
    {
        $dateFrom = $request->get('date_from', now()->startOfMonth()->toDateString());
        $dateTo = $request->get('date_to', now()->endOfMonth()->toDateString());
        $branchId = $request->get('branch_id');

        $data = $this->reportService->getComprehensiveReport($dateFrom, $dateTo, $branchId);
        $data['report_type'] = 'student_performance';

        $pdf = Pdf::loadView('reports.student-performance', $data);
        $filename = 'student-performance-' . $dateFrom . '-to-' . $dateTo . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * Export vehicle costs PDF.
     * 
     * @param Request $request
     * @return Response
     */
    public function exportVehicleCosts(Request $request): Response
    {
        $dateFrom = $request->get('date_from', now()->startOfMonth()->toDateString());
        $dateTo = $request->get('date_to', now()->endOfMonth()->toDateString());
        $branchId = $request->get('branch_id');

        $data = $this->reportService->getComprehensiveReport($dateFrom, $dateTo, $branchId);
        $data['report_type'] = 'vehicle_costs';

        $pdf = Pdf::loadView('reports.vehicle-costs', $data);
        $filename = 'vehicle-costs-' . $dateFrom . '-to-' . $dateTo . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * Export outstanding balances PDF.
     * 
     * @param Request $request
     * @return Response
     */
    public function exportOutstandingBalances(Request $request): Response
    {
        $dateFrom = $request->get('date_from', now()->startOfMonth()->toDateString());
        $dateTo = $request->get('date_to', now()->endOfMonth()->toDateString());
        $branchId = $request->get('branch_id');

        $data = $this->reportService->getComprehensiveReport($dateFrom, $dateTo, $branchId);
        $data['report_type'] = 'outstanding_balances';

        $pdf = Pdf::loadView('reports.outstanding-balances', $data);
        $filename = 'outstanding-balances-' . $dateFrom . '-to-' . $dateTo . '.pdf';

        return $pdf->download($filename);
    }
}
