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
}
