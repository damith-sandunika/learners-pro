<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Store Vehicle Request
 * 
 * Validates vehicle creation data.
 * 
 * @package App\Http\Requests
 */
class StoreVehicleRequest extends FormRequest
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
            'vehicle_number.required' => 'Vehicle number is required.',
            'vehicle_number.unique' => 'A vehicle with this number already exists.',
            'model.required' => 'Vehicle model is required.',
            'type.required' => 'Vehicle type is required.',
            'type.in' => 'Invalid vehicle type. Must be Manual or Auto.',
            'last_service_date.before_or_equal' => 'Service date cannot be in the future.',
            'branch_id.required' => 'Branch selection is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'vehicle_photo.image' => 'Vehicle photo must be an image file.',
            'vehicle_photo.mimes' => 'Vehicle photo must be a JPEG, PNG, JPG, or GIF file.',
            'vehicle_photo.max' => 'Vehicle photo must not exceed 5MB.',
            'license_issued_date.before_or_equal' => 'License issued date cannot be in the future.',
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
        $rules = [
            'vehicle_number' => ['required', 'string', 'max:50', 'unique:vehicles,vehicle_number'],
            'model' => ['required', 'string', 'max:100'],
            'vehicle_photo' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'], // 5MB max
            'type' => ['required', 'string', 'in:Manual,Auto'],
            'last_service_date' => ['nullable', 'date', 'before_or_equal:today'],
            'license_issued_date' => ['nullable', 'date', 'before_or_equal:today'],
            'license_expiry' => ['nullable', 'date'],
            'insurance_expiry' => ['nullable', 'date'],
            'emission_test_expiry' => ['nullable', 'date'],
            'is_active' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
        
        // Add branch_id validation for super admins
        if ($user && $user->isSuperAdmin()) {
            $rules['branch_id'] = ['required', 'exists:branches,id'];
        }
        
        return $rules;
    }
}
