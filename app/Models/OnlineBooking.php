<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Traits\BelongsToBranch;

class OnlineBooking extends Model
{
    use BelongsToBranch;

    protected $fillable = [
        'student_id',
        'branch_id',
        'booking_date',
        'booking_time',
    ];

    protected $casts = [
        'booking_date' => 'date',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function studentRecord(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id', 'user_id');
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }
}
