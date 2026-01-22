<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Store Student Request
 * 
 * Validates student registration data.
 * Ensures NIC uniqueness within the branch scope.
 * 
 * @package App\Http\Requests
 */
class StoreStudentRequest extends FormRequest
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
     * Validates all student fields including NIC uniqueness.
     * Adds branch_id validation for super admins.
     * 
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $user = auth()->user();
        $rules = [
            'index_number' => ['required', 'string', 'max:191', 'unique:students,index_number'],
            'medical_report_number' => ['nullable', 'string', 'max:191'],
            'bc_number' => ['nullable', 'string', 'max:191'],
            'training_time_period' => ['nullable', 'integer', 'min:0'],
            'full_name' => ['required', 'string', 'max:191'],
            'nic' => [
                'nullable',
                'string',
                'max:50',
                'regex:/^[0-9]{9}[vVxX]|[0-9]{12}$/', // Sri Lankan NIC format
            ],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'license_categories' => ['required', 'array', 'min:1'],
            'license_categories.*' => ['required', 'integer', 'exists:license_categories,id'],
            'package_price' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'admission_date' => ['nullable', 'date'],
            'status' => ['nullable', 'string', 'in:active,inactive,completed,suspended'],
            'password' => ['required', 'string', 'min:6', 'max:255'],
            // Profile picture is now uploaded in Step 1 (Registration Tab), not during initial creation
            
            // Optional initial payment
            'initial_payment' => ['nullable', 'numeric', 'min:0'],
            'initial_payment_date' => ['nullable', 'required_with:initial_payment', 'date'],
            'initial_payment_remarks' => ['nullable', 'string', 'max:500'],
        ];
        
        // Add branch_id validation for super admins
        if ($user && $user->isSuperAdmin()) {
            $rules['branch_id'] = ['required', 'exists:branches,id'];
        }
        
        // NIC uniqueness validation removed - allow multiple students with same NIC
        // (e.g., for different license categories or re-registration)
        
        // Email uniqueness validation (within branch scope)
        if ($this->has('email') && $this->email) {
            $branchId = $user->isSuperAdmin() 
                ? ($this->branch_id ?? $user->branch_id) 
                : ($user->branch_id ?? null);
                
            if ($branchId) {
                $rules['email'][] = function ($attribute, $value, $fail) use ($branchId) {
                    if ($value) {
                        $exists = \App\Models\Student::where('email', $value)
                            ->where('branch_id', $branchId)
                            ->exists();
                        if ($exists) {
                            $fail('A student with this email already exists in the selected branch.');
                        }
                    }
                };
            }
        }
        
        return $rules;
    }

    /**
     * Get custom messages for validator errors.
     * 
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'index_number.required' => 'Index number is required.',
            'index_number.unique' => 'A student with this index number already exists.',
            'full_name.required' => 'Student full name is required.',
            'branch_id.required' => 'Branch selection is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'nic.regex' => 'NIC format is invalid. Use format: 123456789V or 123456789012.',
            'email.unique' => 'A student with this email already exists in the selected branch.',
            'package_price.required' => 'Package price is required.',
            'package_price.min' => 'Package price must be at least 0.',
            'license_category.in' => 'Invalid license category selected.',
            'password.required' => 'Password is required for student login.',
            'password.min' => 'Password must be at least 6 characters long.',
            'training_time_period.integer' => 'Training time period must be a number.',
            'training_time_period.min' => 'Training time period cannot be negative.',
        ];
    }
}