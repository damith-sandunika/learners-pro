<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use App\SessionStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Practical Session Model
 * 
 * Represents a practical driving lesson session.
 * Each session is strictly isolated to its branch for security.
 * 
 * @package App\Models
 */
use App\Traits\BelongsToBranch;

class PracticalSession extends Model
{
    use BelongsToBranch;

    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'branch_id',
        'student_id',
        'vehicle_id',
        'instructor_id',
        'session_date',
        'start_time',
        'end_time',
        'status',
        'session_type',
        'notes',
        'instructor_notes',
        'is_present',
        'marked_by',
        'attendance_marked_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'session_date' => 'date',
            'start_time' => 'string', // Store as time string (HH:mm format)
            'end_time' => 'string', // Store as time string (HH:mm format)
            'status' => SessionStatus::class,
            'is_present' => 'boolean',
            'attendance_marked_at' => 'datetime',
        ];
    }

    /**
     * The "booted" method of the model.
     * 
     * Applies the BranchScope Global Scope to automatically filter
     * sessions by the authenticated user's branch_id.
     * Super admins (with null branch_id) can see all sessions.
     * 
     * @return void
     */
    protected static function booted(): void
    {
        // Apply Global Scope for multi-tenancy security
        static::addGlobalScope(new BranchScope);
    }

    /**
     * Get the branch that owns this session.
     * 
     * @return BelongsTo
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /**
     * Get the student for this session.
     * 
     * @return BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the vehicle for this session.
     * 
     * @return BelongsTo
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * Get the instructor for this session.
     * 
     * @return BelongsTo
     */
    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    /**
     * Get the user who marked the attendance.
     * 
     * @return BelongsTo
     */
    public function markedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'marked_by');
    }
}
