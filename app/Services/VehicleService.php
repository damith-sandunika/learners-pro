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
            if ($user->isSuperAdmin()) {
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

        // Get all vehicles (Global Scope automatically filters by branch_id)
        $vehicles = Vehicle::with('branch')->get();

        // Enrich each vehicle with expiry information
        return $vehicles->map(function ($vehicle) use ($today, $expiryDate) {
            $expiryInfo = [];
            
            // Check license expiry (only if not null and within next 14 days)
            if ($vehicle->license_expiry) {
                $licenseDate = \Carbon\Carbon::parse($vehicle->license_expiry)->startOfDay();
                // Include if date is between today (inclusive) and expiryDate (inclusive)
                if ($licenseDate->gte($today) && $licenseDate->lte($expiryDate)) {
                    $daysUntilExpiry = $today->diffInDays($licenseDate, false);
                    $expiryInfo[] = [
                        'type' => 'license',
                        'label' => 'License',
                        'expiry_date' => $vehicle->license_expiry->format('Y-m-d'),
                        'days_remaining' => $daysUntilExpiry,
                        'days_until_expiry' => $daysUntilExpiry,
                        'is_expired' => false,
                    ];
                }
            }
            
            // Check insurance expiry
            if ($vehicle->insurance_expiry) {
                $insuranceDate = \Carbon\Carbon::parse($vehicle->insurance_expiry)->startOfDay();
                if ($insuranceDate->gte($today) && $insuranceDate->lte($expiryDate)) {
                    $daysUntilExpiry = $today->diffInDays($insuranceDate, false);
                    $expiryInfo[] = [
                        'type' => 'insurance',
                        'label' => 'Insurance',
                        'expiry_date' => $vehicle->insurance_expiry->format('Y-m-d'),
                        'days_remaining' => $daysUntilExpiry,
                        'days_until_expiry' => $daysUntilExpiry,
                        'is_expired' => false,
                    ];
                }
            }
            
            // Check emission test expiry
            if ($vehicle->emission_test_expiry) {
                $emissionDate = \Carbon\Carbon::parse($vehicle->emission_test_expiry)->startOfDay();
                if ($emissionDate->gte($today) && $emissionDate->lte($expiryDate)) {
                    $daysUntilExpiry = $today->diffInDays($emissionDate, false);
                    $expiryInfo[] = [
                        'type' => 'emission_test',
                        'label' => 'Emission Test',
                        'expiry_date' => $vehicle->emission_test_expiry->format('Y-m-d'),
                        'days_remaining' => $daysUntilExpiry,
                        'days_until_expiry' => $daysUntilExpiry,
                        'is_expired' => false,
                    ];
                }
            }

            // Only include vehicles that have at least one expiring document
            if (!empty($expiryInfo)) {
                return [
                    'vehicle' => $vehicle,
                    'expiry_info' => $expiryInfo,
                ];
            }

            return null;
        })->filter(function ($item) {
            // Filter out null items (vehicles with no expiring documents)
            return $item !== null;
        })->flatMap(function ($item) {
            // Expand each vehicle into individual alerts (one per expiry_info)
            return collect($item['expiry_info'])->map(function ($expiry) use ($item) {
                return [
                    'vehicle' => $item['vehicle'],
                    'expiry_info' => [$expiry], // Single expiry per alert
                    'days_until_expiry' => $expiry['days_until_expiry'], // For sorting
                ];
            });
        })->sortBy(function ($item) {
            // Sort by days_until_expiry ascending (most urgent first - fewest days at top)
            return $item['days_until_expiry'];
        })->values(); // Re-index collection
    }
}

