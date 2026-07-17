<?php

namespace App\Services;

use App\Models\Expense;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Expense Service
 * 
 * Handles all business logic related to expenses.
 * Implements branch-level data isolation via Global Scope.
 * 
 * @package App\Services
 */
class ExpenseService extends BaseService
{
    /**
     * Get all expenses for the current user's branch.
     * 
     * The Global Scope automatically filters by branch_id, so we don't need
     * to manually scope here. Super admins will see all expenses.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator|Collection
     */
    public function getAllExpenses(array $filters = [], int $perPage = 15)
    {
        $query = Expense::query();

        // Apply filters
        if (isset($filters['category']) && $filters['category'] !== '') {
            $query->where('category', $filters['category']);
        }

        if (isset($filters['date_from']) && $filters['date_from'] !== '') {
            $query->whereDate('expense_date', '>=', $filters['date_from']);
        }

        if (isset($filters['date_to']) && $filters['date_to'] !== '') {
            $query->whereDate('expense_date', '<=', $filters['date_to']);
        }

        if (isset($filters['search']) && $filters['search'] !== '') {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        if (isset($filters['branch_id']) && $filters['branch_id'] !== '') {
            $query->where('branch_id', $filters['branch_id']);
        }

        if (isset($filters['staff_id']) && $filters['staff_id'] !== '') {
            $query->where('staff_id', $filters['staff_id']);
        }

        $query->with(['branch', 'vehicle', 'staff', 'createdBy'])
            ->orderBy('expense_date', 'desc')
            ->orderBy('created_at', 'desc');

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get an expense by ID.
     * 
     * The Global Scope automatically ensures the expense belongs to the
     * user's branch. If not, findOrFail will throw ModelNotFoundException.
     * 
     * @param int $id
     * @return Expense
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getExpenseById(int $id): Expense
    {
        // Global Scope automatically filters by branch_id
        return Expense::with(['branch', 'vehicle', 'staff', 'createdBy'])->findOrFail($id);
    }

    /**
     * Create a new expense.
     * 
     * Automatically sets branch_id for non-super-admin users.
     * Super admins must provide branch_id or it will use their branch_id if available.
     * 
     * @param array $data
     * @return Expense
     * @throws \Exception
     */
    public function createExpense(array $data): Expense
    {
        $user = $this->getUser();

        // SECURITY: Set branch_id server-side - never trust frontend
        if (!isset($data['branch_id']) || $data['branch_id'] === null) {
            if ($user->isSuperAdmin()) {
                // Super admins must provide branch_id or use their branch_id if available
                $data['branch_id'] = $user->getBranchId();
                
                // If super admin has no branch_id and none provided, throw error - they must select a branch
                if (!$data['branch_id']) {
                    throw new \Exception('Branch ID is required. Please select a branch for this expense.');
                }
            } else {
                // Regular users always use their branch_id
                $data['branch_id'] = $user->getBranchId();
            }
        }

        // Set default expense_date if not provided
        if (!isset($data['expense_date'])) {
            $data['expense_date'] = now();
        }

        // Clear vehicle_id and staff_id if not applicable to category
        $category = $data['category'] ?? '';
        if (!in_array($category, ['Fuel', 'Service'])) {
            $data['vehicle_id'] = null;
        }
        if ($category !== 'Salary') {
            $data['staff_id'] = null;
        }
        if (!in_array($category, ['Rent', 'Bills'])) {
            $data['reference_period'] = null;
        }

        // Set the user who created the expense
        $data['created_by'] = $user->id;

        return Expense::create($data);
    }

    /**
     * Update an existing expense.
     * 
     * Global Scope ensures user can only update expenses from their branch.
     * 
     * @param int $id
     * @param array $data
     * @return Expense
     */
    public function updateExpense(int $id, array $data): Expense
    {
        // Global Scope ensures this expense belongs to user's branch
        $expense = $this->getExpenseById($id);
        $expense->update($data);

        return $expense->fresh();
    }

    /**
     * Delete an expense (soft delete).
     * 
     * Global Scope ensures user can only delete expenses from their branch.
     * 
     * @param int $id
     * @return bool
     */
    public function deleteExpense(int $id): bool
    {
        // Global Scope ensures this expense belongs to user's branch
        $expense = $this->getExpenseById($id);
        return $expense->delete();
    }

    /**
     * Get total expenses for a date range.
     * 
     * Global Scope automatically filters by branch_id.
     * 
     * @param \Carbon\Carbon|null $startDate
     * @param \Carbon\Carbon|null $endDate
     * @return float
     */
    public function getTotalExpenses(?\Carbon\Carbon $startDate = null, ?\Carbon\Carbon $endDate = null): float
    {
        $query = Expense::query();

        if ($startDate) {
            $query->whereDate('expense_date', '>=', $startDate->toDateString());
        }

        if ($endDate) {
            $query->whereDate('expense_date', '<=', $endDate->toDateString());
        }

        return (float) $query->sum('amount');
    }

    /**
     * Get expense categories.
     * 
     * @return array<string>
     */
    public static function getCategories(): array
    {
        return [
            'Fuel',
            'Service',
            'Salary',
            'Utilities',
            'Rent',
            'Other',
        ];
    }
}

