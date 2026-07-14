<?php

namespace App\Services;

use App\Models\Student;
use App\Models\User;
use App\UserRole;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Mail\NewStudentNotificationMail;
use App\Mail\WelcomeStudentMail;

/**
 * Student Service
 * 
 * Handles all business logic related to student management.
 * Implements branch-level data isolation via Global Scope.
 * Uses database transactions for data integrity.
 * 
 * @package App\Services
 */
class StudentService extends BaseService
{
    /**
     * Get all students for the current user's branch.
     * 
     * The Global Scope automatically filters by branch_id.
     * 
     * @param array $filters
     * @param int $perPage
     * @return \Illuminate\Contracts\Pagination\LengthAwarePaginator|\Illuminate\Database\Eloquent\Collection
     */
    public function getAllStudents(array $filters = [], int $perPage = 15)
    {
        $query = Student::query();

        // Filter out archived students by default (unless explicitly included)
        if (!isset($filters['include_archived']) || !$filters['include_archived']) {
            if (isset($filters['is_archived']) && $filters['is_archived']) {
                // Explicitly show only archived
                $query->where('is_archived', true);
            } else {
                // Default: exclude archived students
                $query->where(function ($q) {
                    $q->where('is_archived', false)
                      ->orWhereNull('is_archived');
                });
            }
        }

        // Apply filters
        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['license_category'])) {
            $query->where('license_category', $filters['license_category']);
        }

        if (isset($filters['search'])) {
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

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get a student by ID.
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
        return Student::findOrFail($id);
    }

    /**
     * Create a new student with a linked user account.
     * 
     * CRITICAL: Creates User FIRST, then Student.
     * This ensures the password is correctly hashed and stored in the users table.
     * 
     * Global Scope ensures user can only create students for their branch.
     * Uses database transaction to ensure data integrity.
     * 
     * @param array $data
     * @param array|null $initialPayment
     * @return Student
     * @throws \Exception
     */
    public function createStudent(array $data, ?array $initialPayment = null): Student
    {
        $user = $this->getUser();

        // Ensure branch_id is set
        if (!isset($data['branch_id']) || $data['branch_id'] === null) {
            if ($user && $user->isSuperAdmin()) {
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
        
        if (!isset($data['current_step'])) {
            $data['current_step'] = 'written_exam';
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
            // STEP 1: Prepare student data (but don't create yet)
            // Generate username from NIC or email if not provided
            // Ensure username is unique by checking existing students
            if (empty($data['username'])) {
                $baseUsername = null;
                
                if (!empty($data['nic'])) {
                    $baseUsername = 'STU' . str_replace([' ', '-'], '', $data['nic']);
                } elseif (!empty($data['email'])) {
                    $baseUsername = explode('@', $data['email'])[0];
                }
                
                // If base username exists, make it unique by appending a suffix
                if ($baseUsername) {
                    $username = $baseUsername;
                    $counter = 1;
                    
                    // Check if username already exists (including soft-deleted students)
                    // Use withoutGlobalScopes() to check across all branches and soft-deleted records
                    while (Student::withoutGlobalScopes()->where('username', $username)->withTrashed()->exists()) {
                        $username = $baseUsername . '-' . $counter;
                        $counter++;
                        
                        // Safety check to prevent infinite loop
                        if ($counter > 1000) {
                            // Fallback: Use timestamp to ensure uniqueness
                            $username = $baseUsername . '-' . time();
                            break;
                        }
                    }
                    
                    $data['username'] = $username;
                }
            } else {
                // Username was provided - check if it's unique
                $providedUsername = $data['username'];
                $counter = 1;
                
                // Use withoutGlobalScopes() to check across all branches and soft-deleted records
                while (Student::withoutGlobalScopes()->where('username', $providedUsername)->withTrashed()->exists()) {
                    $providedUsername = $data['username'] . '-' . $counter;
                    $counter++;
                    
                    // Safety check to prevent infinite loop
                    if ($counter > 1000) {
                        // Fallback: Use timestamp to ensure uniqueness
                        $providedUsername = $data['username'] . '-' . time();
                        break;
                    }
                }
                
                $data['username'] = $providedUsername;
            }
            
            // Get password from request - REQUIRED for student login
            $plainPassword = $data['password'] ?? null;
            
            if (!$plainPassword || empty($plainPassword)) {
                throw new \Exception('Password is required for student registration. Cannot create user account without password.');
            }
            
            // Prepare email - use provided email or generate one
            $loginEmail = $data['email'] ?? null;
            if (empty($loginEmail) || !filter_var($loginEmail, FILTER_VALIDATE_EMAIL)) {
                // Generate email from username if no email provided
                $username = $data['username'] ?? 'STU' . str_pad(mt_rand(1, 999999), 6, '0', STR_PAD_LEFT);
                $loginEmail = strtolower($username) . '@student.local';
                $data['email'] = $loginEmail; // Update student data with generated email
            }
            
            // STEP 2: CREATE USER FIRST (for authentication)
            // This ensures the password is correctly stored in the users table
            $userAccount = null;
            
            try {
                // Check if user already exists (by email)
                $existingUser = User::where('email', $loginEmail)->first();
                
                if (!$existingUser) {
                    // Create new user account
                    $userAccount = User::create([
                        'name' => $data['full_name'],
                        'email' => $loginEmail,
                        'password' => Hash::make($plainPassword), // Hash password once
                        'role' => UserRole::STUDENT->value,
                        'branch_id' => $data['branch_id'],
                    ]);
                } else {
                    // Link existing user to student and update credentials
                    $existingUser->name = $data['full_name'];
                    $existingUser->password = Hash::make($plainPassword); // Hash password once
                    $existingUser->role = UserRole::STUDENT->value;
                    $existingUser->branch_id = $data['branch_id'];
                    $existingUser->save();
                    $userAccount = $existingUser;
                }
            } catch (\Exception $e) {
                // Log error and rethrow to fail the transaction
                \Log::error('Failed to create user account for student: ' . $e->getMessage(), [
                    'email' => $loginEmail,
                    'error' => $e->getMessage(),
                ]);
                throw new \Exception('Failed to create user account: ' . $e->getMessage());
            }
            
            // STEP 3: Create student record and link to user_id
            // Store password info for admin viewing (encrypted/plain for admin reference)
            $data['password'] = Hash::make($plainPassword); // For student table (if needed)
            $data['raw_password'] = encrypt($plainPassword); // Encrypted backup
            $data['plain_password'] = $plainPassword; // Plain text for admin reference
            $data['credentials_generated_at'] = now();
            $data['user_id'] = $userAccount->id; // Link to user account
            
            // Extract license_categories before creating student (not a fillable field on student)
            $licenseCategories = $data['license_categories'] ?? [];
            unset($data['license_categories']);
            
            // Create the student
            $student = Student::create($data);
            
            // Attach license categories to student (if provided)
            if (!empty($licenseCategories) && is_array($licenseCategories)) {
                $attachData = [];
                foreach ($licenseCategories as $categoryId) {
                    $attachData[$categoryId] = [
                        'status' => 'pending',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
                $student->licenseCategories()->attach($attachData);
            }
            
            // If username wasn't set (no NIC or email), use student ID
            if (empty($student->username)) {
                $baseUsername = 'STU' . str_pad($student->id, 6, '0', STR_PAD_LEFT);
                $username = $baseUsername;
                $counter = 1;
                
                // Ensure uniqueness (though ID-based should be unique)
                // Use withoutGlobalScopes() to check across all branches
                while (Student::withoutGlobalScopes()->where('username', $username)->withTrashed()->where('id', '!=', $student->id)->exists()) {
                    $username = $baseUsername . '-' . $counter;
                    $counter++;
                    
                    // Safety check
                    if ($counter > 100) {
                        $username = $baseUsername . '-' . time();
                        break;
                    }
                }
                
                $student->username = $username;
                $student->save();
            }

            // If initial payment is provided, create it within the same transaction
            if ($initialPayment && isset($initialPayment['amount']) && $initialPayment['amount'] > 0) {
                $paymentService = app(PaymentService::class);
                
                // Prepare payment data
                $paymentData = [
                    'student_id' => $student->id,
                    'branch_id' => $student->branch_id,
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
            // Only send if student has a valid email address
            if (!empty($student->email) && filter_var($student->email, FILTER_VALIDATE_EMAIL)) {
                try {
                    Mail::to($student->email)->send(new WelcomeStudentMail($student));
                } catch (\Exception $e) {
                    // Don't fail the transaction if email fails
                    \Log::warning('Failed to send welcome email to student: ' . $e->getMessage(), [
                        'student_id' => $student->id,
                        'email' => $student->email,
                    ]);
                }
            }

            // Notify Super Admins of new registration
            $student->load('branch');
            $superAdmins = User::where('role', UserRole::SUPER_ADMIN->value)->get();
            $branchName = $student->branch?->name ?? 'Unknown Branch';
            foreach ($superAdmins as $admin) {
                if (!empty($admin->email) && filter_var($admin->email, FILTER_VALIDATE_EMAIL)) {
                    try {
                        Mail::to($admin->email)->send(new NewStudentNotificationMail($student, $branchName));
                    } catch (\Exception $e) {
                        \Log::warning('Failed to send new-student notification to super admin: ' . $e->getMessage(), [
                            'student_id' => $student->id,
                            'admin_email' => $admin->email,
                        ]);
                    }
                }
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
            $user = User::find($student->user_id);
            if ($user) {
                $user->delete();
            }
        }
        
        // Soft delete the student (and related records via cascade)
        return $student->delete();
    }
}
