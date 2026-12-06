<?php

namespace App\Services;

use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection as SupportCollection;

/**
 * Vehicle Service
 * 
 * Handles all business logic related to vehicles.
 * Implements branch-level data isolation via Global Scope.
 * 
 * @package App\Services
 */
class VehicleService extends BaseService
{
    /**
     * Get all vehicles for the current user's branch.
     * 
     * The Global Scope automatically filters by branch_id, so we don't need
     * to manually scope here. Super admins will see all vehicles.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator|Collection
     */
    public function getAllVehicles(array $filters = [], int $perPage = 15)
    {
        $query = Vehicle::query();

        // Apply filters
        if (isset($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (isset($filters['is_active'])) {
            $query->where('is_active', $filters['is_active']);
        }

        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('vehicle_number', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%");
            });
        }

        $query->with('branch')
            ->orderBy('created_at', 'desc');

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get a vehicle by ID.
     * 
     * The Global Scope automatically ensures the vehicle belongs to the
     * user's branch. If not, findOrFail will throw ModelNotFoundException.
     * 
     * @param int $id
     * @return Vehicle
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getVehicleById(int $id): Vehicle
    {
        // Global Scope automatically filters by branch_id
        return Vehicle::with('branch', 'practicalSessions')->findOrFail($id);
    }

    /**
     * Create a new vehicle.
     * 
     * Automatically sets branch_id for non-super-admin users.
     * Super admins must provide branch_id or it will use their branch_id if available.
     * 
     * @param array $data
     * @return Vehicle
     * @throws \Exception
     */
    public function createVehicle(array $data): Vehicle
    {
        $user = $this->getUser();

        // Handle vehicle photo upload
        if (isset($data['vehicle_photo']) && $data['vehicle_photo'] instanceof \Illuminate\Http\UploadedFile) {
            $photo = $data['vehicle_photo'];
            $filename = time() . '_' . uniqid() . '.' . $photo->getClientOriginalExtension();
            $path = $photo->storeAs('vehicles', $filename, 'public');
            $data['vehicle_photo'] = $path;
        }

        // SECURITY: Set branch_id server-side - never trust frontend
        if (!isset($data['branch_id']) || $data['branch_id'] === null) {
            if ($user->isSaasAdmin()) {
                // Super admins must provide branch_id or use their branch_id if available
                $data['branch_id'] = $user->getBranchId();
                
                // If super admin has no branch_id and none provided, throw error - they must select a branch
                if (!$data['branch_id']) {
                    throw new \Exception('Branch ID is required. Please select a branch for this vehicle.');
                }
            } else {
                // Regular users always use their branch_id
                $data['branch_id'] = $user->getBranchId();
            }
        }

        // Set default is_active if not provided
        if (!isset($data['is_active'])) {
            $data['is_active'] = true;
        }

        return Vehicle::create($data);
    }

    /**
     * Update an existing vehicle.
     * 
     * Global Scope ensures user can only update vehicles from their branch.
     * 
     * @param int $id
     * @param array $data
     * @return Vehicle
     */
    public function updateVehicle(int $id, array $data): Vehicle
    {
        // Global Scope ensures this vehicle belongs to user's branch
        $vehicle = $this->getVehicleById($id);
        
        // Handle vehicle photo upload
        if (isset($data['vehicle_photo']) && $data['vehicle_photo'] instanceof \Illuminate\Http\UploadedFile) {
            // Delete old photo if exists
            if ($vehicle->vehicle_photo && \Storage::disk('public')->exists($vehicle->vehicle_photo)) {
                \Storage::disk('public')->delete($vehicle->vehicle_photo);
            }
            
            $photo = $data['vehicle_photo'];
            $filename = time() . '_' . uniqid() . '.' . $photo->getClientOriginalExtension();
            $path = $photo->storeAs('vehicles', $filename, 'public');
            $data['vehicle_photo'] = $path;
        }
        
        $vehicle->update($data);

        return $vehicle->fresh();
    }

    /**
     * Delete a vehicle (soft delete).
     * 
     * Global Scope ensures user can only delete vehicles from their branch.
     * 
     * @param int $id
     * @return bool
     */
    public function deleteVehicle(int $id): bool
    {
        // Global Scope ensures this vehicle belongs to user's branch
        $vehicle = $this->getVehicleById($id);
        return $vehicle->delete();
    }

    /**
     * Get vehicles with expiring documents (within next 14 days).
     * 
     * Checks license_expiry, insurance_expiry, and emission_test_expiry.
     * A vehicle is included if any of its documents expire within 14 days (including already expired).
     * Global Scope automatically filters by branch_id.
     * 
     * @param int $daysAhead Number of days to look ahead (default: 14)
     * @return SupportCollection
     */
    public function getExpiringSoonVehicles(int $daysAhead = 14): SupportCollection
    {
        $today = \Carbon\Carbon::now()->startOfDay();
        $expiryDate = $today->copy()->addDays($daysAhead);
        $fields = [
            'license_expiry' => ['type' => 'license', 'label' => 'License'],
            'insurance_expiry' => ['type' => 'insurance', 'label' => 'Insurance'],
            'emission_test_expiry' => ['type' => 'emission_test', 'label' => 'Emission Test'],
        ];

        $items = collect();
        foreach (Vehicle::with('branch')->get() as $vehicle) {
            foreach ($fields as $col => $meta) {
                if (!$vehicle->$col) {
                    continue;
                }
                $date = \Carbon\Carbon::parse($vehicle->$col)->startOfDay();
                if ($date->gte($today) && $date->lte($expiryDate)) {
                    $days = $today->diffInDays($date, false);
                    $items->push([
                        'vehicle' => $vehicle,
                        'expiry_info' => [[
                            'type' => $meta['type'],
                            'label' => $meta['label'],
                            'expiry_date' => $vehicle->$col->format('Y-m-d'),
                            'days_remaining' => $days,
                            'days_until_expiry' => $days,
                            'is_expired' => false,
                        ]],
                        'days_until_expiry' => $days,
                    ]);
                }
            }
        }

        return $items->sortBy('days_until_expiry')->values();
    }
}

