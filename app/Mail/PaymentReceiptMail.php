<?php

namespace App\Mail;

use App\Models\Payment;
use App\Models\Student;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Payment Receipt Mail
 * 
 * Mailable class for sending payment receipt email to students.
 * Implements ShouldQueue for background processing.
 * 
 * @package App\Mail
 */
class PaymentReceiptMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * The payment instance.
     * 
     * @var Payment
     */
    public Payment $payment;

    /**
     * The student instance.
     * 
     * @var Student
     */
    public Student $student;

    /**
     * Create a new message instance.
     * 
     * @param Payment $payment
     * @param Student $student
     */
    public function __construct(Payment $payment, Student $student)
    {
        $this->payment = $payment;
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
            subject: 'Payment Receipt - ' . config('app.name'),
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
            view: 'emails.payment-receipt',
            with: [
                'payment' => $this->payment,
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
