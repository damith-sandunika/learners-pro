<?php

namespace Tests\Feature;

use App\Mail\PaymentReceiptMail;
use App\Models\Branch;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\Student;
use App\Models\User;
use App\Services\ExpenseService;
use App\Services\PaymentService;
use App\Services\StudentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PaymentAndPaginationTest extends TestCase
{
    use RefreshDatabase;

    public function test_payment_service_atomically_updates_balance_and_queues_receipt(): void
    {
        Mail::fake();

        $branch = Branch::create(['name' => 'Colombo Branch']);
        $manager = User::factory()->manager($branch->id)->create();
        $this->actingAs($manager);

        $student = Student::create([
            'branch_id' => $branch->id,
            'index_number' => 'IDX-PAY-001',
            'full_name' => 'Kamal Perera',
            'email' => 'kamal@example.com',
            'package_price' => 45000,
            'paid_amount' => 0,
            'balance' => 45000,
            'status' => 'active',
        ]);

        $service = app(PaymentService::class);
        $payment = $service->processPayment([
            'student_id' => $student->id,
            'amount' => 15000,
            'payment_method' => 'Cash',
            'remarks' => 'First installment',
        ]);

        $student->refresh();
        $this->assertEquals(15000.00, (float) $student->paid_amount);
        $this->assertEquals(30000.00, (float) $student->balance);
        $this->assertSame($branch->id, $payment->branch_id);

        Mail::assertQueued(PaymentReceiptMail::class, function (PaymentReceiptMail $mail) use ($student) {
            return $mail->hasTo($student->email);
        });

        // Reversing payment restores balance atomically
        $service->deletePayment($payment->id);
        $student->refresh();
        $this->assertEquals(0.00, (float) $student->paid_amount);
        $this->assertEquals(45000.00, (float) $student->balance);
        $this->assertSoftDeleted('payments', ['id' => $payment->id]);
    }

    public function test_services_enforce_default_pagination_of_15_per_page(): void
    {
        $branch = Branch::create(['name' => 'Kandy Branch']);
        $manager = User::factory()->manager($branch->id)->create();
        $this->actingAs($manager);

        $student = null;
        for ($i = 1; $i <= 20; $i++) {
            $student = Student::create([
                'branch_id' => $branch->id,
                'index_number' => "IDX-PG-{$i}",
                'full_name' => "Student {$i}",
                'package_price' => 30000,
                'paid_amount' => 0,
                'balance' => 30000,
                'status' => 'active',
            ]);

            Payment::create([
                'student_id' => $student->id,
                'branch_id' => $branch->id,
                'amount' => 1000,
                'payment_date' => now()->toDateString(),
                'payment_method' => 'Cash',
            ]);

            Expense::create([
                'branch_id' => $branch->id,
                'category' => 'Fuel',
                'amount' => 500,
                'expense_date' => now()->toDateString(),
                'created_by' => $manager->id,
            ]);
        }

        $studentsPage = app(StudentService::class)->getAllStudents();
        $paymentsPage = app(PaymentService::class)->getAllPayments();
        $expensesPage = app(ExpenseService::class)->getAllExpenses();

        $this->assertSame(15, $studentsPage->perPage());
        $this->assertCount(15, $studentsPage->items());

        $this->assertSame(15, $paymentsPage->perPage());
        $this->assertCount(15, $paymentsPage->items());

        $this->assertSame(15, $expensesPage->perPage());
        $this->assertCount(15, $expensesPage->items());
    }
}
