<?php

namespace App\Services;

use App\Helpers\BrandHelper;
use App\Http\Controllers\NotificationTemplateController;
use App\Models\NotificationTemplate;
use App\Models\Student;

class StudentNotificationService
{
    public function buildPendingPayload(string $templateKey, Student $student, array $extraVars = []): ?array
    {
        $template = NotificationTemplate::where('key', $templateKey)->first();

        if (!$template) {
            $default = collect(NotificationTemplateController::DEFAULTS)->firstWhere('key', $templateKey);
            if ($default) {
                $template = NotificationTemplate::create($default + ['is_active' => true]);
            }
        }

        if (!$template || !$template->is_active) {
            return null;
        }

        $student->loadMissing('branch');
        $schoolName = BrandHelper::name() ?: 'Learners Pro';

        $vars = array_merge([
            '{student_name}' => $student->full_name ?? '',
            '{index_number}' => $student->index_number ?? 'N/A',
            '{school_name}' => $schoolName,
            '{branch_name}' => $student->branch?->name ?? '',
            '{amount}' => isset($extraVars['amount']) ? 'LKR ' . number_format((float) $extraVars['amount'], 2) : '',
            '{balance}' => 'LKR ' . number_format((float) ($student->balance ?? 0), 2),
            '{date}' => $extraVars['date'] ?? now()->format('Y-m-d'),
            '{license_number}' => $student->license_number ?: ($extraVars['license_number'] ?? 'Pending'),
        ], $extraVars['raw'] ?? []);

        $subject = strtr((string) ($template->subject ?: $template->name), $vars);
        $body = strtr((string) $template->body, $vars);

        return [
            'event_key' => $templateKey,
            'title' => $template->name,
            'student_id' => $student->id,
            'student_name' => $student->full_name,
            'phone' => $student->phone,
            'email' => $student->email,
            'sms_text' => mb_substr($body, 0, 160),
            'email_subject' => $subject,
            'email_body' => $body,
        ];
    }
}
