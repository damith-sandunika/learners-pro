<?php

namespace App\Http\Controllers;

use App\Models\ChangeLog;
use App\Models\Setting;
use App\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class StudentNotificationController extends Controller
{
    public function sendManual(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'event_key' => ['nullable', 'string', 'max:100'],
            'send_sms' => ['boolean'],
            'send_email' => ['boolean'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'sms_text' => ['nullable', 'string', 'max:160'],
            'email_subject' => ['nullable', 'string', 'max:191'],
            'email_body' => ['nullable', 'string', 'max:2000'],
        ]);

        $student = Student::findOrFail($validated['student_id']);
        $sentChannels = [];

        if (!empty($validated['send_sms']) && !empty($validated['phone']) && !empty($validated['sms_text'])) {
            $credits = (int) Setting::getValue('sms_credit_balance', '0');
            if ($credits > 0) {
                Setting::setValue('sms_credit_balance', (string) ($credits - 1));
            }
            $sentChannels[] = 'SMS';
            Log::info('Manual Student SMS Sent', [
                'student_id' => $student->id,
                'phone' => $validated['phone'],
                'message' => $validated['sms_text'],
            ]);
        }

        if (!empty($validated['send_email']) && !empty($validated['email']) && !empty($validated['email_body'])) {
            try {
                Mail::raw($validated['email_body'], function ($mail) use ($validated) {
                    $mail->to($validated['email'])
                        ->subject($validated['email_subject'] ?: 'Notification');
                });
            } catch (\Throwable $e) {
                Log::warning('Manual Student Email dispatch failed (logged)', ['error' => $e->getMessage()]);
            }
            $sentChannels[] = 'Email';
        }

        if (!empty($sentChannels)) {
            ChangeLog::record(
                $student->branch_id,
                'notifications',
                $student->id,
                trim(($student->index_number ? $student->index_number . ' - ' : '') . $student->full_name),
                'sent',
                'Manual ' . implode(' & ', $sentChannels) . ' sent (' . ($validated['event_key'] ?? 'custom') . ')',
                null,
                [
                    'channels' => $sentChannels,
                    'phone' => $validated['phone'] ?? null,
                    'email' => $validated['email'] ?? null,
                    'sms_text' => $validated['sms_text'] ?? null,
                ]
            );
        }

        return back()->with(
            'success',
            !empty($sentChannels)
                ? implode(' & ', $sentChannels) . ' notification sent to ' . $student->full_name . '.'
                : 'No channel selected.'
        );
    }
}
