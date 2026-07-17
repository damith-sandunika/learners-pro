<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Student;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Branch Service
 * 
 * Handles all business logic related to branch management.
 * 
 * @package App\Services
 */
class BranchService extends BaseService
{
    /**
     * Get all branches.
     * 
     * Super admins see all branches, regular users see only their branch.
     * 
     * @return Collection
     */
    public function getAllBranches(): Collection
    {
        $user = $this->getUser();

        if ($user && $user->isSaasAdmin()) {
            return Branch::withCount(['students', 'users', 'payments', 'vehicles'])
                ->orderBy('name')
                ->get();
        }

        // Regular users see only their branch
        return Branch::where('id', $user->getBranchId())
            ->withCount(['students', 'users', 'payments', 'vehicles'])
            ->get();
    }

    /**
     * Get a branch by ID with all related data.
     * 
     * @param int $id
     * @return Branch
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getBranchWithDetails(int $id): Branch
    {
        $user = $this->getUser();

        // Super admins can view any branch
        if ($user && $user->isSaasAdmin()) {
            return Branch::with([
                'students' => function ($query) {
                    $query->orderBy('created_at', 'desc')->limit(100);
                },
                'users' => function ($query) {
                    $query->orderBy('name');
                },
                'vehicles' => function ($query) {
                    $query->orderBy('vehicle_number');
                },
            ])
            ->withCount(['students', 'users', 'payments', 'vehicles'])
            ->findOrFail($id);
        }

        // Regular users can only view their own branch
        $branch = Branch::where('id', $user->getBranchId())
            ->with([
                'students' => function ($query) {
                    $query->orderBy('created_at', 'desc')->limit(100);
                },
                'users' => function ($query) {
                    $query->orderBy('name');
                },
                'vehicles' => function ($query) {
                    $query->orderBy('vehicle_number');
                },
            ])
            ->withCount(['students', 'users', 'payments', 'vehicles'])
            ->findOrFail($id);

        return $branch;
    }

    /**
     * Create a new branch.
     * 
     * Only super admins can create branches.
     * 
     * @param array $data
     * @return Branch
     * @throws \Exception
     */
    public function createBranchWithOwner(array $data, array $ownerData): Branch
    {
        $user = $this->getUser();

        if (!$user || !$user->isSaasAdmin()) {
            throw new \Exception('Only super admins can create branches.');
        }

        return \Illuminate\Support\Facades\DB::transaction(function () use ($data, $ownerData) {
            $branch = Branch::create($data);

            User::create([
                'name' => $ownerData['owner_name'],
                'email' => $ownerData['owner_email'],
                'password' => \Illuminate\Support\Facades\Hash::make($ownerData['owner_password']),
                'role' => \App\UserRole::OWNER->value,
                'branch_id' => $branch->id,
            ]);

            return $branch;
        });
    }

    /**
     * Update an existing branch.
     * 
     * Only super admins can update branches.
     * 
     * @param int $id
     * @param array $data
     * @return Branch
     * @throws \Exception
     */
    public function updateBranch(int $id, array $data): Branch
    {
        $user = $this->getUser();

        if (!$user || !$user->isSaasAdmin()) {
            throw new \Exception('Only super admins can update branches.');
        }

        $branch = Branch::findOrFail($id);
        $branch->update($data);

        return $branch->fresh();
    }

    /**
     * Delete a branch.
     * 
     * Only super admins can delete branches.
     * 
     * @param int $id
     * @return bool
     * @throws \Exception
     */
    public function deleteBranch(int $id): bool
    {
        $user = $this->getUser();

        if (!$user || !$user->isSaasAdmin()) {
            throw new \Exception('Only super admins can delete branches.');
        }

        $branch = Branch::findOrFail($id);
        return $branch->delete();
    }
}


