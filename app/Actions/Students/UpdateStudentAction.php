<?php

namespace App\Actions\Students;

use App\Models\ChangeLog;
use App\Models\ExamAttempt;
use App\Models\Student;
use App\Models\User;
use App\Services\StudentService;
use App\UserRole;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UpdateStudentAction
{
    public function __construct(
        private StudentService $studentService,
        private UpdateStudentDocumentsAction $documentsAction
    ) {}

    public function execute(Request $request, Student $student): RedirectResponse
    {
        $this->documentsAction->handleUploadsAndVerification($request, $student);
        $this->handleExamStatus($request, $student);

        if ($request->has('trial_status')) {
            $student->trial_status = $request->input('trial_status');
            $student->save();
        }

        $this->documentsAction->handleArchiving($request, $student);

        if ($request->has('generate_credentials')) {
            return $this->generateCredentials($student);
        }

        if ($request->has('current_step')) {
            return $this->handleStepProgression($request, $student);
        }

        if ($request->has('training_time_period')) {
            $request->validate(['training_time_period' => ['required', 'integer', 'min:0']]);
            $student->training_time_period = $request->input('training_time_period');
            $student->save();
            return redirect()->back()->with('success', 'Training time period updated successfully.');
        }

        if ($request->has('license_categories')) {
            $request->validate([
                'license_categories' => ['nullable', 'array'],
                'license_categories.*' => ['integer', 'exists:license_categories,id'],
            ]);
            $student->licenseCategories()->sync($request->input('license_categories', []));
        }

        if ($this->hasRegularFields($request)) {
            $errorRedirect = $this->updateRegularFields($request, $student);
            if ($errorRedirect) {
                return $errorRedirect;
            }
            if ($request->boolean('stay_on_tab')) {
                return redirect()->back()->with('success', 'Student registration details updated successfully.');
            }
        }

        return redirect()
            ->route('students.show', $student->id)
            ->with('success', 'Student updated successfully.');
    }

    private function handleExamStatus(Request $request, Student $student): void
    {
        if (!$request->has('exam_status')) {
            return;
        }

        $request->validate(['exam_status' => ['required', 'string', 'in:Pending,Passed,Failed']]);
        $newStatus = $request->input('exam_status');
        if ($newStatus === $student->exam_status) {
            return;
        }

        $recordedBy = auth()->user()?->name ?? 'System';
        $examDate = $student->exam_scheduled_date
            ? Carbon::parse($student->exam_scheduled_date)->toDateString()
            : now()->toDateString();

        $student->exam_status = $newStatus;
        if ($newStatus === 'Passed') {
            $student->written_exam_date ??= $examDate;
            $attemptNo = $student->examAttempts()->count() + 1;
            ExamAttempt::create([
                'student_id' => $student->id,
                'exam_date' => $examDate,
                'status' => 'Passed',
                'attempt_number' => $attemptNo,
                'notes' => "Recorded by {$recordedBy}",
            ]);
            $student->exam_attempt_number = $student->examAttempts()->count();
            $student->exam_scheduled_date = null;

            if ($student->current_step === 'written_exam') {
                $student->current_step = 'trial';
            }
        } elseif ($newStatus === 'Failed') {
            $attemptNo = $student->examAttempts()->count() + 1;
            ExamAttempt::create([
                'student_id' => $student->id,
                'exam_date' => $examDate,
                'status' => 'Failed',
                'attempt_number' => $attemptNo,
                'notes' => "Recorded by {$recordedBy}",
            ]);
            $student->exam_attempt_number = $student->examAttempts()->count();
            $student->exam_scheduled_date = null;
        }

        if (in_array($newStatus, ['Passed', 'Failed'], true)) {
            ChangeLog::record(
                $student->branch_id,
                'exam_results',
                $student->id,
                trim(($student->index_number ? $student->index_number . ' - ' : '') . $student->full_name),
                strtolower($newStatus),
                "Written Exam marked {$newStatus}",
                null,
                [
                    'type' => 'Written Exam',
                    'attempt' => $student->exam_attempt_number,
                    'status' => $newStatus,
                    'date' => $examDate,
                    'recorded_by' => $recordedBy,
                ]
            );
        }

        $student->save();

        if ($newStatus === 'Passed') {
            if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('written_exam_passed', $student, ['date' => $examDate])) {
                session()->flash('pending_notification', $pending);
            }
        }
    }

    private function generateCredentials(Student $student): RedirectResponse
    {
        $username = 'STU' . str_pad((string) $student->id, 6, '0', STR_PAD_LEFT);
        $password = strtoupper(bin2hex(random_bytes(4)));

        $student->username = $username;
        $student->password = Hash::make($password);
        $student->raw_password = encrypt($password);
        $student->credentials_generated_at = now();
        $student->save();

        if ($student->email) {
            $user = User::where('email', $student->email)->first();
            if (!$user) {
                User::create([
                    'name' => $student->full_name,
                    'email' => $student->email,
                    'password' => Hash::make($password),
                    'role' => UserRole::STUDENT->value,
                    'branch_id' => $student->branch_id,
                ]);
            } else {
                $user->password = Hash::make($password);
                $user->save();
            }
        }

        return redirect()
            ->route('students.show', $student->id)
            ->with('success', 'Credentials generated successfully.')
            ->with('generated_username', $username)
            ->with('generated_password', $password)
            ->with('generated_email', $student->email);
    }

    private function handleStepProgression(Request $request, Student $student): RedirectResponse
    {
        $request->validate([
            'current_step' => ['required', 'string', 'in:registration,written_exam,trial,license_issued'],
        ]);

        $nextStep = $request->input('current_step');
        if (!$student->canProceedToStep($nextStep)) {
            return redirect()->back()->with('error', 'Cannot proceed to this step. Please complete the previous step requirements.');
        }

        $student->current_step = $nextStep;
        if ($nextStep === 'written_exam' && !$student->written_exam_date) {
            $student->written_exam_date = now();
        } elseif ($nextStep === 'trial') {
            $student->exam_status = 'Passed';
            $student->trial_date ??= now();
        } elseif ($nextStep === 'license_issued' && !$student->license_issued_date) {
            $student->license_issued_date = now();
            $student->exam_status = 'Passed';
        }

        $student->save();
        if ($nextStep === 'license_issued') {
            if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('license_issued', $student, ['date' => now()->toDateString()])) {
                session()->flash('pending_notification', $pending);
            }
        }
        return redirect()->route('students.show', $student->id)->with('success', 'Student progress updated successfully.');
    }

    private function hasRegularFields(Request $request): bool
    {
        return $request->hasAny([
            'full_name', 'nic', 'phone', 'email', 'address', 'date_of_birth',
            'license_category', 'package_price', 'admission_date', 'status',
            'medical_date', 'written_exam_date', 'trial_date', 'exam_scheduled_date',
            'license_pickup_date', 'medical_completed', 'application_submitted',
            'index_number', 'medical_report_number', 'bc_number', 'license_number',
            'license_issued_date',
        ]);
    }

    private function updateRegularFields(Request $request, Student $student): ?RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['sometimes', 'required', 'string', 'max:191'],
            'nic' => ['sometimes', 'nullable', 'string', 'max:50', 'unique:students,nic,' . $student->id],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'address' => ['sometimes', 'nullable', 'string'],
            'date_of_birth' => ['sometimes', 'nullable', 'date'],
            'license_category' => ['sometimes', 'nullable', 'string', 'max:10'],
            'package_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'admission_date' => ['sometimes', 'nullable', 'date'],
            'status' => ['sometimes', 'nullable', 'string'],
            'password' => ['sometimes', 'nullable', 'string', 'min:6'],
            'medical_date' => ['sometimes', 'nullable', 'date'],
            'written_exam_date' => ['sometimes', 'nullable', 'date'],
            'trial_date' => ['sometimes', 'nullable', 'date'],
            'exam_scheduled_date' => ['sometimes', 'nullable', 'date'],
            'license_pickup_date' => ['sometimes', 'nullable', 'date'],
            'medical_completed' => ['sometimes', 'nullable', 'boolean'],
            'application_submitted' => ['sometimes', 'nullable', 'boolean'],
            'index_number' => ['sometimes', 'nullable', 'string', 'max:191'],
            'medical_report_number' => ['sometimes', 'nullable', 'string', 'max:191'],
            'bc_number' => ['sometimes', 'nullable', 'string', 'max:191'],
            'license_number' => ['sometimes', 'nullable', 'string', 'max:191'],
            'license_issued_date' => ['sometimes', 'nullable', 'date'],
        ]);

        $trackKeys = array_diff(array_keys($validated), ['password']);
        $oldSnapshot = [];
        foreach ($trackKeys as $k) {
            $val = $student->getAttribute($k);
            $oldSnapshot[$k] = $val instanceof \Carbon\CarbonInterface ? $val->toDateString() : $val;
        }

        $student = $this->studentService->updateStudent($student->id, $validated);
        if (isset($validated['package_price'])) {
            $student->calculateBalance();
        }
        $student->refresh();

        $notifService = app(\App\Services\StudentNotificationService::class);
        if (!empty($validated['exam_scheduled_date'])) {
            if ($pending = $notifService->buildPendingPayload('written_exam_scheduled', $student, ['date' => $validated['exam_scheduled_date']])) {
                session()->flash('pending_notification', $pending);
            }
        } elseif (!empty($validated['trial_date'])) {
            if ($pending = $notifService->buildPendingPayload('trial_scheduled', $student, ['date' => $validated['trial_date']])) {
                session()->flash('pending_notification', $pending);
            }
        } elseif (!empty($validated['license_issued_date'])) {
            if ($pending = $notifService->buildPendingPayload('license_issued', $student, ['date' => $validated['license_issued_date']])) {
                session()->flash('pending_notification', $pending);
            }
        }

        $changedOld = [];
        $changedNew = [];
        foreach ($trackKeys as $k) {
            $newVal = $student->getAttribute($k);
            $newFormatted = $newVal instanceof \Carbon\CarbonInterface ? $newVal->toDateString() : $newVal;
            if ((string) ($oldSnapshot[$k] ?? '') !== (string) ($newFormatted ?? '')) {
                $changedOld[$k] = $oldSnapshot[$k];
                $changedNew[$k] = $newFormatted;
            }
        }

        if (!empty($changedNew)) {
            ChangeLog::record(
                $student->branch_id,
                'students',
                $student->id,
                trim(($student->index_number ? $student->index_number . ' - ' : '') . $student->full_name),
                'updated',
                $request->input('edit_reason') ?: 'Registration details updated',
                $changedOld,
                $changedNew
            );
        }

        return null;
    }
}
