<?php

namespace App\Models\Concerns;

use App\Models\ExamAttempt;
use App\Models\LicenseCategory;
use App\Models\Payment;
use App\Models\PracticalSession;
use App\Models\StudentDocument;
use App\Models\StudentExamTask;
use App\Models\StudentExamTaskCompletion;
use App\Models\StudentLogbook;
use App\Models\StudentTask;
use App\Models\StudentTaskCompletion;
use App\Models\User;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

trait HasStudentRelationships
{
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function practicalSessions(): HasMany
    {
        return $this->hasMany(PracticalSession::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(StudentDocument::class);
    }

    public function logbooks(): HasMany
    {
        return $this->hasMany(StudentLogbook::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(StudentTask::class)->orderBy('order');
    }

    public function examAttempts(): HasMany
    {
        return $this->hasMany(ExamAttempt::class)->orderBy('attempt_number', 'desc');
    }

    public function licenseCategories(): BelongsToMany
    {
        return $this->belongsToMany(LicenseCategory::class, 'student_license_categories')
            ->withPivot('status', 'result_date', 'retake_date')
            ->withTimestamps();
    }

    public function examTaskCompletions(): HasMany
    {
        return $this->hasMany(StudentExamTaskCompletion::class)->orderBy('date', 'desc')->orderBy('start_time', 'desc');
    }

    public function examTasks(): HasMany
    {
        return $this->hasMany(StudentExamTask::class)->orderBy('exam_task_id');
    }

    public function taskCompletions(): HasMany
    {
        return $this->hasMany(StudentTaskCompletion::class)->orderBy('date', 'desc')->orderBy('start_time', 'desc');
    }
}
