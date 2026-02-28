<?php

namespace App\Mail;

use App\Models\User;
use App\UserRole;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Welcome Staff Mail
 *
 * Sent when a new staff member (Branch Manager, Instructor, Receptionist) is created.
 * Contains login URL and instructions to use Forgot Password if needed.
 *
 * @package App\Mail
 */
class WelcomeStaffMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public User $user;

    public function __construct(User $user)
    {
        $this->user = $user;
    }

    public function envelope(): Envelope
    {
        $roleRaw = $this->user->getRawOriginal('role') ?? ($this->user->role instanceof \BackedEnum ? $this->user->role->value : '');
        $roleLabel = match ($roleRaw) {
            'super_admin' => 'Super Admin',
            'branch_manager' => 'Branch Manager',
            'instructor' => 'Instructor',
            'receptionist' => 'Receptionist',
            default => 'Staff',
        };

        return new Envelope(
            subject: 'Welcome to ' . config('app.name') . ' – Your ' . $roleLabel . ' Account',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.welcome-staff',
            with: [
                'user' => $this->user,
                'appName' => config('app.name'),
                'loginUrl' => route('login'),
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
