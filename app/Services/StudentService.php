<?php

namespace App\Services;

use App\Mail\WelcomeStudentMail;
use App\Models\Student;
use App\Services\PaymentService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * Student Service
 * 
 * Handles all business logic related to students.
 * Implements branch-level data isolation.
 * 
 * @package App\Services
 */
class StudentService extends BaseService
{
    /**
     * Get all students for the current user's branch.
     * 
     * The Global Scope automatically filters by branch_id, so we don't need
     * to manually scope here. Super admins will see all students.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator
     */
    public function getAllStudents(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Student::query();

        // Exclude archived students by default (unless explicitly requested)
        if (!isset($filters['include_archived']) || !$filters['include_archived']) {
            $query->where('is_archived', false);
        }

        // Apply filters
        if (isset($filters['status']) && $filters['status'] !== '') {
            $query->where('status', $filters['status']);
        }
        
        // Filter by archived status if explicitly requested
        if (isset($filters['is_archived'])) {
            $query->where('is_archived', $filters['is_archived']);
        }

        // Branch filter (for super admins)
        if (isset($filters['branch_id']) && $filters['branch_id'] !== '') {
            $user = $this->getUser();
            if ($user && $user->isSuperAdmin()) {
                $query->where('branch_id', $filters['branch_id']);
            }
        }

        // License category filter
        if (isset($filters['license_category']) && $filters['license_category'] !== '') {
            $query->where('license_category', $filters['license_category']);
        }

        if (isset($filters['search']) && $filters['search'] !== '') {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('nic', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Apply sorting
        $sortBy = $filters['sort_by'] ?? 'created_at';
        $sortOrder = $filters['sort_order'] ?? 'desc';
        
        // Validate sort column to prevent SQL injection
        $allowedSortColumns = ['created_at', 'full_name', 'admission_date', 'package_price', 'balance', 'status', 'license_category'];
        if (!in_array($sortBy, $allowedSortColumns)) {
            $sortBy = 'created_at';
        }
        
        $sortOrder = in_array(strtolower($sortOrder), ['asc', 'desc']) ? strtolower($sortOrder) : 'desc';

        return $query->with('branch')
            ->orderBy($sortBy, $sortOrder)
            ->paginate($perPage);
    }

    /**
     * Get a student by ID with all related data.
     * 
     * The Global Scope automatically ensures the student belongs to the
     * user's branch. If not, findOrFail will throw ModelNotFoundException.
     * 
     * @param int $id
     * @return Student
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getStudentById(int $id): Student
    {
        // Global Scope automatically filters by branch_id
        return Student::with([
            'branch',
            'payments' => function ($query) {
                $query->orderBy('payment_date', 'desc')
                    ->orderBy('created_at', 'desc');
            },
            'practicalSessions' => function ($query) {
                $query->with(['vehicle', 'instructor'])
                    ->orderBy('session_date', 'desc')
                    ->orderBy('start_time', 'desc');
            }
        ])->findOrFail($id);
    }

    /**
     * Create a new student with optional initial payment.
     * 
     * Uses database transaction to ensure data integrity.
     * If student creation fails, payment is not created (and vice versa).
     * Automatically sets branch_id for non-super-admin users.
     * 
     * @param array $data Student data
     * @param array|null $initialPayment Optional initial payment data
     * @return Student
     * @throws \Exception
     */
    public function createStudent(array $data, ?array $initialPayment = null): Student
    {
        $user = $this->getUser();

        // SECURITY: Set branch_id server-side - never trust frontend
        if (!isset($data['branch_id']) || $data['branch_id'] === null) {
            if ($user->isSuperAdmin()) {
                // Super admins must provide branch_id or use their branch_id if available
                $data['branch_id'] = $user->getBranchId();
                
                // If super admin has no branch_id and none provided, throw error - they must select a branch
                if (!$data['branch_id']) {
                    throw new \Exception('Branch ID is required. Please select a branch for this student.');
                }
            } else {
                // Regular users always use their branch_id
                $data['branch_id'] = $user->getBranchId();
            }
        }

        // Set default values
        if (!isset($data['status'])) {
            $data['status'] = 'active';
        }

        if (!isset($data['admission_date'])) {
            $data['admission_date'] = now();
        }

        // Initialize financial fields
        $data['package_price'] = $data['package_price'] ?? 0;
        $data['paid_amount'] = 0;
        $data['balance'] = $data['package_price'];

        // Use database transaction to ensure atomicity
        return DB::transaction(function () use ($data, $initialPayment, $user) {
            // Password is now required, but keep backward compatibility
            // Generate username from NIC or email if not provided
            if (empty($data['username'])) {
                if (!empty($data['nic'])) {
                    $data['username'] = 'STU' . str_replace([' ', '-'], '', $data['nic']);
                } elseif (!empty($data['email'])) {
                    $data['username'] = explode('@', $data['email'])[0];
                }
            }
            
            // Password is required, so it should always be present
            // Use provided password (now mandatory)
            $plainPassword = $data['password'] ?? null;
            
            if (!$plainPassword) {
                // Fallback: generate random 8-character password if somehow not provided
                // This shouldn't happen with validation, but keep for safety
                $plainPassword = strtoupper(bin2hex(random_bytes(4)));
            }
            
            // Hash password and store plain version for admin viewing (and encrypted version for backup)
            $data['password'] = \Hash::make($plainPassword);
            $data['raw_password'] = encrypt($plainPassword); // Keep encrypted version for backup
            $data['plain_password'] = $plainPassword; // Store plain text for admin reference
            $data['credentials_generated_at'] = now();
            $plainPasswordForUser = $plainPassword;
            
            // Create the student
            $student = Student::create($data);
            
            // If username wasn't set (no NIC or email), use student ID
            if (empty($student->username)) {
                $student->username = 'STU' . str_pad($student->id, 6, '0', STR_PAD_LEFT);
                $student->save();
            }
            
            // Always create User account for student login (required for student portal access)
            // Since password is now required, this should always execute
            if (!$plainPasswordForUser) {
                // If password is missing, throw exception since it's now required
                throw new \Exception('Password is required for student registration. User account could not be created.');
            }
            
            try {
                // Generate email from username (NIC) if no email provided (for Laravel auth requirement)
                $loginEmail = $student->email;
                if (empty($loginEmail) || !filter_var($loginEmail, FILTER_VALIDATE_EMAIL)) {
                    // Use username-based email format: {username}@student.local
                    // Username is already generated from NIC (e.g., STU200303712789)
                    $loginEmail = strtolower($student->username) . '@student.local';
                    
                    // Also update student email field for consistency
                    $student->email = $loginEmail;
                    $student->save();
                }
                
                // Check if user already exists (by email)
                $existingUser = \App\Models\User::where('email', $loginEmail)->first();
                
                if (!$existingUser) {
                    // Create new user account with username (NIC) as identifier
                    // Note: Laravel uses 'email' field for authentication, so we set it to the generated email
                    // The actual username (NIC) is stored in students.username
                    $userAccount = \App\Models\User::create([
                        'name' => $student->full_name,
                        'email' => $loginEmail, // Use generated email for Laravel auth
                        'password' => \Hash::make($plainPasswordForUser),
                        'role' => \App\UserRole::STUDENT->value,
                        'branch_id' => $student->branch_id,
                    ]);
                    
                    // Link user_id to student record
                    $student->user_id = $userAccount->id;
                    $student->save();
                } else {
                    // Link existing user to student and update password
                    $existingUser->password = \Hash::make($plainPasswordForUser);
                    $existingUser->role = \App\UserRole::STUDENT->value;
                    $existingUser->branch_id = $student->branch_id;
                    $existingUser->save();
                    
                    $student->user_id = $existingUser->id;
                    $student->save();
                }
            } catch (\Exception $e) {
                // Log error and rethrow to fail the transaction
                \Log::error('Failed to create user account for student: ' . $e->getMessage(), [
                    'student_id' => $student->id ?? 'unknown',
                    'error' => $e->getMessage(),
                ]);
                throw $e; // Fail the transaction if user creation fails
            }

            // If initial payment is provided, create it within the same transaction
            if ($initialPayment && isset($initialPayment['amount']) && $initialPayment['amount'] > 0) {
                $paymentService = app(PaymentService::class);
                
                // Prepare payment data
                $paymentData = [
                    'student_id' => $student->id,
                    'branch_id' => $student->branch_id, // Use student's branch_id
                    'amount' => $initialPayment['amount'],
                    'payment_date' => $initialPayment['payment_date'] ?? now(),
                    'remarks' => $initialPayment['remarks'] ?? 'Initial payment',
                ];

                // Create payment (this will update student balance)
                $paymentService->processPayment($paymentData);

                // Reload student to get updated balance
                $student->refresh();
            }

            // Send welcome email to student (queued for background processing)
            // Only send if student has an email address
            if (!empty($student->email) && filter_var($student->email, FILTER_VALIDATE_EMAIL)) {
                Mail::to($student->email)->send(new WelcomeStudentMail($student));
            }

            return $student;
        });
    }

    /**
     * Update an existing student.
     * 
     * Global Scope ensures user can only update students from their branch.
     * Recalculates balance if package_price is changed.
     * Uses database transaction for data integrity.
     * 
     * @param int $id
     * @param array $data
     * @return Student
     */
    public function updateStudent(int $id, array $data): Student
    {
        return DB::transaction(function () use ($id, $data) {
            // Global Scope ensures this student belongs to user's branch
            $student = $this->getStudentById($id);
            
            // Store old package price to check if it changed
            $oldPackagePrice = $student->package_price;
            
            $student->update($data);

            // Recalculate balance if package_price changed
            if (isset($data['package_price']) && $data['package_price'] != $oldPackagePrice) {
                $student->calculateBalance();
            }

            return $student->fresh();
        });
    }

    /**
     * Delete a student (soft delete) and associated user account.
     * 
     * Global Scope ensures user can only delete students from their branch.
     * 
     * @param int $id
     * @return bool
     */
    public function deleteStudent(int $id): bool
    {
        // Global Scope ensures this student belongs to user's branch
        $student = $this->getStudentById($id);
        
        // Delete associated user account if exists
        if ($student->user_id) {
            $user = \App\Models\User::find($student->user_id);
            if ($user) {
                $user->delete();
            }
        }
        
        // Soft delete the student (and related records via cascade)
        return $student->delete();
    }
}

