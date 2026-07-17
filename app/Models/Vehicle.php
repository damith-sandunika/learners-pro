<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use App\VehicleType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Vehicle Model
 * 
 * Represents a vehicle in the fleet.
 * Each vehicle is strictly isolated to its branch for security.
 * 
 * @package App\Models
 */
use App\Traits\BelongsToBranch;

class Vehicle extends Model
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
        'vehicle_number',
        'model',
        'vehicle_photo',
        'type',
        'last_service_date',
        'license_issued_date',
        'license_expiry',
        'insurance_expiry',
        'emission_test_expiry',
        'is_active',
        'notes',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'last_service_date' => 'date',
            'license_issued_date' => 'date',
            'license_expiry' => 'date',
            'insurance_expiry' => 'date',
            'emission_test_expiry' => 'date',
            'is_active' => 'boolean',
            'type' => VehicleType::class,
        ];
    }

    /**
     * The "booted" method of the model.
     * 
     * Applies the BranchScope Global Scope to automatically filter
     * vehicles by the authenticated user's branch_id.
     * Super admins (with null branch_id) can see all vehicles.
     * 
     * @return void
     */
    protected static function booted(): void
    {
        // Apply Global Scope for multi-tenancy security
        static::addGlobalScope(new BranchScope);
    }

    /**
     * Get the branch that owns this vehicle.
     * 
     * @return BelongsTo
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    /**
     * Get all practical sessions for this vehicle.
     * 
     * @return HasMany
     */
    public function practicalSessions(): HasMany
    {
        return $this->hasMany(PracticalSession::class);
    }

    /**
     * Get all expenses related to this vehicle (Fuel/Service).
     * 
     * @return HasMany
     */
    public function expenses(): HasMany
    {
        return $this->hasMany(Expense::class);
    }
}
