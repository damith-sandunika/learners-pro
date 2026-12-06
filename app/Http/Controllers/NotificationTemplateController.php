<?php

namespace App\Http\Controllers;

use App\Models\NotificationTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationTemplateController extends Controller
{
    public const DEFAULTS = [
        ['key' => 'student_welcome', 'name' => 'Student Registration Welcome', 'channel' => 'sms', 'subject' => 'Welcome to {school_name}', 'body' => 'Welcome to {school_name}, {student_name}! Your Index No: {index_number}. Branch: {branch_name}.'],
        ['key' => 'payment_receipt', 'name' => 'Payment Confirmation', 'channel' => 'sms', 'subject' => 'Payment Receipt - {school_name}', 'body' => 'Thank you {student_name}! Payment of {amount} received on {date}. Balance: {balance}.'],
        ['key' => 'written_exam_scheduled', 'name' => 'Written Exam Date Inform', 'channel' => 'sms', 'subject' => 'Written Exam Date - {school_name}', 'body' => 'Dear {student_name}, your Written Exam is scheduled for {date}. Please arrive 30 mins early.'],
        ['key' => 'trial_scheduled', 'name' => 'Practical Trial Date Inform', 'channel' => 'sms', 'subject' => 'Practical Trial Date - {school_name}', 'body' => 'Dear {student_name}, your Practical Trial is on {date}. Please bring your NIC & Learner Permit.'],
        ['key' => 'written_exam_passed', 'name' => 'Written Exam Passed', 'channel' => 'sms', 'subject' => 'Congratulations! Written Exam Passed', 'body' => 'Congratulations {student_name}! You PASSED the Written Exam on {date}. Prepare for Practical Training!'],
        ['key' => 'trial_passed', 'name' => 'Practical Trial Passed', 'channel' => 'sms', 'subject' => 'Congratulations! Practical Trial Passed', 'body' => 'Congratulations {student_name}! You PASSED your Practical Trial on {date}. License processing next!'],
        ['key' => 'license_issued', 'name' => 'License Issued & Thank You', 'channel' => 'sms', 'subject' => 'License Issued - Thank You!', 'body' => 'Congrats {student_name}! License {license_number} issued. Thank you for choosing {school_name}!'],
        ['key' => 'branch_close_summary', 'name' => 'Daily Branch Close Alert', 'channel' => 'email', 'subject' => 'Branch Close Summary - {branch_name}', 'body' => 'Branch {branch_name} closed on {date}. Total In: {total_in}, Total Out: {total_out}, Closing Cash: {closing_cash}.'],
    ];

    public function index(): Response
    {
        foreach (self::DEFAULTS as $tpl) {
            NotificationTemplate::firstOrCreate(
                ['key' => $tpl['key']],
                $tpl + ['is_active' => true]
            );
        }

        return Inertia::render('Notifications/Templates', [
            'templates' => NotificationTemplate::orderBy('id')->paginate(20),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $maxBody = $request->input('channel') === 'sms' ? 160 : 1000;
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:191', 'alpha_dash', 'unique:notification_templates,key'],
            'name' => ['required', 'string', 'max:191'],
            'channel' => ['required', 'in:sms,email,push'],
            'subject' => ['nullable', 'string', 'max:191'],
            'body' => ['required', 'string', "max:{$maxBody}"],
        ]);

        NotificationTemplate::create($validated + ['is_active' => true]);
        return back()->with('success', 'Notification template created.');
    }

    public function update(Request $request, NotificationTemplate $template): RedirectResponse
    {
        $maxBody = $request->input('channel') === 'sms' ? 160 : 1000;
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:191'],
            'channel' => ['required', 'in:sms,email,push'],
            'subject' => ['nullable', 'string', 'max:191'],
            'body' => ['required', 'string', "max:{$maxBody}"],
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
