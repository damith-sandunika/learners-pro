<?php

namespace App\Models;

use App\Traits\BelongsToBranch;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChangeLog extends Model
{
    use BelongsToBranch;

    protected $fillable = [
        'branch_id',
        'user_id',
        'module',
        'record_id',
        'reference_no',
        'action',
        'reason',
        'old_values',
        'new_values',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
        ];
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function record(
        ?int $branchId,
        string $module,
        ?int $recordId,
        ?string $referenceNo,
        string $action,
        ?string $reason = null,
        ?array $oldValues = null,
        ?array $newValues = null,
        string $status = 'recorded'
    ): self {
        return static::create([
            'branch_id' => $branchId,
            'user_id' => auth()->id(),
            'module' => $module,
            'record_id' => $recordId,
            'reference_no' => $referenceNo,
            'action' => $action,
            'reason' => $reason,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'status' => $status,
        ]);
    }
}
