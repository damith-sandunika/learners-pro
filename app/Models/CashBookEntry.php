<?php

namespace App\Models;

use App\Traits\BelongsToBranch;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CashBookEntry extends Model
{
    use BelongsToBranch;

    protected $fillable = [
        'cash_book_session_id', 'branch_id', 'user_id', 'type',
        'direction', 'amount', 'running_balance', 'reference_no', 'description',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'running_balance' => 'decimal:2',
    ];

    public function session(): BelongsTo { return $this->belongsTo(CashBookSession::class, 'cash_book_session_id'); }
    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
