<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\BranchShift;
use App\Models\CashBookSession;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\Student;
use App\Models\User;
use App\Services\PaymentService;
use App\Services\PettyCashService;
use App\UserRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinancialAndIsolationInvariantsTest extends TestCase
{
    use RefreshDatabase;

    public function test_payment_updates_branch_open_cash_book_even_when_opened_by_another_user(): void
    {
        $branch = Branch::create(['name' => 'Colombo', 'address' => 'Main St']);
        $staff = User::factory()->create(['role' => UserRole::STAFF->value, 'branch_id' => $branch->id]);
        $manager = User::factory()->create(['role' => UserRole::MANAGER->value, 'branch_id' => $branch->id]);

        $session = CashBookSession::create([
            'branch_id' => $branch->id,
            'user_id' => $staff->id,
            'opening_cash' => 1000,
            'status' => 'open',
            'opened_at' => now(),
        ]);

        $student = Student::create([
            'branch_id' => $branch->id,
            'index_number' => '001',
            'full_name' => 'Test Student',
            'nic' => '200012345678',
            'phone' => '0771234567',
            'package_price' => 20000,
            'paid_amount' => 0,
            'balance' => 20000,
            'status' => 'active',
        ]);

        $this->actingAs($manager);
        $payment = app(PaymentService::class)->processPayment([
            'student_id' => $student->id,
            'amount' => 5000,
            'payment_method' => 'Cash',
            'payment_date' => now()->toDateString(),
        ]);

        $session->refresh();
        $student->refresh();

        $this->assertEquals(5000.0, (float) $session->total_cash_in);
        $this->assertEquals(6000.0, $session->currentCashBalance());
        $this->assertEquals(5000.0, (float) $student->paid_amount);
        $this->assertEquals(15000.0, (float) $student->balance);
        $this->assertNotNull($payment->id);
    }

    public function test_payment_edit_and_delete_reconcile_cash_book_and_student_balance(): void
    {
        $branch = Branch::create(['name' => 'Kandy', 'address' => 'Peradeniya Rd']);
        $manager = User::factory()->create(['role' => UserRole::MANAGER->value, 'branch_id' => $branch->id]);

        BranchShift::create([
            'branch_id' => $branch->id,
            'shift_date' => now()->toDateString(),
            'opened_by' => $manager->id,
            'opening_cash' => 2000,
            'status' => 'open',
            'opened_at' => now(),
        ]);

        $session = CashBookSession::create([
            'branch_id' => $branch->id,
            'user_id' => $manager->id,
            'opening_cash' => 2000,
            'status' => 'open',
            'opened_at' => now(),
        ]);

        $student = Student::create([
            'branch_id' => $branch->id,
            'index_number' => '002',
            'full_name' => 'Nimal Perera',
            'nic' => '200112345678',
            'phone' => '0777654321',
            'package_price' => 15000,
            'paid_amount' => 0,
            'balance' => 15000,
            'status' => 'active',
        ]);

        $this->actingAs($manager);
        $payment = app(PaymentService::class)->processPayment([
            'student_id' => $student->id,
            'amount' => 6000,
            'payment_method' => 'Cash',
            'payment_date' => now()->toDateString(),
        ]);

        $this->patch(route('payments.update', $payment->id), [
            'amount' => 8000,
            'payment_method' => 'Cash',
            'payment_date' => now()->toDateString(),
            'remarks' => 'Corrected amount',
        ])->assertRedirect();

        $session->refresh();
        $student->refresh();
        $this->assertEquals(8000.0, (float) $session->total_cash_in);
        $this->assertEquals(8000.0, (float) $student->paid_amount);
        $this->assertEquals(7000.0, (float) $student->balance);

        $this->delete(route('payments.destroy', $payment->id))->assertRedirect();

        $session->refresh();
        $student->refresh();
        $this->assertEquals(0.0, (float) $session->total_cash_in);
        $this->assertEquals(0.0, (float) $student->paid_amount);
        $this->assertEquals(15000.0, (float) $student->balance);
    }

    public function test_petty_cash_topup_deduct_and_insufficient_balance_guard(): void
    {
        $branch = Branch::create(['name' => 'Galle', 'address' => 'Fort']);
        $owner = User::factory()->create(['role' => UserRole::OWNER->value]);
        $this->actingAs($owner);

        $svc = app(PettyCashService::class);
        $svc->topUp($branch->id, 5000, 'Weekly float');
        $this->assertEquals(5000.0, $svc->getBalance($branch->id));

        $svc->deduct($branch->id, 1200, 'EXP-0001', 'Stationery');
        $this->assertEquals(3800.0, $svc->getBalance($branch->id));

        $this->expectException(\RuntimeException::class);
        $svc->deduct($branch->id, 4000, 'EXP-0002', 'Too large');
    }

    public function test_auto_close_branches_closes_open_shifts_and_cash_books(): void
    {
        $branch = Branch::create(['name' => 'Matara', 'address' => 'Beach Rd']);
        $manager = User::factory()->create(['role' => UserRole::MANAGER->value, 'branch_id' => $branch->id]);
        $this->actingAs($manager);

        Setting::setValue('branch_auto_close_time', '18:00');

        $shift = BranchShift::create([
            'branch_id' => $branch->id,
            'shift_date' => now()->toDateString(),
            'opened_by' => $manager->id,
            'opening_cash' => 1000,
            'status' => 'open',
            'opened_at' => now(),
        ]);

        $cb = CashBookSession::create([
            'branch_id' => $branch->id,
            'user_id' => $manager->id,
            'opening_cash' => 1000,
            'total_cash_in' => 4000,
            'total_cash_out' => 500,
            'status' => 'open',
            'opened_at' => now(),
        ]);

        $this->artisan('app:auto-close-branches', ['--force-time' => '18:05'])
            ->assertExitCode(0);

        $shift->refresh();
        $cb->refresh();
        $this->assertEquals('closed', $shift->status);
        $this->assertEquals('closed', $cb->status);
        $this->assertEquals(4500.0, (float) $cb->carried_forward_cash);
    }
}
