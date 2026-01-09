<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Store Expense Request
 * 
 * Validates expense creation data.
 * 
 * @package App\Http\Requests
 */
class StoreExpenseRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * 
     * @return bool
     */
    public function authorize(): bool
    {
        return true; // Authorization handled by middleware and policies
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */

    /**
     * Get custom messages for validator errors.
     * 
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'category.required' => 'Expense category is required.',
            'category.in' => 'Invalid expense category selected.',
            'amount.required' => 'Expense amount is required.',
            'amount.min' => 'Expense amount must be greater than 0.',
            'amount.max' => 'Expense amount is too large.',
            'expense_date.required' => 'Expense date is required.',
            'expense_date.before_or_equal' => 'Expense date cannot be in the future.',
            'description.max' => 'Description cannot exceed 1000 characters.',
            'branch_id.required' => 'Branch selection is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
        ];
    }

    /**
     * Prepare the data for validation.
     * 
     * For non-super-admin users, remove branch_id to ensure it's set server-side.
     * For super admins, allow branch_id if provided, otherwise will be validated.
     * 
     * @return void
     */
    protected function prepareForValidation(): void
    {
        $user = auth()->user();
        
        // For non-super-admin users, remove branch_id - it will be set server-side
        if (!$user || !$user->isSuperAdmin()) {
            $this->merge([
                'branch_id' => null,
            ]);
        }
        // For super admins, branch_id can be provided, but will be validated
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = auth()->user();
        $category = $this->input('category');
        
        $rules = [
            'category' => ['required', 'string', 'in:Fuel,Service,Salary,Utilities,Rent,Other'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'description' => ['nullable', 'string', 'max:1000'],
            'expense_date' => ['required', 'date', 'before_or_equal:today'],
            'vehicle_id' => ['nullable', 'exists:vehicles,id'],
            'staff_id' => ['nullable', 'exists:users,id'],
            'reference_period' => ['nullable', 'string', 'max:20'],
        ];
        
        // Conditional validation based on category
        if (in_array($category, ['Fuel', 'Service'])) {
            $rules['vehicle_id'] = ['required', 'exists:vehicles,id'];
        }
        
        if ($category === 'Salary') {
            $rules['staff_id'] = ['required', 'exists:users,id'];
        }
        
        if (in_array($category, ['Rent', 'Bills'])) {
            $rules['reference_period'] = ['required', 'string', 'max:20'];
        }
        
        // Add branch_id validation for super admins
        if ($user && $user->isSuperAdmin()) {
            $rules['branch_id'] = ['required', 'exists:branches,id'];
        }
        
        return $rules;
    }

    /**
     * Configure the validator instance.
     * 
     * Add custom validation to ensure vehicle/staff belong to selected branch.
     * 
     * @param \Illuminate\Contracts\Validation\Validator $validator
     * @return void
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $category = $this->input('category');
            $user = auth()->user();
            $branchId = $this->input('branch_id') ?: $user->branch_id;

            // Validate vehicle belongs to branch
            if (in_array($category, ['Fuel', 'Service']) && $this->input('vehicle_id')) {
                $vehicle = \App\Models\Vehicle::find($this->input('vehicle_id'));
                if ($vehicle && $vehicle->branch_id != $branchId) {
                    $validator->errors()->add('vehicle_id', 'The selected vehicle does not belong to the selected branch.');
                }
            }

            // Validate staff belongs to branch
            if ($category === 'Salary' && $this->input('staff_id')) {
                $staff = \App\Models\User::find($this->input('staff_id'));
                if ($staff && $staff->branch_id != $branchId) {
                    $validator->errors()->add('staff_id', 'The selected staff member does not belong to the selected branch.');
                }
            }
        });
    }
}
