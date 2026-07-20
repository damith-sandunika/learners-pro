<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Student;
use App\Models\LicenseCategory;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ExamTrialController extends Controller
{
    /**
     * Display the Exam & Trial Dashboard.
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        // Selected date for viewing schedules (defaults to today)
        $date = $request->input('date', Carbon::today()->format('Y-m-d'));

        // Query active students (for assigning)
        $activeStudentsQuery = Student::where('status', 'active');
        if (!$user->isSaasAdmin()) {
            $activeStudentsQuery->where('branch_id', $user->branch_id);
        }
        $activeStudents = $activeStudentsQuery->get(['id', 'full_name', 'index_number', 'current_step']);

        // Exam Students scheduled for the selected date
        // Either written_exam_date is the date, or exam_scheduled_date is the date
        $examStudentsQuery = Student::where(function($q) use ($date) {
            $q->whereDate('written_exam_date', $date)
              ->orWhereDate('exam_scheduled_date', $date);
        })->whereIn('current_step', ['registration', 'written_exam']);
        
        if (!$user->isSaasAdmin()) {
            $examStudentsQuery->where('branch_id', $user->branch_id);
        }
        $examStudents = $examStudentsQuery->get(['id', 'full_name', 'index_number', 'phone', 'exam_status', 'written_exam_date', 'exam_scheduled_date']);

        // Trial Students scheduled for the selected date
        // Either trial_date is the date, or any of their license categories have retake_date as the date
        $trialStudentsQuery = Student::with(['licenseCategories' => function($q) {
            $q->select('license_categories.id', 'license_categories.letter', 'license_categories.name', 'student_license_categories.status', 'student_license_categories.retake_date');
        }])
        ->where(function($q) use ($date) {
            $q->whereDate('trial_date', $date)
              ->orWhereHas('licenseCategories', function($q2) use ($date) {
                  $q2->whereDate('student_license_categories.retake_date', $date);
              });
        })->whereIn('current_step', ['written_exam', 'trial', 'license_issued']); // Allow license_issued just in case they failed a retake

        if (!$user->isSaasAdmin()) {
            $trialStudentsQuery->where('branch_id', $user->branch_id);
        }
        $trialStudents = $trialStudentsQuery->get();

        return Inertia::render('ExamTrial/Index', [
            'selectedDate' => $date,
            'activeStudents' => $activeStudents,
            'examStudents' => $examStudents,
            'trialStudents' => $trialStudents,
        ]);
    }

    /**
     * Assign Bulk Exams.
     */
    public function assignExam(Request $request)
    {
        $user = auth()->user();
        if (!$user || !$user->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        $request->validate([
            'date' => ['required', 'date'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['required', 'exists:students,id'],
        ]);

        Student::whereIn('id', $request->student_ids)
            ->when(!$user->isSaasAdmin(), function($q) use ($user) {
                $q->where('branch_id', $user->branch_id);
            })
            ->update([
                'exam_scheduled_date' => $request->date,
                // optionally update written_exam_date as well so it shows on calendar easily
                'written_exam_date' => $request->date,
            ]);

        return redirect()->back()->with('success', 'Exam dates assigned successfully.');
    }

    /**
     * Assign Bulk Trials.
     */
    public function assignTrial(Request $request)
    {
        $user = auth()->user();
        if (!$user || !$user->isAdmin()) {
            abort(403, 'Unauthorized.');
        }

        $request->validate([
            'date' => ['required', 'date'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['required', 'exists:students,id'],
        ]);

        Student::whereIn('id', $request->student_ids)
            ->when(!$user->isSaasAdmin(), function($q) use ($user) {
                $q->where('branch_id', $user->branch_id);
            })
            ->update([
                'trial_date' => $request->date,
            ]);

        return redirect()->back()->with('success', 'Trial dates assigned successfully.');
    }

    /**
     * Mark Exam Result.
     */
    public function markExamResult(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'status' => ['required', 'string', 'in:Passed,Failed'],
            'date' => ['required', 'date'],
        ]);

        $student = Student::findOrFail($request->student_id);
        
        DB::transaction(function() use ($request, $student) {
            $newStatus = $request->status;
            
            if ($newStatus === 'Passed') {
                $student->exam_status = 'Passed';
                if (!$student->written_exam_date) {
                    $student->written_exam_date = $request->date;
                }
                
                // Attempt record
                $attemptNumber = $student->examAttempts()->count() + 1;
                \App\Models\ExamAttempt::create([
                    'student_id' => $student->id,
                    'exam_date' => $request->date,
                    'status' => 'Passed',
                    'attempt_number' => $attemptNumber,
                ]);
                
                $student->exam_scheduled_date = null;
                
                if ($student->current_step === 'written_exam') {
                    $student->current_step = 'trial';
                }
            } elseif ($newStatus === 'Failed') {
                $student->exam_status = 'Failed';
                
                $attemptNumber = $student->examAttempts()->count() + 1;
                \App\Models\ExamAttempt::create([
                    'student_id' => $student->id,
                    'exam_date' => $request->date,
                    'status' => 'Failed',
                    'attempt_number' => $attemptNumber,
                ]);
                
                $student->exam_scheduled_date = null;
            }
            
            $student->save();
        });

        return redirect()->back()->with('success', 'Exam result marked successfully.');
    }

    /**
     * Mark Bulk Exam Results.
     */
    public function markBulkExamResult(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $request->validate([
            'results' => ['required', 'array'],
            'results.*.student_id' => ['required', 'exists:students,id'],
            'results.*.status' => ['required', 'string', 'in:Passed,Failed,Pending'],
            'date' => ['required', 'date'],
        ]);

        DB::transaction(function() use ($request) {
            foreach ($request->results as $result) {
                if ($result['status'] === 'Pending') {
                    continue;
                }
                
                $student = Student::find($result['student_id']);
                if (!$student) continue;

                $newStatus = $result['status'];
                
                if ($newStatus === 'Passed') {
                    $student->exam_status = 'Passed';
                    if (!$student->written_exam_date) {
                        $student->written_exam_date = $request->date;
                    }
                    
                    // Attempt record
                    $attemptNumber = $student->examAttempts()->count() + 1;
                    \App\Models\ExamAttempt::create([
                        'student_id' => $student->id,
                        'exam_date' => $request->date,
                        'status' => 'Passed',
                        'attempt_number' => $attemptNumber,
                    ]);
                    
                    $student->exam_scheduled_date = null;
                    
                    if ($student->current_step === 'written_exam') {
                        $student->current_step = 'trial';
                    }
                } elseif ($newStatus === 'Failed') {
                    $student->exam_status = 'Failed';
                    
                    $attemptNumber = $student->examAttempts()->count() + 1;
                    \App\Models\ExamAttempt::create([
                        'student_id' => $student->id,
                        'exam_date' => $request->date,
                        'status' => 'Failed',
                        'attempt_number' => $attemptNumber,
                    ]);
                    
                    $student->exam_scheduled_date = null;
                }
                
                $student->save();
            }
        });

        return redirect()->back()->with('success', 'Bulk exam results marked successfully.');
    }

    /**
     * Mark Trial Result.
     */
    public function markTrialResult(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'category_results' => ['required', 'array'],
            'category_results.*.category_id' => ['required', 'exists:license_categories,id'],
            'category_results.*.status' => ['required', 'in:pass,fail,pending'],
            'date' => ['required', 'date'],
        ]);

        $student = Student::findOrFail($request->student_id);

        if ($student->balance > 0) {
            return redirect()->back()->with('error', 'Full payment required. You must clear the outstanding balance of LKR ' . number_format($student->balance, 2) . ' before marking trial results.');
        }

        DB::transaction(function() use ($request, $student) {
            foreach ($request->category_results as $catResult) {
                $categoryId = $catResult['category_id'];
                $status = $catResult['status'];
                
                if ($status === 'pending') {
                    continue; // No change
                }
                
                $pivotData = [
                    'status' => $status,
                    'result_date' => $request->date,
                ];
                
                if ($status === 'pass') {
                    $pivotData['retake_date'] = null;
                }
                
                $student->licenseCategories()->updateExistingPivot($categoryId, $pivotData);
            }
            
            // Check if all categories are passed
            $allCategoriesPassed = $student->licenseCategories()
                ->wherePivot('status', 'pass')
                ->count() === $student->licenseCategories()->count() && $student->licenseCategories()->count() > 0;

            if ($allCategoriesPassed && $student->current_step === 'trial') {
                $student->current_step = 'license_issued';
                $student->trial_status = 'Passed';
                $student->save();
            } elseif (!$allCategoriesPassed && $student->current_step === 'license_issued') {
                $student->current_step = 'trial';
                $student->trial_status = 'Failed';
                $student->save();
            } elseif (!$allCategoriesPassed) {
                // Determine if any are failed
                $anyFailed = $student->licenseCategories()->wherePivot('status', 'fail')->count() > 0;
                if ($anyFailed) {
                    $student->trial_status = 'Failed';
                }
                $student->save();
            }
        });

        return redirect()->back()->with('success', 'Trial results marked successfully.');
    }

    /**
     * Mark Bulk Trial Results.
     */
    public function markBulkTrialResult(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $request->validate([
            'results' => ['required', 'array'],
            'results.*.student_id' => ['required', 'exists:students,id'],
            'results.*.category_results' => ['required', 'array'],
            'results.*.category_results.*.category_id' => ['required', 'exists:license_categories,id'],
            'results.*.category_results.*.status' => ['required', 'in:pass,fail,pending'],
            'date' => ['required', 'date'],
        ]);

        $errors = [];

        DB::transaction(function() use ($request, &$errors) {
            foreach ($request->results as $result) {
                $student = Student::find($result['student_id']);
                if (!$student) continue;
                
                if ($student->balance > 0) {
                    $errors[] = "{$student->full_name} has outstanding balance of LKR " . number_format($student->balance, 2);
                    continue;
                }

                foreach ($result['category_results'] as $catResult) {
                    $categoryId = $catResult['category_id'];
                    $status = $catResult['status'];
                    
                    if ($status === 'pending') {
                        continue; // No change
                    }
                    
                    $pivotData = [
                        'status' => $status,
                        'result_date' => $request->date,
                    ];
                    
                    if ($status === 'pass') {
                        $pivotData['retake_date'] = null;
                    }
                    
                    $student->licenseCategories()->updateExistingPivot($categoryId, $pivotData);
                }
                
                // Check if all categories are passed
                $allCategoriesPassed = $student->licenseCategories()
                    ->wherePivot('status', 'pass')
                    ->count() === $student->licenseCategories()->count() && $student->licenseCategories()->count() > 0;

                if ($allCategoriesPassed && $student->current_step === 'trial') {
                    $student->current_step = 'license_issued';
                    $student->trial_status = 'Passed';
                    $student->save();
                } elseif (!$allCategoriesPassed && $student->current_step === 'license_issued') {
                    $student->current_step = 'trial';
                    $student->trial_status = 'Failed';
                    $student->save();
                } elseif (!$allCategoriesPassed) {
                    // Determine if any are failed
                    $anyFailed = $student->licenseCategories()->wherePivot('status', 'fail')->count() > 0;
                    if ($anyFailed) {
                        $student->trial_status = 'Failed';
                    }
                    $student->save();
                }
            }
        });

        if (count($errors) > 0) {
            return redirect()->back()->with('error', 'Some trials could not be marked: ' . implode(', ', $errors));
        }

        return redirect()->back()->with('success', 'Bulk trial results marked successfully.');
    }
}
