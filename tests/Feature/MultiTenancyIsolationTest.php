<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\Student;
use App\Models\StudentDocument;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MultiTenancyIsolationTest extends TestCase
{
    use RefreshDatabase;

    private function createStudent(int $branchId, string $name, string $index): Student
    {
        return Student::withoutGlobalScopes()->create([
            'branch_id' => $branchId,
            'index_number' => $index,
            'full_name' => $name,
            'package_price' => 50000,
            'paid_amount' => 0,
            'balance' => 50000,
            'status' => 'active',
        ]);
    }

    public function test_branch_users_only_see_their_own_branch_records(): void
    {
        $branchA = Branch::create(['name' => 'Branch A']);
        $branchB = Branch::create(['name' => 'Branch B']);

        $managerA = User::factory()->manager($branchA->id)->create();
        $managerB = User::factory()->manager($branchB->id)->create();

        $studentA = $this->createStudent($branchA->id, 'Student Alpha', 'IDX-A-001');
        $studentB = $this->createStudent($branchB->id, 'Student Beta', 'IDX-B-001');

        Payment::withoutGlobalScopes()->create([
            'student_id' => $studentA->id,
            'branch_id' => $branchA->id,
            'amount' => 10000,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'Cash',
        ]);
        Payment::withoutGlobalScopes()->create([
            'student_id' => $studentB->id,
            'branch_id' => $branchB->id,
            'amount' => 20000,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'Cash',
        ]);

        Expense::withoutGlobalScopes()->create([
            'branch_id' => $branchA->id,
            'category' => 'Fuel',
            'amount' => 2500,
            'expense_date' => now()->toDateString(),
            'created_by' => $managerA->id,
        ]);
        Expense::withoutGlobalScopes()->create([
            'branch_id' => $branchB->id,
            'category' => 'Fuel',
            'amount' => 3500,
            'expense_date' => now()->toDateString(),
            'created_by' => $managerB->id,
        ]);

        StudentDocument::withoutGlobalScopes()->create([
            'student_id' => $studentA->id,
            'document_type' => 'NIC',
            'file_path' => 'docs/a.pdf',
            'file_name' => 'a.pdf',
            'file_size' => 100,
            'mime_type' => 'application/pdf',
        ]);
        StudentDocument::withoutGlobalScopes()->create([
            'student_id' => $studentB->id,
            'document_type' => 'NIC',
            'file_path' => 'docs/b.pdf',
            'file_name' => 'b.pdf',
            'file_size' => 100,
            'mime_type' => 'application/pdf',
        ]);

        // Manager A sees ONLY Branch A records
        $this->actingAs($managerA);
        $this->assertSame([$studentA->id], Student::pluck('id')->all());
        $this->assertSame([$branchA->id], Payment::pluck('branch_id')->all());
        $this->assertSame([$branchA->id], Expense::pluck('branch_id')->all());
        $this->assertSame([$studentA->id], StudentDocument::pluck('student_id')->all());
        $this->assertNull(Student::find($studentB->id));

        // Manager B sees ONLY Branch B records
        $this->actingAs($managerB);
        $this->assertSame([$studentB->id], Student::pluck('id')->all());
        $this->assertSame([$branchB->id], Payment::pluck('branch_id')->all());
        $this->assertSame([$branchB->id], Expense::pluck('branch_id')->all());
        $this->assertSame([$studentB->id], StudentDocument::pluck('student_id')->all());
        $this->assertNull(Student::find($studentA->id));

        // Super Admin sees ALL records across branches
        $saasAdmin = User::factory()->saasAdmin()->create();
        $this->actingAs($saasAdmin);
        $this->assertCount(2, Student::all());
        $this->assertCount(2, Payment::all());
        $this->assertCount(2, Expense::all());
        $this->assertCount(2, StudentDocument::all());
    }

    public function test_non_saas_user_with_null_branch_sees_zero_records_and_is_blocked_by_middleware(): void
    {
        $branch = Branch::create(['name' => 'Branch X']);
        $this->createStudent($branch->id, 'Student X', 'IDX-X-001');

        $orphanUser = User::factory()->create([
            'role' => 'manager',
            'branch_id' => null,
        ]);

        $this->actingAs($orphanUser);
        $this->assertCount(0, Student::all());
        $this->assertCount(0, Payment::all());

        $this->get(route('students.index'))->assertStatus(403);
        $this->get(route('payments.index'))->assertStatus(403);
    }

    public function test_cross_branch_student_route_returns_404(): void
    {
        $branchA = Branch::create(['name' => 'Branch 1']);
        $branchB = Branch::create(['name' => 'Branch 2']);
        $managerA = User::factory()->manager($branchA->id)->create();
        $studentB = $this->createStudent($branchB->id, 'Secret Student', 'IDX-SEC-001');

        $this->actingAs($managerA)
            ->get(route('students.show', $studentB->id))
            ->assertStatus(404);
    }
}
