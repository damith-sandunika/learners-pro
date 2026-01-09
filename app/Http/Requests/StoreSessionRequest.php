<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Store Session Request
 * 
 * Validates practical session booking data.
 * 
 * @package App\Http\Requests
 */
class StoreSessionRequest extends FormRequest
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
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'exists:students,id'],
            'vehicle_id' => ['required', 'exists:vehicles,id'],
            'instructor_id' => ['nullable', 'exists:users,id'],
            'session_date' => ['required', 'date', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'status' => ['nullable', 'string', 'in:Scheduled,Completed,Canceled'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     * 
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_id.required' => 'Student is required.',
            'student_id.exists' => 'Selected student does not exist or you do not have access.',
            'vehicle_id.required' => 'Vehicle is required.',
            'vehicle_id.exists' => 'Selected vehicle does not exist or you do not have access.',
            'session_date.required' => 'Session date is required.',
            'session_date.after_or_equal' => 'Session date cannot be in the past.',
            'end_time.after' => 'End time must be after start time.',
        ];
    }

    /**
     * Prepare the data for validation.
     * 
     * Removes any branch_id from the request to ensure it's set server-side.
     * 
     * @return void
     */
    protected function prepareForValidation(): void
    {
        // Remove branch_id from request - it will be set server-side for security
        $this->merge([
            'branch_id' => null,
        ]);
    }
}
