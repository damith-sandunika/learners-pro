<?php

namespace App\Models;

use App\ExamStatus;
use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Student Model
 * 
 * Represents a learner/student enrolled in a driving school branch.
 * Each student is strictly isolated to their branch for security.
 * 
 * @package App\Models
 */
use App\Traits\BelongsToBranch;

class Student extends Model
{
    use BelongsToBranch;

    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'branch_id',
        'user_id',
        'index_number',
        'medical_report_number',
        'bc_number',
        'training_time_period',
        'full_name',
        'nic',
        'phone',
        'email',
        'address',
        'date_of_birth',
        'license_category',
        'package_price',
        'paid_amount',
        'balance',
        'admission_date',
        'status',
        'current_step',
        'medical_completed',
        'application_submitted',
        'medical_date',
        'written_exam_date',
        'trial_date',
        'trial_status',
        'license_issued_date',
        'license_number',
        'exam_status',
        // New workflow fields
        'nic_copy_path',
        'medical_report_path',
        'application_form_path',
        'nic_verified',
        'nic_front_verified',
        'nic_back_verified',
        'medical_verified',
        'medical_report_verified',
        'application_verified',
        'application_form_verified',
        'exam_scheduled_date',
        'license_pickup_date',
        'license_picked_up',
        'is_archived',
        'archived_at',
        'username',
        'password',
        'raw_password',
        'plain_password',
        'credentials_generated_at',
        'exam_attempt_number',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'admission_date' => 'date',
            'medical_date' => 'date',
            'written_exam_date' => 'date',
            'trial_date' => 'date',
            'license_issued_date' => 'date',
            'exam_scheduled_date' => 'date',
            'license_pickup_date' => 'date',
            'archived_at' => 'datetime',
            'credentials_generated_at' => 'datetime',
            'package_price' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'balance' => 'decimal:2',
            'medical_completed' => 'boolean',
            'application_submitted' => 'boolean',
            'nic_verified' => 'boolean',
            'nic_front_verified' => 'boolean',
            'nic_back_verified' => 'boolean',
            'medical_verified' => 'boolean',
            'medical_report_verified' => 'boolean',
            'application_verified' => 'boolean',
            'application_form_verified' => 'boolean',
            'profile_picture_verified' => 'boolean',
            'license_picked_up' => 'boolean',
            'is_archived' => 'boolean',
            'exam_attempt_number' => 'integer',
            'exam_status' => ExamStatus::class,
        ];
    }

    /**
     * Calculate and update the balance based on package price and paid amount.
     * 
     * @return void
     */
    public function calculateBalance(): void
    {
        $this->balance = $this->package_price - $this->paid_amount;
        $this->save();
    }

    /**
     * The "booted" method of the model.
     * 
     * Applies the BranchScope Global Scope to automatically filter
     * students by the authenticated user's branch_id.
     * Super admins (with null branch_id) can see all students.
     * 
     * @return void
     */
    protected static function booted(): void
    {
        // Apply Global Scope for multi-tenancy security
        // This ensures users can ONLY see data from their branch
        static::addGlobalScope(new BranchScope);

        // Delete physical files when student is deleted from the system
        static::deleting(function ($student) {
            $filesToPurge = [
                $student->profile_picture,
                $student->nic_copy_path,
                $student->medical_report_path,
                $student->application_form_path,
            ];
            
            foreach ($filesToPurge as $filePath) {
                if ($filePath) {
                    try {
                        \Illuminate\Support\Facades\Storage::disk('public')->delete($filePath);
                    } catch (\Exception $e) {
                        \Illuminate\Support\Facades\Log::warning("Failed to delete file for deleted student: {$filePath}");
                    }
                }
            }
        });
    }

    /**
     * Get the branch that owns this student.
     * 
     * @return BelongsTo
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /**
     * Get the user account associated with this student.
     * 
     * @return BelongsTo
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get all payments made by this student.
     * 
     * @return HasMany
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Get all practical sessions for this student.
     * 
     * @return HasMany
     */
    public function practicalSessions(): HasMany
    {
        return $this->hasMany(PracticalSession::class);
    }

    /**
     * Get all documents for this student.
     * 
     * @return HasMany
     */
    public function documents(): HasMany
    {
        return $this->hasMany(StudentDocument::class);
    }

    /**
     * Get all logbook entries for this student.
     * 
     * @return HasMany
     */
    public function logbooks(): HasMany
    {
        return $this->hasMany(StudentLogbook::class);
    }

    /**
     * Get all quiz results for this student.
     * 
     * @return HasMany
     */
    public function quizResults(): HasMany
    {
        return $this->hasMany(QuizResult::class);
    }

    /**
     * Get all tasks for this student.
     * 
     * @return HasMany
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(StudentTask::class)->orderBy('order');
    }

    /**
     * Get all exam attempts for this student.
     * 
     * @return HasMany
     */
    public function examAttempts(): HasMany
    {
        return $this->hasMany(ExamAttempt::class)->orderBy('attempt_number', 'desc');
    }

    /**
     * Get all license categories for this student (many-to-many).
     * 
     * @return BelongsToMany
     */
    public function licenseCategories(): BelongsToMany
    {
        return $this->belongsToMany(LicenseCategory::class, 'student_license_categories')
            ->withPivot('status', 'result_date', 'retake_date')
            ->withTimestamps();
    }

    /**
     * Get all exam task completions for this student (session-based).
     * 
     * @return HasMany
     */
    public function examTaskCompletions(): HasMany
    {
        return $this->hasMany(StudentExamTaskCompletion::class)->orderBy('date', 'desc')->orderBy('start_time', 'desc');
    }

    /**
     * Get all exam tasks for this student (simple completion tracking).
     * 
     * @return HasMany
     */
    public function examTasks(): HasMany
    {
        return $this->hasMany(StudentExamTask::class)->orderBy('exam_task_id');
    }

    /**
     * Get all task completion sessions for this student.
     * 
     * @return HasMany
     */
    public function taskCompletions(): HasMany
    {
        return $this->hasMany(StudentTaskCompletion::class)->orderBy('date', 'desc')->orderBy('start_time', 'desc');
    }

    /**
     * Get the decrypted raw password for admin viewing.
     * 
     * @return string|null
     */
    public function getRawPassword(): ?string
    {
        if (!$this->raw_password) {
            return null;
        }
        
        try {
            return decrypt($this->raw_password);
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Get license category model if license_category matches a category letter.
     * 
     * @return LicenseCategory|null
     */
    public function getLicenseCategoryModel(): ?LicenseCategory
    {
        if (!$this->license_category) {
            return null;
        }
        
        return LicenseCategory::where('letter', $this->license_category)->first();
    }

    /**
     * Get the best quiz score for this student.
     * 
     * @return float|null
     */
    public function getBestQuizScore(): ?float
    {
        $bestResult = $this->quizResults()
            ->whereNotNull('completed_at')
            ->orderBy('score', 'desc')
            ->first();
        
        return $bestResult ? $bestResult->score : null;
    }

    /**
     * Check if student can proceed to next step.
     * 
     * @param string $nextStep
     * @return bool
     */
    public function canProceedToStep(string $nextStep): bool
    {
        $stepOrder = ['registration', 'written_exam', 'trial', 'license_issued'];
        $currentIndex = array_search($this->current_step, $stepOrder);
        $nextIndex = array_search($nextStep, $stepOrder);
        
        if ($nextIndex === false || $currentIndex === false) {
            return false;
        }
        
        // Can only proceed to immediate next step
        if ($nextIndex !== $currentIndex + 1) {
            return false;
        }
        
        // Check step-specific requirements
        switch ($this->current_step) {
            case 'registration':
                // All five documents must be uploaded and verified (NIC Front, NIC Back, Medical Report, Application Form, Profile Picture)
                return $this->nic_front_verified && $this->nic_back_verified && $this->medical_report_verified && $this->application_form_verified && $this->profile_picture_verified;
            case 'written_exam':
                return $this->exam_status === 'Passed';
            case 'trial':
                // Check if all tasks are completed
                $totalTasks = $this->tasks()->count();
                $completedTasks = $this->tasks()->where('is_completed', true)->count();
                return $totalTasks > 0 && $totalTasks === $completedTasks;
            default:
                return false;
        }
    }
}
