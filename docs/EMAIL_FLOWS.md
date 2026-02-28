# Email Flows – Learners System

All automated emails by **recipient role** and **trigger**. Templates live in `resources/views/emails/` and Mailables in `app/Mail/`.

---

## 1. Students

| Trigger | Mailable | View | When |
|--------|----------|------|------|
| **Registration** | `WelcomeStudentMail` | `emails.welcome-student` | When a student is registered (with valid email). Sent from `StudentService::registerStudent()`. |
| **Payment received** | `PaymentReceiptMail` | `emails.payment-receipt` | When a payment is recorded for the student. Sent from `PaymentService::processPayment()`. |

---

## 2. Super Admin

| Trigger | Mailable | View | When |
|--------|----------|------|------|
| **Daily summary** | `DailySummaryReportMail` | `emails.daily-summary` (Markdown) | When a Branch Manager runs “Close system” for the day. Sent to **all Super Admins**. Triggered in `SystemCloseController::closeToday()`. |
| **New student registered** | `NewStudentNotificationMail` | `emails.new-student-notification` | When a new student is registered (optional). Sent to **all Super Admins**. Triggered in `StudentService::registerStudent()`. |

---

## 3. Staff (Branch Manager, Instructor, Receptionist)

| Trigger | Mailable | View | When |
|--------|----------|------|------|
| **Account created** | `WelcomeStaffMail` | `emails.welcome-staff` | When Super Admin or Branch Manager creates a new staff user. Contains login URL and “set/reset password” hint. Sent from `UserService::createUser()`. |

---

## 4. All users (with User account)

| Trigger | Mechanism | When |
|--------|------------|------|
| **Password reset** | Laravel `ResetPassword` notification | User requests “Forgot password” on login. |
| **Email verification** | Laravel `VerifyEmail` | After registration (if verification enabled). |

---

## Configuration

- **Mail driver:** `config/mail.php` (default: `env('MAIL_MAILER', 'log')`).
- **Queue:** `WelcomeStudentMail` and `PaymentReceiptMail` implement `ShouldQueue`; others can be queued if needed.
- **Recipients:** Always use stored email (students: `Student.email`, staff: `User.email`). Super Admins: `User::where('role', 'super_admin')->get()`.

---

## Quick reference

| Role | Emails they receive |
|------|----------------------|
| **Student** | Welcome (on registration), Payment receipt (on payment). |
| **Super Admin** | Daily summary (on branch close), New student notification (on student registration). |
| **Branch Manager / Instructor / Receptionist** | Welcome (on account creation). |
| **All (User)** | Password reset, Email verification (Laravel default). |
