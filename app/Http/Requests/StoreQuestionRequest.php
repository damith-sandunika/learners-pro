<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Store Question Request
 * 
 * Validates question creation data.
 * 
 * @package App\Http\Requests
 */
class StoreQuestionRequest extends FormRequest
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
            'quiz_id' => ['required', 'integer', 'exists:quizzes,id'],
            'question_text' => ['required', 'string', 'max:2000'],
            'question_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'], // 5MB max
            'option_a' => ['required', 'string', 'max:2000'],
            'option_a_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
            'option_b' => ['required', 'string', 'max:2000'],
            'option_b_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
            'option_c' => ['required', 'string', 'max:2000'],
            'option_c_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
            'option_d' => ['required', 'string', 'max:2000'],
            'option_d_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
            'correct_option' => ['required', 'string', 'in:A,B,C,D'],
            'explanation' => ['nullable', 'string', 'max:2000'],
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
            'question_text.required' => 'Question text is required.',
            'question_text.max' => 'Question text cannot exceed 2000 characters.',
            'option_a.required' => 'Option A is required.',
            'option_b.required' => 'Option B is required.',
            'option_c.required' => 'Option C is required.',
            'option_d.required' => 'Option D is required.',
            'correct_option.required' => 'Correct answer is required.',
            'correct_option.in' => 'Invalid correct option. Must be A, B, C, or D.',
            'explanation.max' => 'Explanation cannot exceed 2000 characters.',
            'quiz_id.required' => 'Quiz/Paper selection is required.',
            'quiz_id.exists' => 'Selected quiz does not exist.',
            'question_image.image' => 'Question image must be an image file.',
            'question_image.mimes' => 'Question image must be a JPEG, PNG, JPG, or GIF file.',
            'question_image.max' => 'Question image must not exceed 5MB.',
            'option_a_image.image' => 'Option A image must be an image file.',
            'option_b_image.image' => 'Option B image must be an image file.',
            'option_c_image.image' => 'Option C image must be an image file.',
            'option_d_image.image' => 'Option D image must be an image file.',
        ];
    }
}
