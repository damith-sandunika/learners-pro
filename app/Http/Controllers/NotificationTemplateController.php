<?php

namespace App\Http\Controllers;

use App\Models\NotificationTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationTemplateController extends Controller
{
    private const DEFAULTS = [
        ['key' => 'student_welcome', 'name' => 'Student Registration Welcome', 'channel' => 'sms', 'subject' => 'Welcome to {company_name}', 'body' => 'Welcome {student_name}! Your index number is {index_number}. Branch: {branch_name}.'],
        ['key' => 'payment_receipt', 'name' => 'Payment Confirmation', 'channel' => 'sms', 'subject' => 'Payment Receipt', 'body' => 'Thank you {student_name}. Payment of {amount} received on {date}. Remaining balance: {balance}.'],
        ['key' => 'exam_reminder', 'name' => 'Written Exam Reminder', 'channel' => 'sms', 'subject' => 'Exam Schedule', 'body' => 'Dear {student_name}, your written exam is scheduled on {date}. Please arrive 30 mins early.'],
        ['key' => 'trial_reminder', 'name' => 'Practical Trial Reminder', 'channel' => 'sms', 'subject' => 'Trial Schedule', 'body' => 'Dear {student_name}, your driving trial is on {date}. Bring your NIC & Learner Permit.'],
        ['key' => 'branch_close_summary', 'name' => 'Daily Branch Close Alert', 'channel' => 'email', 'subject' => 'Branch Close Summary - {branch_name}', 'body' => 'Branch {branch_name} closed on {date}. Total In: {total_in}, Total Out: {total_out}, Closing Cash: {closing_cash}.'],
    ];

    public function index(): Response
    {
        if (NotificationTemplate::count() === 0) {
            foreach (self::DEFAULTS as $tpl) {
                NotificationTemplate::create($tpl + ['is_active' => true]);
            }
        }

        return Inertia::render('Notifications/Templates', [
            'templates' => NotificationTemplate::orderBy('id')->paginate(15),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:191', 'alpha_dash', 'unique:notification_templates,key'],
            'name' => ['required', 'string', 'max:191'],
            'channel' => ['required', 'in:sms,email,push'],
            'subject' => ['nullable', 'string', 'max:191'],
            'body' => ['required', 'string', 'max:1000'],
        ]);

        NotificationTemplate::create($validated + ['is_active' => true]);
        return back()->with('success', 'Notification template created.');
    }

    public function update(Request $request, NotificationTemplate $template): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:191'],
            'channel' => ['required', 'in:sms,email,push'],
            'subject' => ['nullable', 'string', 'max:191'],
            'body' => ['required', 'string', 'max:1000'],
            'is_active' => ['boolean'],
        ]);

        $template->update($validated);
        return back()->with('success', 'Template updated successfully.');
    }

    public function toggle(NotificationTemplate $template): RedirectResponse
    {
        $template->update(['is_active' => !$template->is_active]);
        return back()->with('success', 'Template status updated.');
    }
}
