<?php

namespace App\Actions\Students;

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

        $student->exam_status = $newStatus;
        if ($newStatus === 'Passed') {
            $student->written_exam_date ??= $student->exam_scheduled_date
                ? Carbon::parse($student->exam_scheduled_date)
                : now();

            if ($student->exam_scheduled_date) {
                ExamAttempt::create([
                    'student_id' => $student->id,
                    'exam_date' => $student->exam_scheduled_date,
                    'status' => 'Passed',
                    'attempt_number' => $student->examAttempts()->count() + 1,
                ]);
                $student->exam_scheduled_date = null;
            }

            if ($student->current_step === 'written_exam') {
                $student->current_step = 'trial';
            }
        } elseif ($newStatus === 'Failed' && $student->exam_scheduled_date) {
            ExamAttempt::create([
                'student_id' => $student->id,
                'exam_date' => $student->exam_scheduled_date,
                'status' => 'Failed',
                'attempt_number' => $student->examAttempts()->count() + 1,
            ]);
            $student->exam_scheduled_date = null;
        }

        $student->save();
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

        if (!empty($validated['trial_date'])) {
            $student->refresh();
            if ($student->balance > 0) {
                return redirect()->back()->with(
                    'error',
                    'Full payment required. You must clear the outstanding balance of LKR ' . number_format($student->balance, 2) . ' before scheduling the Practical Trial.'
                );
            }
        }

        $student = $this->studentService->updateStudent($student->id, $validated);
        if (isset($validated['package_price'])) {
            $student->calculateBalance();
        }

        return null;
    }
}
