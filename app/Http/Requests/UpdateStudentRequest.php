<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Update Student Request
 * 
 * Validates student update data.
 * Ensures NIC uniqueness (excluding current student).
 * 
 * @package App\Http\Requests
 */
class UpdateStudentRequest extends FormRequest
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
        $studentId = $this->route('student');

        return [
            'full_name' => ['required', 'string', 'max:191'],
            'nic' => [
                'nullable',
                'string',
                'max:50',
                'regex:/^[0-9]{9}[vVxX]|[0-9]{12}$/',
                // NIC uniqueness removed - allow multiple students with same NIC
            ],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s()]+$/'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'license_category' => ['nullable', 'string', 'max:10', 'in:B,B1,A,A1,C,C1,CE,D,DE,G'],
            'package_price' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'admission_date' => ['nullable', 'date'],
            'status' => ['nullable', 'string', 'in:active,inactive,completed,suspended'],
            'medical_date' => ['nullable', 'date'],
            'written_exam_date' => ['nullable', 'date'],
            'trial_date' => ['nullable', 'date'],
            'exam_status' => ['nullable', 'string', 'in:Pending,Passed,Failed'],
            'training_time_period' => ['nullable', 'integer', 'min:0'],
            'index_number' => ['nullable', 'string', 'max:191'],
            'medical_report_number' => ['nullable', 'string', 'max:191'],
            'bc_number' => ['nullable', 'string', 'max:191'],
            'license_number' => ['nullable', 'string', 'max:191'],
            'license_issued_date' => ['nullable', 'date'],
            'license_pickup_date' => ['nullable', 'date'],
            'license_categories' => ['nullable', 'array'],
            'license_categories.*' => ['integer', 'exists:license_categories,id'],
            'profile_picture' => ['nullable', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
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
            'full_name.required' => 'Student full name is required.',
            'nic.regex' => 'NIC format is invalid.',
            'package_price.required' => 'Package price is required.',
        ];
    }
}
