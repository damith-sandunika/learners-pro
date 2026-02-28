<?php

namespace App\Mail;

use App\Models\Student;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * New Student Notification Mail
 *
 * Sent to Super Admins when a new student is registered (for awareness).
 *
 * @package App\Mail
 */
class NewStudentNotificationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Student $student;

    public string $branchName;

    public function __construct(Student $student, string $branchName)
    {
        $this->student = $student;
        $this->branchName = $branchName;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Student Registered: ' . $this->student->full_name . ' – ' . config('app.name'),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.new-student-notification',
            with: [
                'student' => $this->student,
                'branchName' => $this->branchName,
                'appName' => config('app.name'),
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
