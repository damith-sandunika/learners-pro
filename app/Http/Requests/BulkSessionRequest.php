<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BulkSessionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        return $user && ($user->isSaasAdmin() || $user->isManager() || $user->isOwner() || $user->isInstructor());
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('put') || $this->isMethod('patch') || $this->routeIs('sessions.bulk-update');

        $rules = [
            'session_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'instructor_id' => ['nullable', 'exists:users,id'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['required', 'exists:students,id'],
        ];

        if ($isUpdate) {
            $rules['session_ids'] = ['required', 'array', 'min:1'];
            $rules['session_ids.*'] = ['required', 'exists:practical_sessions,id'];
            $rules['vehicle_id'] = ['nullable', 'exists:vehicles,id'];
        } else {
            $rules['session_type'] = ['required', 'string', 'in:Theory,Practical'];
            $rules['vehicle_id'] = $this->input('session_type') === 'Practical'
                ? ['required', 'exists:vehicles,id']
                : ['nullable', 'exists:vehicles,id'];
        }

        return $rules;
    }
}
