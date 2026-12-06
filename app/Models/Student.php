<?php

namespace App\Models;

use App\ExamStatus;
use App\Models\Concerns\HasStudentRelationships;
use App\Models\Scopes\BranchScope;
use App\Traits\BelongsToBranch;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use BelongsToBranch, SoftDeletes, HasStudentRelationships;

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

    public function calculateBalance(): void
    {
        $this->balance = $this->package_price - $this->paid_amount;
        $this->save();
    }

    protected static function booted(): void
    {
        static::addGlobalScope(new BranchScope);

        static::deleting(function ($student) {
            foreach (['profile_picture', 'nic_copy_path', 'medical_report_path', 'application_form_path'] as $col) {
                if ($student->$col) {
                    try {
                        \Illuminate\Support\Facades\Storage::disk('public')->delete($student->$col);
                    } catch (\Exception) {
                        \Illuminate\Support\Facades\Log::warning("Failed to delete file for deleted student: {$student->$col}");
                    }
                }
            }
        });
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
