<?php

namespace App\Http\Controllers;

use App\Actions\ExamTrial\RecordExamResultAction;
use App\Actions\ExamTrial\RecordTrialResultAction;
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
        $user = auth()->user();
        if (!$user || (!$user->isAdmin() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $date = $request->input('date', Carbon::today()->format('Y-m-d'));

        $activeStudents = Student::where('status', 'active')
            ->when(!$user->isSaasAdmin(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->get(['id', 'full_name', 'index_number', 'current_step']);

        $examStudents = Student::where(function ($q) use ($date) {
            $q->whereDate('written_exam_date', $date)->orWhereDate('exam_scheduled_date', $date);
        })->whereIn('current_step', ['registration', 'written_exam'])
            ->when(!$user->isSaasAdmin(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->get(['id', 'full_name', 'index_number', 'phone', 'exam_status', 'written_exam_date', 'exam_scheduled_date']);

        $trialStudents = Student::with(['licenseCategories' => fn ($q) => $q->select(
            'license_categories.id',
            'license_categories.letter',
            'license_categories.name',
            'student_license_categories.status',
            'student_license_categories.retake_date'
        )])->where(function ($q) use ($date) {
            $q->whereDate('trial_date', $date)
              ->orWhereHas('licenseCategories', fn ($q2) => $q2->whereDate('student_license_categories.retake_date', $date));
        })->whereIn('current_step', ['written_exam', 'trial', 'license_issued'])
            ->when(!$user->isSaasAdmin(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->get();

        return Inertia::render('ExamTrial/Index', [
            'selectedDate' => $date,
            'activeStudents' => $activeStudents,
            'examStudents' => $examStudents,
            'trialStudents' => $trialStudents,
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
            ->when(!$user->isSaasAdmin(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->update(['exam_scheduled_date' => $request->date, 'written_exam_date' => $request->date]);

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

        Student::whereIn('id', $request->student_ids)
            ->when(!$user->isSaasAdmin(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->update(['trial_date' => $request->date]);

        return redirect()->back()->with('success', 'Trial dates assigned successfully.');
    }

    public function markExamResult(Request $request)
    {
        $this->authorizeAdminOrInstructor();
        $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'status' => ['required', 'string', 'in:Passed,Failed'],
            'date' => ['required', 'date'],
        ]);

        $student = Student::findOrFail($request->student_id);
        DB::transaction(fn () => $this->examAction->execute($student, $request->status, $request->date));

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
        if ($student->balance > 0) {
            return redirect()->back()->with('error', 'Full payment required. You must clear the outstanding balance of LKR ' . number_format($student->balance, 2) . ' before marking trial results.');
        }

        DB::transaction(fn () => $this->trialAction->execute($student, $request->category_results, $request->date));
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
                if ($student->balance > 0) {
                    $errors[] = "{$student->full_name} has outstanding balance of LKR " . number_format($student->balance, 2);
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
