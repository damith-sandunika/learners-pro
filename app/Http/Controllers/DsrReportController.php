<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Branch;
use App\Models\ExamAttempt;
use App\Models\LicenseCategory;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Carbon\Carbon;

/**
 * DSR Report Controller
 * 
 * Handles DSR (Daily Status Report) PDF generation.
 * All reports respect branch_id isolation.
 * 
 * @package App\Http\Controllers
 */
class DsrReportController extends Controller
{
    /**
     * Display the DSR Reports Hub.
     * 
     * @param Request $request
     * @return InertiaResponse
     */
    public function index(Request $request): InertiaResponse
    {
        $user = auth()->user();
        
        // Get branches for filter (only for super admin)
        $branches = null;
        if ($user && $user->isSuperAdmin()) {
            $branches = Branch::orderBy('name')->get(['id', 'name']);
        }
        
        // Get filters from request
        $reportType = $request->get('report_type', 'dsr-01');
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
        
        // Get preview data if report type is selected
        $previewData = null;
        if ($filters['report_type']) {
            // DSR-02 uses index_number or nic
            if ($filters['report_type'] === 'dsr-02') {
                if ($filters['index_number'] || $filters['nic']) {
                    $previewData = $this->getPreviewData($filters['report_type'], $filters);
                }
            } elseif ($filters['report_type'] === 'dsr-04') {
                if ($filters['exam_date']) {
                    $previewData = $this->getPreviewData($filters['report_type'], $filters);
                }
            } elseif ($filters['report_type'] === 'dsr-05') {
                if ($filters['trial_date']) {
                    $previewData = $this->getPreviewData($filters['report_type'], $filters);
                }
            } elseif ($filters['date_from'] && $filters['date_to']) {
                $previewData = $this->getPreviewData($filters['report_type'], $filters);
            }
        }
        
        return Inertia::render('DSRReports/Index', [
            'branches' => $branches,
            'filters' => $filters,
            'previewData' => $previewData,
        ]);
    }

    /**
     * Generate DSR-01 PDF report.
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr01(Request $request): Response
    {
        $user = auth()->user();
        
        // Security: Only super admin can access all branches
        $branchId = $request->get('branch_id');
        if ($branchId && !$user->isSuperAdmin()) {
            abort(403, 'Only Super Administrators can access reports for other branches.');
        }
        if (!$branchId && !$user->isSuperAdmin()) {
            // Branch managers can only access their own branch
            $branchId = $user->branch_id;
        }
        
        $filters = [
            'branch_id' => $branchId,
            'date_from' => $request->get('date_from'),
            'date_to' => $request->get('date_to'),
        ];
        
        $data = $this->getDsr01Data($filters);
        
        $pdf = Pdf::loadView('reports.dsr-01', $data)
            ->setPaper('a4', 'landscape');
        
        $filename = 'DSR-01-' . Carbon::parse($filters['date_from'])->format('Y-m-d') . '-' . Carbon::parse($filters['date_to'])->format('Y-m-d') . '.pdf';
        
        return $pdf->download($filename);
    }

    /**
     * Generate DSR-02 PDF report (Individual Training Logbook).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr02(Request $request): Response
    {
        $user = auth()->user();
        
        // Security: Branch managers can only access their own branch's students
        // This is enforced in getDsr02Data method
        
        $indexNumber = $request->get('index_number');
        $nic = $request->get('nic');
        
        if (!$indexNumber && !$nic) {
            abort(400, 'Student Index Number or NIC is required for DSR-02 report.');
        }
        
        $data = $this->getDsr02Data($indexNumber, $nic);
        
        if (!$data['student']) {
            abort(404, 'Student not found with the provided Index Number or NIC.');
        }
        
        $pdf = Pdf::loadView('reports.dsr-02', $data)
            ->setPaper('a4', 'portrait');
        
        $filename = 'DSR-02-' . ($data['student']->index_number ?? 'Student') . '-' . Carbon::now()->format('Y-m-d') . '.pdf';
        
        return $pdf->download($filename);
    }

    /**
     * Generate DSR-03 PDF report (Training Attendance Report).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr03(Request $request): Response
    {
        $user = auth()->user();
        
        // Security: Only super admin can access all branches
        $branchId = $request->get('branch_id');
        if ($branchId && !$user->isSuperAdmin()) {
            abort(403, 'Only Super Administrators can access reports for other branches.');
        }
        if (!$branchId && !$user->isSuperAdmin()) {
            // Branch managers can only access their own branch
            $branchId = $user->branch_id;
        }
        
        $filters = [
            'branch_id' => $branchId,
            'date_from' => $request->get('date_from'),
            'date_to' => $request->get('date_to'),
        ];
        
        if (!$filters['date_from'] || !$filters['date_to']) {
            abort(400, 'Date range is required for DSR-03 report.');
        }
        
        $data = $this->getDsr03Data($filters);
        
        $pdf = Pdf::loadView('reports.dsr-03', $data)
            ->setPaper('a4', 'portrait');
        
        $filename = 'DSR-03-Attendance-' . Carbon::parse($filters['date_from'])->format('Y-m-d') . '-' . Carbon::parse($filters['date_to'])->format('Y-m-d') . '.pdf';
        
        return $pdf->download($filename);
    }

    /**
     * Generate DSR-04 PDF report (Exam Performance Report).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr04(Request $request): Response
    {
        $user = auth()->user();
        
        // Security: Only super admin can access all branches
        $branchId = $request->get('branch_id');
        if ($branchId && !$user->isSuperAdmin()) {
            abort(403, 'Only Super Administrators can access reports for other branches.');
        }
        if (!$branchId && !$user->isSuperAdmin()) {
            // Branch managers can only access their own branch
            $branchId = $user->branch_id;
        }
        
        $filters = [
            'branch_id' => $branchId,
            'exam_date' => $request->get('exam_date'),
        ];
        
        if (!$filters['exam_date']) {
            abort(400, 'Exam date is required for DSR-04 report.');
        }
        
        $data = $this->getDsr04Data($filters);
        
        $pdf = Pdf::loadView('reports.dsr-04', $data)
            ->setPaper('a4', 'portrait');
        
        $filename = 'DSR-04-Exam-Performance-' . Carbon::parse($filters['exam_date'])->format('Y-m-d') . '.pdf';
        
        return $pdf->download($filename);
    }

    /**
     * Generate DSR-05 PDF report (License Category Performance Report).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr05(Request $request): Response
    {
        $user = auth()->user();
        
        // Security: Only super admin can access all branches
        $branchId = $request->get('branch_id');
        if ($branchId && !$user->isSuperAdmin()) {
            abort(403, 'Only Super Administrators can access reports for other branches.');
        }
        if (!$branchId && !$user->isSuperAdmin()) {
            // Branch managers can only access their own branch
            $branchId = $user->branch_id;
        }
        
        $filters = [
            'branch_id' => $branchId,
            'trial_date' => $request->get('trial_date'),
        ];
        
        if (!$filters['trial_date']) {
            abort(400, 'Trial date is required for DSR-05 report.');
        }
        
        $data = $this->getDsr05Data($filters);
        
        $pdf = Pdf::loadView('reports.dsr-05', $data)
            ->setPaper('a4', 'portrait');
        
        $filename = 'DSR-05-Category-Performance-' . Carbon::parse($filters['trial_date'])->format('Y-m-d') . '.pdf';
        
        return $pdf->download($filename);
    }

    /**
     * Print report (browser-based printing).
     * 
     * Returns a print-friendly HTML view instead of PDF.
     * 
     * @param Request $request
     * @param string $type
     * @return \Illuminate\View\View
     */
    public function printReport(Request $request, string $type)
    {
        $user = auth()->user();

        $validTypes = ['dsr-01', 'dsr-02', 'dsr-03', 'dsr-04', 'dsr-05'];
        if (!in_array($type, $validTypes)) {
            abort(404, 'Invalid report type.');
        }

        $branchId = $request->query('branch_id');
        if ($branchId && !$user->isSuperAdmin()) {
            abort(403, 'Only Super Administrators can access reports for other branches.');
        }
        if (!$branchId && !$user->isSuperAdmin()) {
            $branchId = $user->branch_id;
        }

        $data = [];
        $viewName = '';

        switch ($type) {
            case 'dsr-01':
                $dateFrom = $request->query('date_from') ?: $request->query('start_date');
                $dateTo = $request->query('date_to') ?: $request->query('end_date');
                if (!$dateFrom || !$dateTo) {
                    abort(400, 'Date range (date_from, date_to) is required for DSR-01. Use the same filters as Preview.');
                }
                $filters = [
                    'branch_id' => $branchId,
                    'date_from' => $dateFrom,
                    'date_to' => $dateTo,
                ];
                $data = $this->getDsr01Data($filters, false);
                $viewName = 'reports.print.dsr-01';
                break;

            case 'dsr-02':
                $indexNumber = $request->query('index_number');
                $nic = $request->query('nic');
                if (!$indexNumber && !$nic) {
                    abort(400, 'Index Number or NIC is required for DSR-02. Use the same filters as Preview.');
                }
                $data = $this->getDsr02Data($indexNumber, $nic, false);
                if (!$data['student']) {
                    abort(404, 'Student not found with the provided Index Number or NIC.');
                }
                $viewName = 'reports.print.dsr-02';
                break;

            case 'dsr-03':
                $dateFrom = $request->query('date_from') ?: $request->query('start_date');
                $dateTo = $request->query('date_to') ?: $request->query('end_date');
                if (!$dateFrom || !$dateTo) {
                    abort(400, 'Date range (date_from, date_to) is required for DSR-03.');
                }
                $filters = [
                    'branch_id' => $branchId,
                    'date_from' => $dateFrom,
                    'date_to' => $dateTo,
                ];
                $data = $this->getDsr03Data($filters, false);
                $viewName = 'reports.print.dsr-03';
                break;

            case 'dsr-04':
                $examDate = $request->query('exam_date');
                if (!$examDate) {
                    abort(400, 'Exam date is required for DSR-04.');
                }
                $filters = [
                    'branch_id' => $branchId,
                    'exam_date' => $examDate,
                ];
                $data = $this->getDsr04Data($filters, false);
                $viewName = 'reports.print.dsr-04';
                break;

            case 'dsr-05':
                $trialDate = $request->query('trial_date');
                if (!$trialDate) {
                    abort(400, 'Trial date is required for DSR-05.');
                }
                $filters = [
                    'branch_id' => $branchId,
                    'trial_date' => $trialDate,
                ];
                $data = $this->getDsr05Data($filters, false);
                $viewName = 'reports.print.dsr-05';
                break;
        }

        return view($viewName, $data);
    }

    /**
     * Get preview data for selected report type.
     * 
     * @param string $reportType
     * @param array $filters
     * @return array|null
     */
    private function getPreviewData(string $reportType, array $filters): ?array
    {
        switch ($reportType) {
            case 'dsr-01':
                return $this->getDsr01Data($filters, true);
            case 'dsr-02':
                // DSR-02 uses index_number or nic instead of date filters
                $indexNumber = $filters['index_number'] ?? null;
                $nic = $filters['nic'] ?? null;
                if ($indexNumber || $nic) {
                    return $this->getDsr02Data($indexNumber, $nic, true);
                }
                return null;
            case 'dsr-03':
                return $this->getDsr03Data($filters, true);
            case 'dsr-04':
                return $this->getDsr04Data($filters, true);
            case 'dsr-05':
                return $this->getDsr05Data($filters, true);
            default:
                return null;
        }
    }

    /**
     * Get DSR-01 data (Comprehensive Registration & Result Log).
     *
     * Columns: Registration Date, Index Number, Full Name, Address, ID (NIC), Birthday,
     * Vehicle Categories, Medical Report Number, License Number, BC Number, Exam Date (1st attempt),
     * Training Period (Days), Trial Date (1st), Final Status (Pass/Fail/Incomplete), Officer Signature.
     * Final Status: PASS only if ALL assigned categories are 'pass'; else FAIL or INCOMPLETE.
     * Real-time: No caching; fresh queries.
     *
     * @param array $filters
     * @param bool $preview
     * @return array
     */
    private function getDsr01Data(array $filters, bool $preview = false): array
    {
        $user = auth()->user();

        $query = Student::query();

        if ($filters['branch_id']) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }

        if ($filters['date_from'] && $filters['date_to']) {
            $query->where(function ($q) use ($filters) {
                $q->whereBetween('admission_date', [$filters['date_from'], $filters['date_to']])
                  ->orWhereBetween('trial_date', [$filters['date_from'], $filters['date_to']]);
            });
        }

        $students = $query->with([
            'licenseCategories:id,letter,name',
            'examAttempts' => fn ($q) => $q->orderBy('exam_date', 'asc'),
        ])->orderBy('admission_date', 'desc')->get();

        if ($preview) {
            $students = $students->take(10)->values();
        }

        foreach ($students as $student) {
            $student->refresh();
            $student->load(['licenseCategories', 'examAttempts']);
        }

        $tableData = $students->map(function ($student) {
            $categories = $student->licenseCategories;
            $categoryLetters = $categories->pluck('letter')->filter()->sort()->values()->implode(', ');
            $categoryLetters = $categoryLetters ?: ($student->license_category ?? '-');

            $allPass = $categories->isNotEmpty() && $categories->every(fn ($c) => ($c->pivot->status ?? '') === 'pass');
            $anyFail = $categories->contains(fn ($c) => ($c->pivot->status ?? '') === 'fail');
            $anyPending = $categories->contains(fn ($c) => in_array($c->pivot->status ?? '', ['pending', ''], true));

            if ($allPass) {
                $finalStatus = 'Pass';
            } elseif ($anyFail) {
                $finalStatus = 'Fail';
            } elseif ($anyPending) {
                $finalStatus = 'Incomplete';
            } else {
                if ($categories->isEmpty()) {
                    $ts = $student->trial_status ?? '';
                    $finalStatus = (strtolower($ts) === 'passed') ? 'Pass' : ((strtolower($ts) === 'failed') ? 'Fail' : 'Incomplete');
                } else {
                    $finalStatus = 'Incomplete';
                }
            }

            $firstExamDate = $student->examAttempts->first();
            $examDate = $firstExamDate
                ? Carbon::parse($firstExamDate->exam_date)->format('Y-m-d')
                : ($student->written_exam_date ? Carbon::parse($student->written_exam_date)->format('Y-m-d') : '-');

            $resultDates = $categories->map(fn ($c) => $c->pivot->result_date ?? null)->filter();
            $firstResultDate = $resultDates->isEmpty() ? null : $resultDates->sortBy(fn ($d) => Carbon::parse($d)->format('Y-m-d'))->first();
            $trialDate = $firstResultDate
                ? Carbon::parse($firstResultDate)->format('Y-m-d')
                : ($student->trial_date ? Carbon::parse($student->trial_date)->format('Y-m-d') : '-');

            return [
                'registration_date' => $student->admission_date ? Carbon::parse($student->admission_date)->format('Y-m-d') : '-',
                'index_number' => $student->index_number ?? '-',
                'full_name' => $student->full_name ?? '-',
                'address' => $student->address ?? '-',
                'id_number' => $student->nic ?? '-',
                'birthday' => $student->date_of_birth ? Carbon::parse($student->date_of_birth)->format('Y-m-d') : '-',
                'vehicle_categories' => $categoryLetters,
                'medical_report_number' => $student->medical_report_number ?? '-',
                'license_number' => $student->license_number ?? '-',
                'bc_number' => $student->bc_number ?? '-',
                'exam_date' => $examDate,
                'training_period' => (int) ($student->training_time_period ?? 0),
                'trial_date' => $trialDate,
                'final_status' => $finalStatus,
                'officer_signature' => '',
            ];
        });

        $branch = $filters['branch_id'] ? Branch::find($filters['branch_id']) : (!$user->isSuperAdmin() ? $user->branch : null);

        return [
            'students' => $tableData->values(),
            'branch' => $branch,
            'date_from' => $filters['date_from'],
            'date_to' => $filters['date_to'],
            'generated_at' => now(),
        ];
    }

    /**
     * Get DSR-03 data (Training Attendance Report).
     * 
     * Shows only students who were marked as "Present" in Theory or Practical sessions.
     * Returns simplified data with only Date, Index Number, and Student Name.
     * 
     * @param array $filters
     * @param bool $preview
     * @return array
     */
    private function getDsr03Data(array $filters, bool $preview = false): array
    {
        $user = auth()->user();
        
        // Query practical sessions where attendance is marked as Present
        $query = \App\Models\PracticalSession::where('is_present', true)
            ->whereBetween('session_date', [$filters['date_from'], $filters['date_to']])
            ->orderBy('session_date', 'asc')
            ->orderBy('start_time', 'asc');
        
        // Apply branch filter
        if ($filters['branch_id']) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }
        
        // CRITICAL: Eager load student relationship with all required fields
        // Refresh to ensure latest attendance data is pulled
        $sessions = $query->with([
            'student:id,full_name,index_number,branch_id',
        ])->get();
        
        // Refresh each session and its student to ensure latest data
        foreach ($sessions as $session) {
            $session->refresh();
            if ($session->student) {
                $session->student->refresh();
            }
        }
        
        // Get branch info
        $branch = null;
        if ($filters['branch_id']) {
            $branch = Branch::find($filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $branch = Branch::find($user->branch_id);
        }
        
        // Format data for table - Only 3 columns: Date, Index Number, Student Name
        // CRITICAL: Add null checks to prevent crashes
        $tableData = [];
        foreach ($sessions as $session) {
            // Skip if student relationship is null
            if (!$session->student) {
                continue;
            }
            
            $tableData[] = [
                'date' => $session->session_date ? $session->session_date->format('Y-m-d') : '-',
                'index_number' => $session->student->index_number ?? '-',
                'student_name' => $session->student->full_name ?? '-',
            ];
        }
        
        // For preview, return limited data
        if ($preview) {
            return [
                'sessions' => collect($tableData)->take(20),
                'total_count' => count($tableData),
                'date_from' => $filters['date_from'],
                'date_to' => $filters['date_to'],
                'branch' => $branch,
                'generated_at' => now(),
            ];
        }
        
        return [
            'sessions' => collect($tableData),
            'total_count' => count($tableData),
            'date_from' => $filters['date_from'],
            'date_to' => $filters['date_to'],
            'branch' => $branch,
            'generated_at' => now(),
        ];
    }

    /**
     * Get DSR-04 data (Exam Performance Report).
     * 
     * @param array $filters
     * @param bool $preview
     * @return array
     */
    private function getDsr04Data(array $filters, bool $preview = false): array
    {
        $user = auth()->user();
        
        if (!$filters['exam_date']) {
            return [
                'students' => collect([]),
                'summary' => [
                    'total_candidates' => 0,
                    'pass_count' => 0,
                    'fail_count' => 0,
                    'pass_percentage' => 0,
                    'fail_percentage' => 0,
                ],
                'exam_date' => null,
                'branch' => null,
                'generated_at' => now(),
            ];
        }
        
        // Query exam attempts for the specific date
        // Eager load student relationship, including soft-deleted students if needed
        $query = ExamAttempt::whereDate('exam_date', $filters['exam_date'])
            ->with(['student' => function ($query) {
                $query->select('id', 'index_number', 'full_name', 'branch_id');
            }]);
        
        // Apply branch filter via student relationship
        if ($filters['branch_id']) {
            $query->whereHas('student', function ($q) use ($filters) {
                $q->where('branch_id', $filters['branch_id']);
            });
        } elseif (!$user->isSuperAdmin()) {
            // For non-super admins, use their branch
            $query->whereHas('student', function ($q) use ($user) {
                $q->where('branch_id', $user->branch_id);
            });
        }
        
        // CRITICAL: Refresh to ensure latest exam attempt data is pulled
        $examAttempts = $query->get();
        
        // Refresh each attempt and its student to ensure latest data
        foreach ($examAttempts as $attempt) {
            $attempt->refresh();
            if ($attempt->student) {
                $attempt->student->refresh();
            }
        }
        
        // CRITICAL: Filter out attempts without valid students and calculate statistics
        // Use the EXACT same dataset for both table and summary
        $validAttempts = $examAttempts->filter(function ($attempt) {
            return $attempt->student !== null;
        });
        
        // Format data for table - ensure student data is always present
        $tableData = $validAttempts->map(function ($attempt) {
            $student = $attempt->student;
            if (!$student) {
                return null;
            }
            return [
                'index_number' => $student->index_number ?? '-',
                'full_name' => $student->full_name ?? '-',
                'result' => $attempt->status ?? 'Pending',
            ];
        })->filter()->sortBy('full_name');
        
        // CRITICAL: Calculate summary from the EXACT same dataset used in the table
        // This ensures 100% accuracy between table and summary
        $totalCandidates = $tableData->count();
        $passCount = $tableData->where('result', 'Passed')->count();
        $failCount = $tableData->where('result', 'Failed')->count();
        $passPercentage = $totalCandidates > 0 ? round(($passCount / $totalCandidates) * 100, 2) : 0;
        $failPercentage = $totalCandidates > 0 ? round(($failCount / $totalCandidates) * 100, 2) : 0;
        
        // Limit for preview
        if ($preview) {
            $tableData = $tableData->take(10);
        }
        
        // Get branch info
        $branch = null;
        if ($filters['branch_id']) {
            $branch = Branch::find($filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $branch = $user->branch;
        }
        
        return [
            'students' => $tableData->values(),
            'summary' => [
                'total_candidates' => $totalCandidates,
                'pass_count' => $passCount,
                'fail_count' => $failCount,
                'pass_percentage' => $passPercentage,
                'fail_percentage' => $failPercentage,
            ],
            'exam_date' => $filters['exam_date'],
            'branch' => $branch,
            'generated_at' => now(),
        ];
    }

    /**
     * Get DSR-05 data (Trial Statistics / License Category Performance Report).
     *
     * Rebuild: summary statistics count passes and fails for each category individually.
     * Real-time: fresh queries, no caching.
     *
     * @param array $filters
     * @param bool $preview
     * @return array
     */
    private function getDsr05Data(array $filters, bool $preview = false): array
    {
        $user = auth()->user();

        if (!$filters['trial_date']) {
            return [
                'students' => collect([]),
                'summary' => [],
                'trial_date' => null,
                'branch' => null,
                'generated_at' => now(),
            ];
        }

        $trialDate = $filters['trial_date'];
        $categoryFilter = function ($q) use ($trialDate) {
            $q->whereDate('student_license_categories.result_date', $trialDate)
              ->whereIn('student_license_categories.status', ['pass', 'fail']);
        };

        $query = Student::whereHas('licenseCategories', $categoryFilter);

        if ($filters['branch_id']) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }

        $students = $query->with(['licenseCategories' => $categoryFilter])->get();

        foreach ($students as $student) {
            $student->refresh();
            $student->load(['licenseCategories' => $categoryFilter]);
        }

        $tableData = [];
        $byCategory = [];

        foreach ($students as $student) {
            $passedCategories = [];
            $failedCategories = [];

            foreach ($student->licenseCategories as $category) {
                $rd = $category->pivot->result_date ?? null;
                $dateMatch = $rd && Carbon::parse($rd)->format('Y-m-d') === $trialDate;
                if (!$dateMatch) {
                    continue;
                }
                $letter = $category->letter ?? null;
                if (!$letter) {
                    continue;
                }
                if (!isset($byCategory[$letter])) {
                    $byCategory[$letter] = ['pass' => 0, 'fail' => 0];
                }
                if (($category->pivot->status ?? '') === 'pass') {
                    $passedCategories[] = $letter;
                    $byCategory[$letter]['pass']++;
                } elseif (($category->pivot->status ?? '') === 'fail') {
                    $failedCategories[] = $letter;
                    $byCategory[$letter]['fail']++;
                }
            }

            if (!empty($passedCategories) || !empty($failedCategories)) {
                $tableData[] = [
                    'index_number' => $student->index_number ?? '-',
                    'name' => $student->full_name ?? '-',
                    'passed_categories' => implode(', ', $passedCategories),
                    'failed_categories' => implode(', ', $failedCategories),
                ];
            }
        }

        if ($preview) {
            $tableData = array_slice($tableData, 0, 10);
        }

        $allCategories = LicenseCategory::orderBy('letter')->get();
        $summary = [];
        foreach ($allCategories as $cat) {
            $passCount = $byCategory[$cat->letter]['pass'] ?? 0;
            $failCount = $byCategory[$cat->letter]['fail'] ?? 0;
            $total = $passCount + $failCount;
            $passPct = $total > 0 ? round(($passCount / $total) * 100, 2) : 0;
            $failPct = $total > 0 ? round(($failCount / $total) * 100, 2) : 0;
            if ($total > 0) {
                $summary[] = [
                    'category_code' => $cat->letter,
                    'category_name' => $cat->name,
                    'pass_count' => $passCount,
                    'pass_percentage' => $passPct,
                    'fail_count' => $failCount,
                    'fail_percentage' => $failPct,
                    'total' => $total,
                ];
            }
        }

        $branch = $filters['branch_id'] ? Branch::find($filters['branch_id']) : (!$user->isSuperAdmin() ? $user->branch : null);

        return [
            'students' => collect($tableData),
            'summary' => $summary,
            'trial_date' => $filters['trial_date'],
            'branch' => $branch,
            'generated_at' => now(),
        ];
    }

    /**
     * Get DSR-02 data (Individual Training Logbook).
     * 
     * Fetches:
     * - All exam_tasks (show all, fill data only for completed ones)
     * - Unique practical tasks (earliest completion date per task name)
     * 
     * @param string|null $indexNumber
     * @param string|null $nic
     * @param bool $preview
     * @return array
     */
    private function getDsr02Data(?string $indexNumber, ?string $nic, bool $preview = false): array
    {
        $user = auth()->user();
        
        $query = Student::query();
        
        // Apply branch scope
        if (!$user->isSuperAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }
        
        // Find by index number or NIC
        if ($indexNumber) {
            $query->where('index_number', $indexNumber);
        } elseif ($nic) {
            $query->where('nic', $nic);
        } else {
            return [
                'student' => null,
                'examTasks' => collect([]),
                'examTaskCompletions' => collect([]),
                'uniqueTaskCompletions' => collect([]),
                'total_exam_lessons' => 0,
                'total_practical_sessions' => 0,
                'generated_at' => now(),
            ];
        }
        
        // CRITICAL: Query fresh data to ensure latest task completion dates
        // Eager load ALL relationships needed exactly as specified
        // 1. licenseCategories with their tasks (master list)
        // 2. taskCompletions (actual completion records) with studentTask relationship
        $student = $query->with([
            'examTaskCompletions' => function ($q) {
                $q->with(['examTask', 'instructor:id,name'])->orderBy('date', 'asc')->orderBy('start_time', 'asc');
            },
            'taskCompletions.studentTask' => function ($q) {
                // CRITICAL: Load studentTask with license_category_id and task_name
                $q->select('id', 'student_id', 'license_category_id', 'task_name');
            },
            'taskCompletions.vehicle' => function ($q) {
                $q->select('id', 'vehicle_number', 'license_category', 'model');
            },
            'taskCompletions.instructor' => function ($q) {
                $q->select('id', 'name');
            },
            'licenseCategories.tasks' => function ($q) {
                // Eager load tasks for each category (master list from category_tasks table)
                $q->orderBy('order')->orderBy('id');
            },
            'branch',
            'user:id,name',
        ])->first();

        if (!$student) {
            return [
                'student' => null,
                'examTasks' => collect([]),
                'examTaskCompletions' => collect([]),
                'uniqueTaskCompletions' => collect([]),
                'total_exam_lessons' => 0,
                'total_practical_sessions' => 0,
                'generated_at' => now(),
            ];
        }
        
        // Get ALL exam tasks (master list) - show ALL tasks, fill data only for completed ones
        $allExamTasks = \App\Models\ExamTask::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get();
        
        // Map exam tasks with completion data - SHOW ALL TASKS (completed or not)
        $examTasksWithData = $allExamTasks->map(function ($examTask) use ($student) {
            // Find all completion sessions for this exam task
            $completions = $student->examTaskCompletions->where('exam_task_id', $examTask->id);
            
            if ($completions->isEmpty()) {
                // No completions - STILL SHOW THE TASK but with blank fields
                return [
                    'task_name' => $examTask->task_name,
                    'date' => '',
                    'start_time' => '',
                    'end_time' => '',
                    'instructor_name' => '',
                ];
            }
            
            // Use the first completion (earliest date/time)
            $completion = $completions->first();
            
            return [
                'task_name' => $examTask->task_name,
                'date' => $completion->date->format('Y-m-d'),
                'start_time' => $completion->start_time ?? '',
                'end_time' => $completion->end_time ?? '',
                'instructor_name' => $completion->instructor->name ?? '',
            ];
        });
        
        // CRITICAL: Ensure relationships are loaded even if not initially eager loaded
        // Force reload to ensure data is available in Blade template
        // Use fresh() to ensure latest task completion dates are loaded
        $student->refresh();
        $student->loadMissing([
            'licenseCategories.tasks',
            'taskCompletions.studentTask',
            'taskCompletions.vehicle',
            'taskCompletions.instructor',
        ]);
        
        // For preview, return limited data
        if ($preview) {
            return [
                'student' => [
                    'index_number' => $student->index_number,
                    'full_name' => $student->full_name,
                    'nic' => $student->nic,
                ],
                'examTaskCompletions' => $examTasksWithData->take(10),
                'generated_at' => now(),
            ];
        }
        
        // For PDF/Print, return full student model with all relationships loaded
        // The Blade template will access:
        // - $student->licenseCategories (with ->tasks relationship)
        // - $student->taskCompletions (with ->studentTask relationship)
        $student->load('branch');
        
        return [
            'student' => $student, // Full student model with all relationships
            'examTaskCompletions' => $examTasksWithData, // ALL exam tasks with completion data (completed or blank)
            'generated_at' => now(),
        ];
    }
}
