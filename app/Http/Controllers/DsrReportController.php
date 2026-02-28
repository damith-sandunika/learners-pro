<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Branch;
use App\Models\ExamAttempt;
use App\Models\LicenseCategory;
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
    public function downloadDsr01(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-01']));
    }

    /**
     * Generate DSR-02 PDF report (Individual Training Logbook).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr02(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-02']));
    }

    /**
     * Generate DSR-03 PDF report (Training Attendance Report).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr03(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-03']));
    }

    /**
     * Generate DSR-04 PDF report (Exam Performance Report).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr04(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-04']));
    }

    /**
     * Generate DSR-05 PDF report (License Category Performance Report).
     * 
     * @param Request $request
     * @return Response
     */
    public function downloadDsr05(Request $request)
    {
        return redirect()->route('dsr-reports.print', array_merge($request->all(), ['type' => 'dsr-05']));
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
        // If branch_id is provided, check if user has permission
        if ($branchId && !$user->isSuperAdmin() && $branchId != $user->branch_id) {
            abort(403, 'You do not have permission to access reports for this branch.');
        }
        
        // If no branch_id provided and not super admin, default to user's branch
        if (!$branchId && !$user->isSuperAdmin()) {
            $branchId = $user->branch_id;
        }

        $data = [];
        $viewName = '';

        switch ($type) {
            case 'dsr-01':
                // Only apply date defaults if no search filters (index_number, nic) are provided
                $indexNumber = $request->query('index_number');
                $nic = $request->query('nic');
                
                $dateFrom = $request->query('date_from') ?: $request->query('start_date');
                $dateTo = $request->query('date_to') ?: $request->query('end_date');
                
                if (!$dateFrom && !$dateTo && !$indexNumber && !$nic) {
                    $dateFrom = now()->startOfMonth()->toDateString();
                    $dateTo = now()->endOfMonth()->toDateString();
                }

                $filters = [
                    'branch_id' => $branchId,
                    'date_from' => $dateFrom,
                    'date_to' => $dateTo,
                    'index_number' => $indexNumber,
                    'nic' => $nic,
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
                
                if (!$dateFrom && !$dateTo) {
                    $dateFrom = now()->startOfMonth()->toDateString();
                    $dateTo = now()->endOfMonth()->toDateString();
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

        if (!empty($filters['index_number'])) {
            $query->where('index_number', 'like', '%' . $filters['index_number'] . '%');
        }

        if (!empty($filters['nic'])) {
            $query->where('nic', 'like', '%' . $filters['nic'] . '%');
        }

        $students = $query->with([
            'licenseCategories',
            'examAttempts' => fn ($q) => $q->orderBy('exam_date', 'asc'),
        ])->orderBy('admission_date', 'desc')->get();

        if ($preview) {
            $students = $students->take(10)->values();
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
                'date' => $student->admission_date ? Carbon::parse($student->admission_date)->format('Y-m-d') : '-',
                'index_number' => $student->index_number ?? '-',
                'full_name' => $student->full_name ?? '-',
                'name' => $student->full_name ?? '-',
                'address' => $student->address ?? '-',
                'nic' => $student->nic ?? '-',
                'id_number' => $student->nic ?? '-',
                'birthday' => $student->date_of_birth ? Carbon::parse($student->date_of_birth)->format('Y-m-d') : '-',
                'vehicle_category' => $categoryLetters,
                'vehicle_categories' => $categoryLetters,
                'medical_report_number' => $student->medical_report_number ?? '-',
                'bc_number' => $student->bc_number ?? '-',
                'exam_date' => $examDate,
                'training_period' => (int) ($student->training_time_period ?? 0),
                'trial_date' => $trialDate,
                'trial_result' => $finalStatus,
                'final_status' => $finalStatus,
                'license_number' => $student->license_number ?? '-',
                'license_date' => $student->license_issued_date ? Carbon::parse($student->license_issued_date)->format('Y-m-d') : '-',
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
        $sessions = $query->with(['student'])->get();
        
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
            ->with(['student']);
        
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
        
        $student = $query->with([
            'examTaskCompletions' => function ($q) {
                $q->with(['examTask', 'instructor:id,name'])->orderBy('date', 'asc')->orderBy('start_time', 'asc');
            },
            'tasks.completedBy' => function ($q) {
                $q->select('id', 'name');
            },
            'taskCompletions.studentTask' => function ($q) {
                $q->select('id', 'student_id', 'license_category_id', 'task_name');
            },
            'taskCompletions.vehicle' => function ($q) {
                $q->select('id', 'vehicle_number', 'license_category', 'model');
            },
            'taskCompletions.instructor' => function ($q) {
                $q->select('id', 'name');
            },
            'licenseCategories.tasks' => function ($q) {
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
        
        // Get ALL active exam tasks
        $allExamTasks = \App\Models\ExamTask::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get();
        
        // Map exam tasks with completion data
        $examTasksWithData = $allExamTasks->map(function ($examTask) use ($student) {
            $completions = $student->examTaskCompletions->where('exam_task_id', $examTask->id);
            $completion = $completions->first();
            
            return [
                'task_name' => $examTask->task_name,
                'date' => $completion ? $completion->date->format('Y-m-d') : '',
                'start_time' => $completion->start_time ?? '',
                'end_time' => $completion->end_time ?? '',
                'instructor_name' => $completion->instructor->name ?? '',
            ];
        });

        // Practical tasks grouped by license category
        $practicalTasksByCategory = [];
        foreach ($student->licenseCategories as $category) {
            // Get all tasks for this category from the master list
            $categoryTasks = $category->tasks;
            
            $tasksWithData = $categoryTasks->map(function ($catTask) use ($student, $category) {
                // PRIMARY: Check StudentTasks (simple completion status)
                // This handles cases where instructors mark "Done" without a specific session record
                $studentTask = $student->tasks->first(function ($task) use ($catTask, $category) {
                    return $task->task_name === $catTask->task_name && 
                           $task->license_category_id === $category->id;
                });

                if ($studentTask && $studentTask->is_completed) {
                     return [
                        'task_name' => $catTask->task_name,
                        'date' => $studentTask->completed_at ? $studentTask->completed_at->format('Y-m-d') : '-',
                        'start_time' => '', // Not applicable for simple task completion
                        'end_time' => '',
                        'instructor_name' => $studentTask->completedBy ? $studentTask->completedBy->name : '-',
                     ];
                }

                // SECONDARY: Check taskCompletions (legacy/session based)
                $completion = $student->taskCompletions->filter(function ($comp) use ($catTask, $category) {
                    return $comp->studentTask 
                        && $comp->studentTask->task_name === $catTask->task_name
                        && $comp->studentTask->license_category_id === $category->id;
                })->first();

                return [
                    'task_name' => $catTask->task_name,
                    'date' => $completion && $completion->date ? $completion->date->format('Y-m-d') : '',
                    'instructor_name' => $completion && $completion->instructor ? $completion->instructor->name : '',
                ];
            });

            $practicalTasksByCategory[] = [
                'category_name' => $category->name . ' (' . $category->letter . ')',
                'tasks' => $tasksWithData
            ];
        }
        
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
        
        $student->load('branch');
        
        return [
            'student' => $student,
            'examTaskCompletions' => $examTasksWithData,
            'practicalTasksByCategory' => $practicalTasksByCategory,
            'generated_at' => now(),
        ];
    }
}
