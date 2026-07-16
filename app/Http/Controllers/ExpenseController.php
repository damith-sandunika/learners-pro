<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreExpenseRequest;
use App\Services\ExpenseService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Expense Controller
 * 
 * Handles all expense-related HTTP requests.
 * Uses ExpenseService for business logic.
 * All operations are automatically scoped to user's branch via Global Scope.
 * 
 * @package App\Http\Controllers
 */
class ExpenseController extends Controller
{
    /**
     * Expense Service instance.
     * 
     * @var ExpenseService
     */
    protected ExpenseService $expenseService;

    /**
     * Constructor.
     * 
     * @param ExpenseService $expenseService
     */
    public function __construct(ExpenseService $expenseService)
    {
        $this->expenseService = $expenseService;
    }

    /**
     * Display a listing of expenses.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $filters = [
            'category' => $request->get('category'),
            'date_from' => $request->get('date_from'),
            'date_to' => $request->get('date_to'),
            'search' => $request->get('search'),
            'branch_id' => $request->get('branch_id'),
            'staff_id' => $request->get('staff_id'),
        ];

        $expenses = $this->expenseService->getAllExpenses($filters, 15);

        // Get categories for filter dropdown
        $categories = ExpenseService::getCategories();

        $user = auth()->user();
        
        // Get branches for super admins
        $branches = null;
        if ($user && $user->isSuperAdmin()) {
            $branches = \App\Models\Branch::orderBy('name')->get(['id', 'name']);
        }

        // Get vehicles for Fuel/Service expenses - include branch_id for filtering
        // For super admins, get all vehicles. For others, Global Scope handles filtering
        $vehiclesQuery = \App\Models\Vehicle::query();
        
        if ($user->isSuperAdmin()) {
            // Super admins see all vehicles, but we need branch_id for filtering
            $vehiclesQuery->withoutGlobalScopes();
        }
        
        $vehicles = $vehiclesQuery
            ->orderBy('vehicle_number')
            ->get(['id', 'vehicle_number', 'model', 'branch_id']);

        // Get staff for Salary expenses - include branch_id for filtering
        $staffQuery = \App\Models\User::whereIn('role', [
            \App\UserRole::INSTRUCTOR->value,
            \App\UserRole::BRANCH_MANAGER->value,
            \App\UserRole::RECEPTIONIST->value,
        ]);
        
        // For non-super-admins, filter by their branch
        if (!$user->isSuperAdmin() && $user->branch_id) {
            $staffQuery->where('branch_id', $user->branch_id);
        }
        
        $staff = $staffQuery->orderBy('name')->get(['id', 'name', 'email', 'branch_id']);

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
            'filters' => $filters,
            'categories' => $categories,
            'branches' => $branches,
            'vehicles' => $vehicles,
            'staff' => $staff,
        ]);
    }

    /**
     * Get instructor's salary history.
     * 
     * Fetches all salary expenses for the authenticated instructor.
     * 
     * @param Request $request
     * @return Response
     */
    public function instructorSalaries(Request $request): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isInstructor()) {
            abort(403, 'Only instructors can access this page.');
        }

        // Fetch all salary expenses for this instructor
        $expenses = \App\Models\Expense::where('category', 'Salary')
            ->where('staff_id', $user->id)
            ->orderBy('expense_date', 'desc')
            ->paginate(15);

        return Inertia::render('Instructor/Salaries', [
            'expenses' => $expenses,
        ]);
    }

    /**
     * Store a newly created expense.
     * 
     * @param StoreExpenseRequest $request
     * @return RedirectResponse
     */
    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        try {
            $expense = $this->expenseService->createExpense($request->validated());

            return redirect()
                ->route('expenses.index')
                ->with('success', 'Expense added successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to add expense: ' . $e->getMessage());
        }
    }

    /**
     * Update the specified expense.
     * 
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'category' => ['required', 'string', 'in:Fuel,Service,Salary,Utilities,Rent,Other'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'description' => ['nullable', 'string', 'max:1000'],
            'expense_date' => ['required', 'date', 'before_or_equal:today'],
        ], [
            'category.required' => 'Expense category is required.',
            'category.in' => 'Invalid expense category selected.',
            'amount.required' => 'Expense amount is required.',
            'amount.min' => 'Expense amount must be greater than 0.',
            'amount.max' => 'Expense amount is too large.',
            'expense_date.required' => 'Expense date is required.',
            'expense_date.before_or_equal' => 'Expense date cannot be in the future.',
            'description.max' => 'Description cannot exceed 1000 characters.',
        ]);

        try {
            $expense = $this->expenseService->updateExpense($id, $request->all());

            return redirect()
                ->route('expenses.index')
                ->with('success', 'Expense updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update expense: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified expense.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
        try {
            $this->expenseService->deleteExpense($id);

            return redirect()
                ->route('expenses.index')
                ->with('success', 'Expense deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete expense: ' . $e->getMessage());
        }
    }
}
