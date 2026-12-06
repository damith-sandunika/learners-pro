<?php

namespace App\Http\Controllers;

use App\Actions\Students\GetStudentShowDataAction;
use App\Actions\Students\UpdateStudentAction;
use App\Actions\Students\UpdateTrialCategoryAction;
use App\Http\Requests\StoreStudentRequest;
use App\Models\Branch;
use App\Models\LicenseCategory;
use App\Models\Student;
use App\Services\StudentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function __construct(protected StudentService $studentService) {}

    public function index(Request $request): Response
    {
        $user = auth()->user();
        $filters = [
            'search' => $request->get('search'),
            'status' => $request->get('status'),
            'branch_id' => $request->get('branch_id'),
            'license_category' => $request->get('license_category'),
            'sort_by' => $request->get('sort_by'),
            'sort_order' => $request->get('sort_order'),
            'is_archived' => $request->get('is_archived', false),
            'include_archived' => $request->get('include_archived', false),
        ];

        return Inertia::render('Students/Index', [
            'students' => $this->studentService->getAllStudents($filters, 15),
            'filters' => $filters,
            'branches' => ($user && $user->isSaasAdmin())
                ? Branch::orderBy('name')->get(['id', 'name'])
                : null,
        ]);
    }

    public function create(): Response
    {
        $user = auth()->user();
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            abort(403, 'You do not have permission to create students.');
        }

        return Inertia::render('Students/Create', [
            'branches' => ($user->isSaasAdmin() || $user->isOwner())
                ? Branch::where('status', 'active')->orderBy('name')->get(['id', 'name'])
                : null,
            'licenseCategories' => LicenseCategory::orderBy('letter')->get(['id', 'letter', 'name', 'description']),
        ]);
    }

    public function store(StoreStudentRequest $request): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            abort(403, 'You do not have permission to create students.');
        }

        $data = $request->validated();
        $initialPayment = (isset($data['initial_payment']) && $data['initial_payment'] > 0)
            ? [
                'amount' => $data['initial_payment'],
                'payment_date' => $data['initial_payment_date'] ?? now(),
                'remarks' => $data['initial_payment_remarks'] ?? 'Initial payment',
            ]
            : null;

        unset($data['initial_payment'], $data['initial_payment_date'], $data['initial_payment_remarks'], $data['profile_picture']);

        try {
            return DB::transaction(function () use ($data, $initialPayment) {
                $student = $this->studentService->createStudent($data, $initialPayment);
                $student->refresh()->load('user');

                if ($initialPayment) {
                    $latestPayment = $student->payments()->latest()->first();
                    if ($latestPayment) {
                        session()->flash('print_payment_id', $latestPayment->id);
                    }
                }

                if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('student_welcome', $student)) {
                    session()->flash('pending_notification', $pending);
                }

                return redirect()
                    ->route('students.show', $student->id)
                    ->with('success', 'Student registered successfully.');
            });
        } catch (\Exception $e) {
            Log::error('Student registration failed', ['error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to register student.');
        }
    }

    public function show(Student $student, GetStudentShowDataAction $action): Response
    {
        $this->authorizeBranch($student);
        return Inertia::render('Students/Show', $action->execute($student));
    }

    public function edit(Student $student): Response
    {
        $this->authorizeBranch($student);
        $student->load('licenseCategories');

        return Inertia::render('Students/Edit', [
            'student' => $student,
            'licenseCategories' => LicenseCategory::orderBy('letter')->get(['id', 'letter', 'name']),
        ]);
    }

    public function update(Request $request, Student $student, UpdateStudentAction $action): RedirectResponse
    {
        $this->authorizeBranchManager($student);

        try {
            return $action->execute($request, $student);
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            Log::error('Student update failed', ['student_id' => $student->id, 'error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to update student.');
        }
    }

    public function updateTrialCategory(
        Request $request,
        Student $student,
        LicenseCategory $category,
        UpdateTrialCategoryAction $action
    ): RedirectResponse {
        $this->authorizeBranchManager($student);

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pass,fail'],
            'result_date' => ['nullable', 'date'],
            'retake_date' => ['nullable', 'date'],
        ]);

        try {
            $action->execute($student, $category, $validated);
            $student->refresh();
            if ($student->trial_status === 'Passed') {
                if ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('trial_passed', $student, ['date' => $validated['result_date'] ?? now()->toDateString()])) {
                    session()->flash('pending_notification', $pending);
                }
            }
            return redirect()->back()->with('success', 'Trial status updated successfully.');
        } catch (\RuntimeException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        } catch (\Exception $e) {
            Log::error('Trial category update failed', ['student_id' => $student->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update trial status.');
        }
    }

    public function destroy(Student $student): RedirectResponse
    {
        $this->authorizeBranchManager($student);

        try {
            $this->studentService->deleteStudent($student->id);
            return redirect()->route('students.index')->with('success', 'Student deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Student deletion failed', ['student_id' => $student->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete student.');
        }
    }

    private function authorizeBranch(Student $student): void
    {
        $user = auth()->user();
        if ($user && !$user->isSaasAdmin() && !$user->isOwner() && $student->branch_id !== $user->branch_id) {
            abort(403, 'You do not have access to this student.');
        }
    }

    private function authorizeBranchManager(Student $student): void
    {
        $user = auth()->user();
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            abort(403, 'You do not have permission to perform this action.');
        }
        $this->authorizeBranch($student);
    }
}
