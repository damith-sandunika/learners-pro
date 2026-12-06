<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreVehicleRequest;
use App\Services\VehicleService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Vehicle Controller
 * 
 * Handles all vehicle-related HTTP requests.
 * Uses VehicleService for business logic.
 * All operations are automatically scoped to user's branch via Global Scope.
 * 
 * @package App\Http\Controllers
 */
class VehicleController extends Controller
{
    /**
     * Vehicle Service instance.
     * 
     * @var VehicleService
     */
    protected VehicleService $vehicleService;

    /**
     * Constructor.
     * 
     * @param VehicleService $vehicleService
     */
    public function __construct(VehicleService $vehicleService)
    {
        $this->vehicleService = $vehicleService;
    }

    /**
     * Display a listing of vehicles.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->get('search'),
            'type' => $request->get('type'),
            'is_active' => $request->get('is_active'),
        ];

        $vehicles = $this->vehicleService->getAllVehicles($filters, 15);

        return Inertia::render('Vehicles/Index', [
            'vehicles' => $vehicles,
            'filters' => $filters,
        ]);
    }

    /**
     * Show the form for creating a new vehicle.
     * 
     * @return Response
     */
    public function create(): Response
    {
        $user = auth()->user();
        
        // Get branches for selection (only for super admins)
        $branches = null;
        if ($user && ($user->isSaasAdmin() || $user->isOwner())) {
            $branches = \App\Models\Branch::orderBy('name')->get(['id', 'name']);
        }

        return Inertia::render('Vehicles/Create', [
            'branches' => $branches,
        ]);
    }

    /**
     * Store a newly created vehicle.
     * 
     * @param StoreVehicleRequest $request
     * @return RedirectResponse
     */
    public function store(StoreVehicleRequest $request): RedirectResponse
    {
        try {
            $vehicle = $this->vehicleService->createVehicle($request->validated());

            return redirect()
                ->route('vehicles.index')
                ->with('success', 'Vehicle added successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to add vehicle: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified vehicle.
     * 
     * @param int $id
     * @return Response
     */
    public function show(int $id): Response
    {
        $vehicle = $this->vehicleService->getVehicleById($id);
        
        // Load expenses related to this vehicle (Fuel/Service)
        $expenses = \App\Models\Expense::where('vehicle_id', $vehicle->id)
            ->with('staff')
            ->orderBy('expense_date', 'desc')
            ->get();

        return Inertia::render('Vehicles/Show', [
            'vehicle' => $vehicle->toArray(),
            'expenses' => $expenses->toArray(),
        ]);
    }

    /**
     * Show the form for editing the specified vehicle.
     * 
     * @param int $id
     * @return Response
     */
    public function edit(int $id): Response
    {
        $vehicle = $this->vehicleService->getVehicleById($id);

        return Inertia::render('Vehicles/Edit', [
            'vehicle' => $vehicle,
        ]);
    }

    /**
     * Update the specified vehicle.
     * 
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'vehicle_number' => ['sometimes', 'required', 'string', 'max:50', 'unique:vehicles,vehicle_number,' . $id],
            'model' => ['sometimes', 'required', 'string', 'max:100'],
            'type' => ['sometimes', 'required', 'string', 'in:Manual,Auto'],
            'last_service_date' => ['nullable', 'date', 'before_or_equal:today'],
            'license_issued_date' => ['nullable', 'date'],
            'license_expiry' => ['nullable', 'date'],
            'insurance_expiry' => ['nullable', 'date'],
            'emission_test_expiry' => ['nullable', 'date'],
            'is_active' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ], [
            'vehicle_number.required' => 'Vehicle number is required.',
            'vehicle_number.unique' => 'A vehicle with this number already exists.',
            'model.required' => 'Vehicle model is required.',
            'type.required' => 'Vehicle type is required.',
            'type.in' => 'Invalid vehicle type. Must be Manual or Auto.',
            'last_service_date.before_or_equal' => 'Service date cannot be in the future.',
        ]);

        try {
            $vehicle = $this->vehicleService->updateVehicle($id, $request->all());

            return redirect()
                ->route('vehicles.show', $vehicle->id)
                ->with('success', 'Vehicle updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update vehicle: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified vehicle.
     * 
     * Only super_admin or branch_manager can delete vehicles.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
        $user = auth()->user();
        
        // Authorization: Only super_admin or branch_manager can delete vehicles
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager())) {
            abort(403, 'Only Super Admins and Branch Managers can delete vehicles.');
        }

        try {
            $this->vehicleService->deleteVehicle($id);

            return redirect()
                ->route('vehicles.index')
                ->with('success', 'Vehicle deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete vehicle: ' . $e->getMessage());
        }
    }
}
