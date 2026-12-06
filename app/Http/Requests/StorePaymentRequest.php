<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Store Payment Request
 * 
 * Validates payment data.
 * Ensures student belongs to user's branch (via Global Scope).
 * 
 * @package App\Http\Requests
 */
class StorePaymentRequest extends FormRequest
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
            'amount' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'payment_date' => ['required', 'date', 'before_or_equal:today'],
            'payment_method' => ['nullable', 'string', 'max:50', 'in:Cash,Card,Bank,Bank Transfer,Credit,Cheque,Other'],
            'company_bank_account_id' => ['nullable', 'exists:company_bank_accounts,id'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($this->input('payment_method') === 'Cash') {
                $user = auth()->user();
                $hasOpen = $user && \App\Models\CashBookSession::where('user_id', $user->id)->where('status', 'open')->exists();
                if (!$hasOpen) {
                    $validator->errors()->add('payment_method', 'Cash payments require an open Cash Book shift.');
                }
            }
        });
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
            'amount.required' => 'Payment amount is required.',
            'amount.min' => 'Payment amount must be greater than 0.',
            'payment_date.required' => 'Payment date is required.',
            'payment_date.before_or_equal' => 'Payment date cannot be in the future.',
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
