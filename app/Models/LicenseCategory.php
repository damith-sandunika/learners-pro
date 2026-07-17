<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

use App\Traits\BelongsToBranch;

/**
 * LicenseCategory Model
 * 
 * Represents a custom license category with associated tasks.
 * 
 * @package App\Models
 */
class LicenseCategory extends Model
{
    use BelongsToBranch;
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'letter',
        'name',
        'description',
        'vehicle_list',
        'image',
        'branch_id',
    ];

    /**
     * Get all tasks for this category.
     * 
     * @return HasMany
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(CategoryTask::class, 'category_id')->orderBy('order');
    }

    /**
     * Get all students enrolled in this license category.
     * 
     * @return BelongsToMany
     */
    public function students(): BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'student_license_categories')
            ->withPivot('status', 'result_date')
            ->withTimestamps();
    }
}
