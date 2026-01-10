<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * CategoryTask Model
 * 
 * Represents a practical task specific to a license category.
 * 
 * @package App\Models
 */
class CategoryTask extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'category_id',
        'task_name',
        'description',
        'order',
    ];

    /**
     * Get the license category that owns this task.
     * 
     * @return BelongsTo
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(LicenseCategory::class, 'category_id');
    }
}
