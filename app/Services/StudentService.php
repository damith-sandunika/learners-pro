<?php

namespace App\Services;

use App\Actions\Students\CreateStudentAccountAction;
use App\Mail\NewStudentNotificationMail;
use App\Mail\WelcomeStudentMail;
use App\Models\Student;
use App\Models\User;
use App\UserRole;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class StudentService extends BaseService
{
    public function getAllStudents(array $filters = [], int $perPage = 15)
    {
        $query = Student::query();

        if (empty($filters['include_archived'])) {
            if (!empty($filters['is_archived'])) {
                $query->where('is_archived', true);
            } else {
                $query->where(fn ($q) => $q->where('is_archived', false)->orWhereNull('is_archived'));
            }
        }

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (isset($filters['license_category'])) {
            $query->where('license_category', $filters['license_category']);
        }
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('index_number', 'like', "%{$search}%")
                    ->orWhere('full_name', 'like', "%{$search}%")
                    ->orWhere('nic', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $query->orderBy('created_at', 'desc');
        return $perPage > 0 ? $query->paginate($perPage) : $query->get();
    }

    public function getStudentById(int $id): Student
    {
        return Student::findOrFail($id);
    }

    public function createStudent(array $data, ?array $initialPayment = null): Student
    {
        $user = $this->getUser();
        if (empty($data['branch_id'])) {
            if ($user && $user->isSaasAdmin()) {
                throw new \Exception('Branch ID is required. Please select a branch for this student.');
            }
            $data['branch_id'] = $user->getBranchId();
        }

        $data['status'] ??= 'active';
        $data['current_step'] ??= 'written_exam';
        $data['admission_date'] ??= now();
        $data['package_price'] ??= 0;
        $data['paid_amount'] = 0;
        $data['balance'] = $data['package_price'];

        return DB::transaction(function () use ($data, $initialPayment) {
            $accountAction = app(CreateStudentAccountAction::class);
            if ($username = $accountAction->resolveUniqueUsername($data)) {
                $data['username'] = $username;
            }
            $accountAction->createOrUpdateUser($data);

            $licenseCategories = $data['license_categories'] ?? [];
            unset($data['license_categories']);

            $student = Student::create($data);
            if (!empty($licenseCategories) && is_array($licenseCategories)) {
                $attachData = [];
                foreach ($licenseCategories as $categoryId) {
                    $attachData[$categoryId] = ['status' => 'pending', 'created_at' => now(), 'updated_at' => now()];
                }
                $student->licenseCategories()->attach($attachData);
            }

            if (empty($student->username)) {
                $student->username = 'STU' . str_pad((string) $student->id, 6, '0', STR_PAD_LEFT);
                $student->save();
            }

            if ($initialPayment && !empty($initialPayment['amount']) && $initialPayment['amount'] > 0) {
                app(PaymentService::class)->processPayment([
                    'student_id' => $student->id,
                    'branch_id' => $student->branch_id,
                    'amount' => $initialPayment['amount'],
                    'payment_date' => $initialPayment['payment_date'] ?? now(),
                    'remarks' => $initialPayment['remarks'] ?? 'Initial payment',
                ]);
                $student->refresh();
            }

            DB::afterCommit(fn () => $this->queueRegistrationEmails($student));
            return $student;
        });
    }

    public function updateStudent(int $id, array $data): Student
    {
        return DB::transaction(function () use ($id, $data) {
            $student = $this->getStudentById($id);
            $oldPrice = $student->package_price;
            $student->update($data);

            if (isset($data['package_price']) && $data['package_price'] != $oldPrice) {
                $student->calculateBalance();
            }
            return $student->fresh();
        });
    }

    public function deleteStudent(int $id): bool
    {
        $student = $this->getStudentById($id);
        if ($student->user_id && ($user = User::find($student->user_id))) {
            $user->delete();
        }
        return $student->delete();
    }

    private function queueRegistrationEmails(Student $student): void
    {
        if (!empty($student->email) && filter_var($student->email, FILTER_VALIDATE_EMAIL)) {
            try {
                Mail::to($student->email)->queue(new WelcomeStudentMail($student));
            } catch (\Exception $e) {
                Log::warning('Failed to queue welcome email to student: ' . $e->getMessage(), ['student_id' => $student->id]);
            }
        }

        $student->loadMissing('branch');
        $branchName = $student->branch?->name ?? 'Unknown Branch';
        foreach (User::where('role', UserRole::SAAS_ADMIN->value)->get(['id', 'email']) as $admin) {
            if (!empty($admin->email) && filter_var($admin->email, FILTER_VALIDATE_EMAIL)) {
                try {
                    Mail::to($admin->email)->queue(new NewStudentNotificationMail($student, $branchName));
                } catch (\Exception $e) {
                    Log::warning('Failed to queue admin notification: ' . $e->getMessage(), ['student_id' => $student->id]);
                }
            }
        }
    }
}
