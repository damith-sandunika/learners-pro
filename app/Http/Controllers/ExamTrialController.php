<?php

namespace App\Http\Controllers;

use App\Actions\ExamTrial\RecordExamResultAction;
use App\Actions\ExamTrial\RecordTrialResultAction;
use App\Models\ExamAttempt;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ExamTrialController extends Controller
{
    public function __construct(
        private RecordExamResultAction $examAction,
        private RecordTrialResultAction $trialAction
    ) {}

    public function index(Request $request)
    {
        return redirect()->route('exam-trials.written', $request->only('date'));
    }

    public function written(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $date = $request->input('date', Carbon::today()->format('Y-m-d'));

        $activeStudents = Student::where('status', 'active')
            ->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->orderBy('full_name')
            ->get(['id', 'full_name', 'index_number', 'current_step']);

        $examStudents = Student::whereDate('exam_scheduled_date', $date)
            ->where('exam_status', '!=', 'Passed')
            ->whereIn('current_step', ['registration', 'written_exam', 'trial'])
            ->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->orderBy('full_name')
            ->get(['id', 'full_name', 'index_number', 'phone', 'exam_status', 'exam_attempt_number', 'written_exam_date', 'exam_scheduled_date', 'current_step']);

        $examHistory = ExamAttempt::with('student:id,full_name,index_number,phone')
            ->whereDate('exam_date', $date)
            ->whereHas('student', fn ($q) => $q->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q2) => $q2->where('branch_id', $user->branch_id)))
            ->latest()
            ->get();

        return Inertia::render('ExamTrial/Written', [
            'selectedDate' => $date,
            'activeStudents' => $activeStudents,
            'examStudents' => $examStudents,
            'examHistory' => $examHistory,
        ]);
    }

    public function practical(Request $request)
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $date = $request->input('date', Carbon::today()->format('Y-m-d'));

        $activeStudents = Student::where('status', 'active')
            ->where('exam_status', 'Passed')
            ->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->orderBy('full_name')
            ->get(['id', 'full_name', 'index_number', 'current_step']);

        $trialStudents = Student::with(['licenseCategories' => fn ($q) => $q->select(
            'license_categories.id',
            'license_categories.letter',
            'license_categories.name',
            'student_license_categories.status',
            'student_license_categories.retake_date',
            'student_license_categories.result_date'
        )])->where('exam_status', 'Passed')
            ->where(function ($q) use ($date) {
                $q->whereDate('trial_date', $date)
                  ->orWhereHas('licenseCategories', fn ($q2) => $q2->whereDate('student_license_categories.retake_date', $date));
            })->whereIn('current_step', ['written_exam', 'trial', 'license_issued'])
            ->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->orderBy('full_name')
            ->get();

        $failedTrialStudents = Student::with(['licenseCategories' => fn ($q) => $q->select(
            'license_categories.id',
            'license_categories.letter',
            'license_categories.name',
            'student_license_categories.status',
            'student_license_categories.retake_date'
        )])->where('status', 'active')
            ->where('exam_status', 'Passed')
            ->where(function ($q) {
                $q->where('trial_status', 'Failed')
                  ->orWhereHas('licenseCategories', fn ($q2) => $q2->where('student_license_categories.status', 'fail'));
            })
            ->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->orderBy('full_name')
            ->get(['id', 'full_name', 'index_number', 'phone', 'trial_status', 'trial_date', 'balance']);

        return Inertia::render('ExamTrial/Practical', [
            'selectedDate' => $date,
            'activeStudents' => $activeStudents,
            'trialStudents' => $trialStudents,
            'failedTrialStudents' => $failedTrialStudents,
        ]);
    }

    public function assignExam(Request $request)
    {
        $user = $this->authorizeAdmin();
        $request->validate([
            'date' => ['required', 'date'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['required', 'exists:students,id'],
        ]);

        Student::whereIn('id', $request->student_ids)
            ->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->update([
                'exam_scheduled_date' => $request->date,
                'written_exam_date' => $request->date,
                'exam_status' => 'Pending',
            ]);

        if (count($request->student_ids) === 1 && ($assignedStudent = Student::find($request->student_ids[0]))) {
            if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('written_exam_scheduled', $assignedStudent, ['date' => $request->date])) {
                session()->flash('pending_notification', $pending);
            }
        }

        return redirect()->back()->with('success', 'Exam dates assigned successfully.');
    }

    public function assignTrial(Request $request)
    {
        $user = $this->authorizeAdmin();
        $request->validate([
            'date' => ['required', 'date'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['required', 'exists:students,id'],
        ]);

        $students = Student::whereIn('id', $request->student_ids)
            ->where('exam_status', 'Passed')
            ->when(!$user->isSaasAdmin() && !$user->isOwner(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->get();

        foreach ($students as $student) {
            $student->update(['trial_date' => $request->date]);
            $failedCatIds = $student->licenseCategories()->wherePivot('status', 'fail')->pluck('license_categories.id');
            foreach ($failedCatIds as $catId) {
                $student->licenseCategories()->updateExistingPivot($catId, ['retake_date' => $request->date]);
            }
        }

        if ($students->count() === 1) {
            if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('trial_scheduled', $students->first(), ['date' => $request->date])) {
                session()->flash('pending_notification', $pending);
            }
        }

        return redirect()->back()->with('success', 'Trial dates assigned successfully.');
    }

    public function markExamResult(Request $request)
    {
        $this->authorizeAdminOrInstructor();
        $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'status' => ['required', 'string', 'in:Passed,Failed'],
            'date' => ['required', 'date'],
            'next_date' => ['nullable', 'date'],
        ]);

        $student = Student::findOrFail($request->student_id);
        DB::transaction(fn () => $this->examAction->execute($student, $request->status, $request->date, $request->input('next_date')));

        if ($request->status === 'Passed') {
            if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('written_exam_passed', $student, ['date' => $request->date])) {
                session()->flash('pending_notification', $pending);
            }
        }

        return redirect()->back()->with('success', 'Exam result marked successfully.');
    }

    public function markBulkExamResult(Request $request)
    {
        $this->authorizeAdminOrInstructor();
        $request->validate([
            'results' => ['required', 'array'],
            'results.*.student_id' => ['required', 'exists:students,id'],
            'results.*.status' => ['required', 'string', 'in:Passed,Failed,Pending'],
            'date' => ['required', 'date'],
        ]);

        DB::transaction(function () use ($request) {
            foreach ($request->results as $result) {
                if ($result['status'] !== 'Pending' && ($student = Student::find($result['student_id']))) {
                    $this->examAction->execute($student, $result['status'], $request->date);
                }
            }
        });

        return redirect()->back()->with('success', 'Bulk exam results marked successfully.');
    }

    public function markTrialResult(Request $request)
    {
        $this->authorizeAdminOrInstructor();
        $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'category_results' => ['required', 'array'],
            'category_results.*.category_id' => ['required', 'exists:license_categories,id'],
            'category_results.*.status' => ['required', 'in:pass,fail,pending'],
            'date' => ['required', 'date'],
        ]);

        $student = Student::findOrFail($request->student_id);
        if ($student->exam_status !== 'Passed') {
            return redirect()->back()->with('error', 'Student must pass the Written Exam before marking Practical Trial results.');
        }

        DB::transaction(fn () => $this->trialAction->execute($student, $request->category_results, $request->date));
        $student->refresh();
        if ($student->trial_status === 'Passed') {
            if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('trial_passed', $student, ['date' => $request->date])) {
                session()->flash('pending_notification', $pending);
            }
        }
        return redirect()->back()->with('success', 'Trial results marked successfully.');
    }

    public function markBulkTrialResult(Request $request)
    {
        $this->authorizeAdminOrInstructor();
        $request->validate([
            'results' => ['required', 'array'],
            'results.*.student_id' => ['required', 'exists:students,id'],
            'results.*.category_results' => ['required', 'array'],
            'results.*.category_results.*.category_id' => ['required', 'exists:license_categories,id'],
            'results.*.category_results.*.status' => ['required', 'in:pass,fail,pending'],
            'date' => ['required', 'date'],
        ]);

        $errors = [];
        DB::transaction(function () use ($request, &$errors) {
            foreach ($request->results as $result) {
                $student = Student::find($result['student_id']);
                if (!$student) {
                    continue;
                }
                if ($student->exam_status !== 'Passed') {
                    $errors[] = "{$student->full_name} has not passed the Written Exam";
                    continue;
                }
                $this->trialAction->execute($student, $result['category_results'], $request->date);
            }
        });

        if (!empty($errors)) {
            return redirect()->back()->with('warning', 'Some trial results could not be saved: ' . implode(', ', $errors));
        }
        return redirect()->back()->with('success', 'Bulk trial results marked successfully.');
    }

    private function authorizeAdmin()
    {
        $user = auth()->user();
        if (!$user || !$user->isAdmin()) {
            abort(403, 'Unauthorized.');
        }
        return $user;
    }

    private function authorizeAdminOrInstructor()
    {
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }
        return $user;
    }
}
