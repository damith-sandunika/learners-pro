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
            ->setPaper('a4', 'landscape');
        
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
     * Get DSR-01 data.
     * 
     * @param array $filters
     * @param bool $preview
     * @return array
     */
    private function getDsr01Data(array $filters, bool $preview = false): array
    {
        $user = auth()->user();
        
        $query = Student::query();
        
        // Apply branch filter
        if ($filters['branch_id']) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            // For non-super admins, use their branch
            $query->where('branch_id', $user->branch_id);
        }
        
        // Filter by date range (registration date or trial date within range)
        if ($filters['date_from'] && $filters['date_to']) {
            $query->where(function ($q) use ($filters) {
                $q->whereBetween('admission_date', [$filters['date_from'], $filters['date_to']])
                  ->orWhereBetween('trial_date', [$filters['date_from'], $filters['date_to']]);
            });
        }
        
        // Limit for preview
        if ($preview) {
            $students = $query->orderBy('admission_date', 'desc')->limit(10)->get();
        } else {
            $students = $query->orderBy('admission_date', 'desc')->get();
        }
        
        // Format data for table
        $tableData = $students->map(function ($student) {
            return [
                'date' => $student->admission_date ? Carbon::parse($student->admission_date)->format('Y-m-d') : '-',
                'index_number' => $student->index_number ?? '-',
                'student_info' => [
                    'name' => $student->full_name ?? '-',
                    'address' => $student->address ?? '-',
                    'nic' => $student->nic ?? '-',
                ],
                'birthday' => $student->date_of_birth ? Carbon::parse($student->date_of_birth)->format('Y-m-d') : '-',
                'vehicle_category' => $student->license_category ?? '-',
                'medical_report_number' => $student->medical_report_number ?? '-',
                'license_number' => $student->license_number ?? '-',
                'license_date' => $student->license_issued_date ? Carbon::parse($student->license_issued_date)->format('Y-m-d') : '-',
                'bc_number' => $student->bc_number ?? '-',
                'exam_date' => $student->written_exam_date ? Carbon::parse($student->written_exam_date)->format('Y-m-d') : '-',
                'training_period' => $student->training_time_period ?? 0,
                'trial_date' => $student->trial_date ? Carbon::parse($student->trial_date)->format('Y-m-d') : '-',
                'trial_result' => $student->trial_status ?? 'Pending',
            ];
        });
        
        // Get branch info
        $branch = null;
        if ($filters['branch_id']) {
            $branch = Branch::find($filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $branch = $user->branch;
        }
        
        return [
            'students' => $tableData,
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
        
        $sessions = $query->with([
            'student:id,full_name,index_number',
        ])->get();
        
        // Get branch info
        $branch = null;
        if ($filters['branch_id']) {
            $branch = Branch::find($filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $branch = Branch::find($user->branch_id);
        }
        
        // Format data for table - Only 3 columns: Date, Index Number, Student Name
        $tableData = [];
        foreach ($sessions as $session) {
            $tableData[] = [
                'date' => $session->session_date->format('Y-m-d'),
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
        
        $examAttempts = $query->get();
        
        // Filter out attempts without valid students and calculate statistics
        $validAttempts = $examAttempts->filter(function ($attempt) {
            return $attempt->student !== null;
        });
        
        $totalCandidates = $validAttempts->count();
        $passCount = $validAttempts->where('status', 'Passed')->count();
        $failCount = $validAttempts->where('status', 'Failed')->count();
        $passPercentage = $totalCandidates > 0 ? round(($passCount / $totalCandidates) * 100, 2) : 0;
        $failPercentage = $totalCandidates > 0 ? round(($failCount / $totalCandidates) * 100, 2) : 0;
        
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
     * Get DSR-05 data (License Category Performance Report).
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
        
        // Query students with trial results on the specified date
        // Using student_license_categories pivot table
        $query = Student::whereHas('licenseCategories', function ($q) use ($filters) {
            $q->whereDate('student_license_categories.result_date', $filters['trial_date'])
              ->whereIn('student_license_categories.status', ['pass', 'fail']);
        });
        
        // Apply branch filter
        if ($filters['branch_id']) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }
        
        $students = $query->with(['licenseCategories' => function ($q) use ($filters) {
            $q->whereDate('student_license_categories.result_date', $filters['trial_date'])
              ->whereIn('student_license_categories.status', ['pass', 'fail']);
        }])->get();
        
        // Format data for table
        $tableData = [];
        foreach ($students as $student) {
            $passedCategories = [];
            $failedCategories = [];
            
            foreach ($student->licenseCategories as $category) {
                if ($category->pivot->result_date == $filters['trial_date']) {
                    if ($category->pivot->status === 'pass') {
                        $passedCategories[] = $category->letter;
                    } elseif ($category->pivot->status === 'fail') {
                        $failedCategories[] = $category->letter;
                    }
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
        
        // Limit for preview
        if ($preview) {
            $tableData = array_slice($tableData, 0, 10);
        }
        
        // Calculate summary statistics by category
        $allCategories = LicenseCategory::orderBy('letter')->get();
        $summary = [];
        
        foreach ($allCategories as $category) {
            $categoryQuery = Student::whereHas('licenseCategories', function ($q) use ($filters, $category) {
                $q->where('license_categories.id', $category->id)
                  ->whereDate('student_license_categories.result_date', $filters['trial_date'])
                  ->whereIn('student_license_categories.status', ['pass', 'fail']);
            });
            
            if ($filters['branch_id']) {
                $categoryQuery->where('branch_id', $filters['branch_id']);
            } elseif (!$user->isSuperAdmin()) {
                $categoryQuery->where('branch_id', $user->branch_id);
            }
            
            $categoryStudents = $categoryQuery->with(['licenseCategories' => function ($q) use ($filters, $category) {
                $q->where('license_categories.id', $category->id)
                  ->whereDate('student_license_categories.result_date', $filters['trial_date'])
                  ->whereIn('student_license_categories.status', ['pass', 'fail']);
            }])->get();
            
            $passCount = 0;
            $failCount = 0;
            
            foreach ($categoryStudents as $student) {
                $categoryRelation = $student->licenseCategories->firstWhere('id', $category->id);
                if ($categoryRelation && $categoryRelation->pivot->result_date == $filters['trial_date']) {
                    if ($categoryRelation->pivot->status === 'pass') {
                        $passCount++;
                    } elseif ($categoryRelation->pivot->status === 'fail') {
                        $failCount++;
                    }
                }
            }
            
            $total = $passCount + $failCount;
            $passPercentage = $total > 0 ? round(($passCount / $total) * 100, 2) : 0;
            $failPercentage = $total > 0 ? round(($failCount / $total) * 100, 2) : 0;
            
            if ($total > 0) {
                $summary[] = [
                    'category_code' => $category->letter,
                    'category_name' => $category->name,
                    'pass_count' => $passCount,
                    'pass_percentage' => $passPercentage,
                    'fail_count' => $failCount,
                    'fail_percentage' => $failPercentage,
                    'total' => $total,
                ];
            }
        }
        
        // Get branch info
        $branch = null;
        if ($filters['branch_id']) {
            $branch = Branch::find($filters['branch_id']);
        } elseif (!$user->isSuperAdmin()) {
            $branch = $user->branch;
        }
        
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
                'examTaskCompletions' => collect([]),
                'taskCompletions' => collect([]),
                'total_exam_lessons' => 0,
                'total_practical_sessions' => 0,
                'generated_at' => now(),
            ];
        }
        
        $student = $query->with([
            'examTaskCompletions' => function ($q) {
                $q->with(['examTask', 'instructor:id,name'])->orderBy('date', 'asc')->orderBy('start_time', 'asc');
            },
            'taskCompletions' => function ($q) {
                $q->with(['studentTask', 'vehicle:id,vehicle_number,license_category,model', 'instructor:id,name'])->orderBy('date', 'asc')->orderBy('start_time', 'asc');
            },
            'branch',
            'user:id,name',
        ])->first();
        
        if (!$student) {
            return [
                'student' => null,
                'examTaskCompletions' => collect([]),
                'taskCompletions' => collect([]),
                'total_exam_lessons' => 0,
                'total_practical_sessions' => 0,
                'generated_at' => now(),
            ];
        }
        
        // For preview, return simplified data
        if ($preview) {
            return [
                'student' => [
                    'index_number' => $student->index_number,
                    'full_name' => $student->full_name,
                    'nic' => $student->nic,
                ],
                'examTaskCompletions' => $student->examTaskCompletions->take(10)->map(function ($completion) {
                    return [
                        'date' => $completion->date->format('Y-m-d'),
                        'lesson_title' => $completion->examTask->task_name ?? '-',
                        'start_time' => $completion->start_time,
                        'end_time' => $completion->end_time,
                        'instructor_name' => $completion->instructor->name ?? '-',
                    ];
                }),
                'taskCompletions' => $student->taskCompletions->take(10)->map(function ($completion) {
                    return [
                        'task_name' => $completion->studentTask->task_name ?? '-',
                        'date' => $completion->date->format('Y-m-d'),
                        'start_time' => $completion->start_time,
                        'end_time' => $completion->end_time,
                        'vehicle_info' => $completion->vehicle 
                            ? ($completion->vehicle->license_category ?? '-') . ' - ' . ($completion->vehicle->vehicle_number ?? '-')
                            : '-',
                        'driven_km' => number_format($completion->driven_km ?? 0, 2),
                        'instructor_name' => $completion->instructor->name ?? '-',
                    ];
                }),
                'total_exam_lessons' => $student->examTaskCompletions->count(),
                'total_practical_sessions' => $student->taskCompletions->count(),
                'generated_at' => now(),
            ];
        }
        
        // For PDF, return full data with student model (with branch relationship loaded)
        $student->load('branch');
        
        return [
            'student' => $student,
            'examTaskCompletions' => $student->examTaskCompletions,
            'taskCompletions' => $student->taskCompletions,
            'generated_at' => now(),
        ];
    }
}
