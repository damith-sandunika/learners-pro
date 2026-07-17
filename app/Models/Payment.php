<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Payment Model
 * 
 * Represents a payment transaction made by a student.
 * Each payment is linked to both student and branch for data isolation.
 * 
 * @package App\Models
 */
use App\Traits\BelongsToBranch;

class Payment extends Model
{
    use BelongsToBranch;

    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'student_id',
        'branch_id',
        'amount',
        'payment_date',
        'payment_method',
        'remarks',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'payment_date' => 'date',
            'amount' => 'decimal:2',
        ];
    }

    /**
     * The "booted" method of the model.
     * 
     * Applies the BranchScope Global Scope to automatically filter
     * payments by the authenticated user's branch_id.
     * Super admins (with null branch_id) can see all payments.
     * 
     * @return void
     */
    protected static function booted(): void
    {
        // Apply Global Scope for multi-tenancy security
        // This ensures users can ONLY see data from their branch
        static::addGlobalScope(new BranchScope);
    }

    /**
     * Get the student who made this payment.
     * 
     * @return BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the branch where this payment was made.
     * 
     * @return BelongsTo
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

}
