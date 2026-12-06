<?php

namespace App\Models;

use App\Traits\BelongsToBranch;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CashBookSession extends Model
{
    use BelongsToBranch;

    protected $fillable = [
        'branch_id', 'user_id', 'previous_day_balance', 'additional_opening_cash',
        'opening_cash', 'closing_cash', 'deposited_to_bank', 'carried_forward_cash',
        'total_cash_in', 'total_cash_out', 'total_card_collected', 'total_bank_collected',
        'opened_at', 'closed_at', 'status', 'closed_by', 'notes',
    ];

    protected $casts = [
        'previous_day_balance' => 'decimal:2',
        'additional_opening_cash' => 'decimal:2',
        'opening_cash' => 'decimal:2',
        'closing_cash' => 'decimal:2',
        'deposited_to_bank' => 'decimal:2',
        'carried_forward_cash' => 'decimal:2',
        'total_cash_in' => 'decimal:2',
        'total_cash_out' => 'decimal:2',
        'total_card_collected' => 'decimal:2',
        'total_bank_collected' => 'decimal:2',
        'opened_at' => 'datetime',
        'closed_at' => 'datetime',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function closedBy(): BelongsTo { return $this->belongsTo(User::class, 'closed_by'); }
    public function entries(): HasMany { return $this->hasMany(CashBookEntry::class); }

    public function currentCashBalance(): float
    {
        return (float) $this->opening_cash + (float) $this->total_cash_in - (float) $this->total_cash_out;
    }
}
