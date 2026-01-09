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
 * Welcome Student Mail
 * 
 * Mailable class for sending welcome email to newly registered students.
 * Implements ShouldQueue for background processing.
 * 
 * @package App\Mail
 */
class WelcomeStudentMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * The student instance.
     * 
     * @var Student
     */
    public Student $student;

    /**
     * Create a new message instance.
     * 
     * @param Student $student
     */
    public function __construct(Student $student)
    {
        $this->student = $student;
    }

    /**
     * Get the message envelope.
     * 
     * @return Envelope
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Welcome to ' . config('app.name') . ' - Registration Confirmation',
        );
    }

    /**
     * Get the message content definition.
     * 
     * @return Content
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.welcome-student',
            with: [
                'student' => $this->student,
                'appName' => config('app.name'),
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
