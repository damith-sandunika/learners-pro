<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAndRouteAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    private function openShiftAndCashBookFor(User $user): void
    {
        \App\Models\BranchShift::create([
            'branch_id' => $user->branch_id,
            'shift_date' => now()->toDateString(),
            'opened_by' => $user->id,
            'opening_cash' => 5000,
            'status' => 'open',
            'opened_at' => now(),
        ]);

        \App\Models\CashBookSession::create([
            'branch_id' => $user->branch_id,
            'user_id' => $user->id,
            'opening_cash' => 5000,
            'status' => 'open',
            'opened_at' => now(),
        ]);
    }

    public function test_manager_can_access_branch_operations_but_not_owner_or_saas_routes(): void
    {
        $branch = Branch::create(['name' => 'Galle Branch']);
        $manager = User::factory()->manager($branch->id)->create();
        $this->openShiftAndCashBookFor($manager);

        $this->actingAs($manager);

        $this->get(route('students.index'))->assertOk();
        $this->get(route('users.index'))->assertOk();
        $this->get(route('payments.index'))->assertOk();
        $this->get(route('expenses.index'))->assertOk();
        $this->get(route('sessions.index'))->assertOk();
        $this->get(route('dsr-reports.index'))->assertOk();
        $this->get(route('branch-settings.index'))->assertOk();
        $this->post(route('branch-settings.update'), [
            'name' => 'Galle Branch Updated',
            'phone' => '0912233445',
        ])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertSame('Galle Branch Updated', $branch->fresh()->name);

        // Owner/SaaS only routes must be denied (redirected or 403)
        $this->assertTrue(in_array($this->get(route('license-categories.index'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('reports.index'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('settings.index'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('branches.index'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('saas-admin.companies.index'))->status(), [302, 403]));
    }

    public function test_owner_can_access_owner_routes_and_branches_but_not_saas_routes(): void
    {
        $owner = User::factory()->owner(null)->create();

        $this->actingAs($owner);

        $this->get(route('dashboard'))->assertOk();
        $this->get(route('branches.index'))->assertOk();
        $this->post(route('branches.store'), [
            'name' => 'Matara Branch',
            'address' => 'Main Road, Matara',
            'phone' => '0412223344',
        ])->assertRedirect(route('branches.index'));
        $this->assertDatabaseHas('branches', ['name' => 'Matara Branch']);
        $this->get(route('students.index'))->assertOk();
        $this->get(route('users.index'))->assertOk();
        $this->get(route('reports.index'))->assertOk();
        $this->get(route('settings.index'))->assertOk();

        // SaaS-admin only routes must be forbidden for owner
        $this->assertTrue(in_array($this->get(route('saas-admin.companies.index'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('saas-admin.databases.index'))->status(), [302, 403]));
    }

    public function test_instructor_cannot_login_or_access_admin_routes(): void
    {
        $branch = Branch::create(['name' => 'Kurunegala Branch']);
        $instructor = User::factory()->instructor($branch->id)->create();

        // Instructor login is blocked
        $this->post('/login', [
            'email' => $instructor->email,
            'password' => 'password',
        ]);
        $this->assertGuest();

        // Direct route access is denied (redirected or 403)
        $this->actingAs($instructor);
        $this->assertTrue(in_array($this->get(route('students.index'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('payments.index'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('dsr-reports.index'))->status(), [302, 403]));
    }

    public function test_dsr_report_print_succeeds_for_all_types(): void
    {
        $branch = Branch::create(['name' => 'Negombo Branch']);
        $otherBranch = Branch::create(['name' => 'Other Branch']);
        $manager = User::factory()->manager($branch->id)->create();

        \App\Models\Student::withoutGlobalScopes()->create([
            'branch_id' => $branch->id,
            'index_number' => 'IDX-DSR-001',
            'full_name' => 'DSR Student',
            'package_price' => 30000,
            'paid_amount' => 10000,
            'balance' => 20000,
            'status' => 'active',
        ]);

        $this->openShiftAndCashBookFor($manager);
        $this->actingAs($manager);

        $today = now()->toDateString();
        foreach (['dsr-01', 'dsr-02', 'dsr-03', 'dsr-04', 'dsr-05'] as $type) {
            $response = $this->get(route('dsr-reports.print', [
                'type' => $type,
                'date_from' => $today,
                'date_to' => $today,
                'exam_date' => $today,
                'trial_date' => $today,
                'index_number' => 'IDX-DSR-001',
            ]));
            $response->assertOk();
        }

        // Cross-branch DSR report access must be forbidden
        $this->get(route('dsr-reports.print', [
            'type' => 'dsr-01',
            'branch_id' => $otherBranch->id,
        ]))->assertStatus(403);
    }

    public function test_notifications_and_saas_admin_portal_routes(): void
    {
        $branch = Branch::create(['name' => 'Central Branch']);
        $manager = User::factory()->manager($branch->id)->create();
        $saasAdmin = User::factory()->saasAdmin()->create();

        // Manager can access Notifications Center, but not SaaS Admin portal
        $this->actingAs($manager);
        $this->get(route('notifications.index'))->assertOk();
        $this->assertTrue(in_array($this->get(route('saas-admin.subscriptions'))->status(), [302, 403]));
        $this->assertTrue(in_array($this->get(route('saas-admin.deploy'))->status(), [302, 403]));

        // SaaS Admin can access Companies, Databases, Subscriptions, Deploy Center, and Notifications (not Branches)
        $this->actingAs($saasAdmin);
        $this->get(route('notifications.index'))->assertOk();
        $this->get(route('saas-admin.companies.index'))->assertOk();
        $this->get(route('saas-admin.companies.create'))->assertOk();
        $this->get(route('saas-admin.databases.index'))->assertOk();
        $this->get(route('saas-admin.subscriptions'))->assertOk();
        $this->get(route('saas-admin.deploy'))->assertOk();
        $this->post(route('saas-admin.deploy.action'), ['action' => 'cache_clear'])->assertRedirect();
        $this->assertTrue(in_array($this->get(route('branches.index'))->status(), [302, 403]));
    }

    public function test_owner_has_global_branch_access_and_manager_can_only_create_staff_or_instructor(): void
    {
        $branchA = Branch::create(['name' => 'Branch A']);
        $branchB = Branch::create(['name' => 'Branch B']);

        $owner = User::factory()->owner(null)->create();
        $managerA = User::factory()->manager($branchA->id)->create();

        \App\Models\Student::withoutGlobalScopes()->create([
            'branch_id' => $branchA->id,
            'index_number' => 'IDX-A-1',
            'full_name' => 'Student A',
            'package_price' => 25000,
            'paid_amount' => 5000,
            'balance' => 20000,
            'status' => 'active',
        ]);
        \App\Models\Student::withoutGlobalScopes()->create([
            'branch_id' => $branchB->id,
            'index_number' => 'IDX-B-1',
            'full_name' => 'Student B',
            'package_price' => 25000,
            'paid_amount' => 5000,
            'balance' => 20000,
            'status' => 'active',
        ]);

        // Owner sees both branches
        $this->actingAs($owner);
        $this->assertSame(2, \App\Models\Student::count());

        // Manager A sees only Branch A
        $this->openShiftAndCashBookFor($managerA);
        $this->actingAs($managerA);
        $this->assertSame(1, \App\Models\Student::count());

        // Manager A cannot create staff for another branch (blocked by EnsureBranchAccess)
        $this->post(route('users.store'), [
            'name' => 'Cross Branch Staff',
            'email' => 'cross@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'staff',
            'branch_id' => $branchB->id,
        ])->assertStatus(403);

        // Manager A can create staff in Branch A
        $this->post(route('users.store'), [
            'name' => 'Branch A Staff',
            'email' => 'staffa@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'staff',
            'branch_id' => $branchA->id,
        ])->assertRedirect(route('users.index'));

        $createdStaff = User::where('email', 'staffa@example.com')->first();
        $this->assertNotNull($createdStaff);
        $this->assertSame($branchA->id, $createdStaff->branch_id);

        // Manager A cannot create an owner or manager
        $this->post(route('users.store'), [
            'name' => 'Unauthorized Manager',
            'email' => 'badmgr@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'manager',
            'branch_id' => $branchA->id,
        ])->assertSessionHasErrors('role');
    }

    public function test_suspended_tenant_domain_returns_403(): void
    {
        $tenant = \App\Models\Tenant::create([
            'id' => 'suspended-co',
            'company' => 'Suspended Driving Co',
            'email' => 'owner@suspended.test',
            'subdomain' => 'suspended-co',
            'status' => 'suspended',
        ]);
        $tenant->domains()->create(['domain' => 'suspended-co.localhost']);

        $this->get('http://suspended-co.localhost/login')->assertStatus(403);
    }

    public function test_saas_admin_subscriptions_and_company_provisioning_json_work(): void
    {
        $saasAdmin = User::factory()->saasAdmin()->create();
        $this->actingAs($saasAdmin);

        $this->get(route('saas-admin.subscriptions'))->assertOk();

        $this->postJson(route('saas-admin.companies.store'), [
            'company' => 'Active Learners Co',
            'subdomain' => 'active-learners',
            'owner_name' => 'Active Owner',
            'owner_email' => 'owner@activelearners.test',
            'owner_password' => 'Password@123',
            'owner_password_confirmation' => 'Password@123',
            'notification_enabled' => true,
            'sms_enabled' => true,
            'sms_balance' => 50,
        ])->assertCreated()
          ->assertJsonPath('tenant.id', 'active-learners')
          ->assertJsonStructure(['tenant' => ['id', 'name', 'database_name', 'url', 'login_url']]);
    }

    public function test_bank_accounts_cash_books_branch_shifts_templates_and_layout_work(): void
    {
        $branch = Branch::create(['name' => 'Kandy Branch']);
        $owner = User::factory()->owner(null)->create();
        $manager = User::factory()->manager($branch->id)->create();

        // Owner accesses Bank Accounts, Templates, Layout
        $this->actingAs($owner);
        $this->get(route('bank-accounts.index'))->assertOk();
        $this->get(route('bank-accounts.create'))->assertOk();
        $this->post(route('bank-accounts.store'), [
            'bank_name' => 'Commercial Bank',
            'account_name' => 'Learners Main',
            'account_number' => '100200300',
            'opening_balance' => 50000,
            'is_default' => true,
        ])->assertRedirect();
        $this->assertDatabaseHas('company_bank_accounts', ['bank_name' => 'Commercial Bank']);
        $createdBank = \App\Models\CompanyBankAccount::where('bank_name', 'Commercial Bank')->firstOrFail();
        $this->get(route('bank-accounts.edit', $createdBank->id))->assertOk();
        $this->get(route('bank-accounts.show', $createdBank->id))->assertOk();
        $this->get(route('bank-accounts.statement.pdf', $createdBank->id))->assertOk();

        $this->get(route('notification-templates.index'))->assertOk();
        $this->assertGreaterThanOrEqual(5, \App\Models\NotificationTemplate::count());
        $this->get(route('notifications.top-ups'))->assertOk();
        $this->post(route('notifications.top-ups.store'), [
            'package_name' => 'Starter 1000',
            'credits' => 1000,
            'amount' => 2500,
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->get(route('layout-settings.index'))->assertOk();
        $this->post(route('layout-settings.update'), [
            'bill_show_logo' => true,
            'bill_logo_width' => 80,
            'bill_header_title' => 'Saman Learners',
            'bill_header_size' => 20,
            'bill_header_bold' => true,
            'bill_header_subtitle' => 'Driving School',
            'bill_subtitle_size' => 12,
            'bill_subtitle_bold' => false,
            'bill_show_branch' => true,
            'bill_show_address' => true,
            'bill_show_phone' => true,
            'bill_branch_size' => 12,
            'bill_branch_bold' => true,
            'bill_show_receipt_no' => true,
            'bill_show_date' => true,
            'bill_show_student' => true,
            'bill_show_nic' => true,
            'bill_show_method' => true,
            'bill_show_remarks' => true,
            'bill_font_size' => 13,
            'bill_body_bold' => false,
            'bill_amount_size' => 22,
            'bill_amount_bold' => true,
            'bill_accent_color' => '#1e3a8a',
            'bill_footer_message' => 'Thank you!',
            'bill_footer_size' => 12,
            'bill_footer_bold' => true,
            'bill_show_system_note' => true,
        ])->assertRedirect()->assertSessionHasNoErrors();

        // Strict 2-stage gate: Branch shift closed -> redirect to dashboard; Branch open & Cash Book closed -> dashboard + cash-books only
        $this->actingAs($manager);
        $this->get(route('students.index'))->assertRedirect(route('dashboard'));
        $this->get(route('cash-books.index'))->assertRedirect(route('dashboard'));
        $this->get(route('dashboard'))->assertOk();
        $this->post(route('branch-shifts.open'), ['notes' => 'Morning open'])->assertRedirect();
        $shift = \App\Models\BranchShift::firstOrFail();

        $this->get(route('dashboard'))->assertOk();
        $this->get(route('students.index'))->assertRedirect(route('cash-books.index'));
        $this->get(route('cash-books.index'))->assertOk();
        $this->post(route('cash-books.open'), ['additional_opening_cash' => 5000])
            ->assertRedirect()
            ->assertSessionHasNoErrors();
        $this->get(route('students.index'))->assertOk();

        // Test auto-close command carries forward cash and closes shift & cash book
        \App\Models\Setting::setValue('branch_auto_close_time', '20:00');
        $this->artisan('app:auto-close-branches', ['--force-time' => '21:00'])->assertSuccessful();
        $this->assertSame('closed', $shift->fresh()->status);
        $this->assertSame('closed', \App\Models\CashBookSession::latest('id')->firstOrFail()->status);
        $this->assertEquals(5000.0, (float) \App\Models\CashBookSession::latest('id')->firstOrFail()->carried_forward_cash);

        // Manager cannot directly re-open once closed today; must request reopen & Owner approves
        $this->post(route('branch-shifts.open'), [])->assertRedirect();
        $this->assertSame('closed', $shift->fresh()->status);
        $this->post(route('branch-shifts.reopen-request'), ['reason' => 'Need to continue'])->assertRedirect();
        $reopenId = \App\Models\BranchReopenRequest::latest('id')->firstOrFail()->id;
        $this->actingAs($owner);
        $this->post(route('branch-shifts.reopen-review', $reopenId), ['status' => 'approved'])->assertRedirect();
        $this->assertSame('open', $shift->fresh()->status);

        $this->actingAs($manager);
        $this->post(route('cash-books.open'), ['additional_opening_cash' => 0])->assertRedirect();

        $session = \App\Models\CashBookSession::latest('id')->firstOrFail();
        $this->get(route('cash-books.show', $session->id))->assertOk();
        $this->get(route('cash-books.pdf', $session->id))->assertOk();
        $this->post(route('cash-books.entry', $session->id), [
            'direction' => 'in',
            'payment_method' => 'cash',
            'amount' => 1500,
            'description' => 'Test inflow',
        ])->assertRedirect()->assertSessionHasNoErrors();
        $bankAccount = \App\Models\CompanyBankAccount::create([
            'branch_id' => $manager->branch_id,
            'bank_name' => 'Test Bank',
            'account_name' => 'Main Account',
            'account_number' => '1234567890',
            'opening_balance' => 10000,
            'current_balance' => 10000,
            'is_active' => true,
        ]);
        $this->post(route('cash-books.close', $session->id), [
            'closing_cash' => 6500,
            'deposited_to_bank' => 2000,
            'company_bank_account_id' => $bankAccount->id,
            'notes' => 'End of shift',
        ])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertEquals(12000.0, (float) $bankAccount->fresh()->current_balance);
        $this->get(route('cash-books.logs'))->assertOk();

        $this->post(route('branch-shifts.close', $shift->id), ['closing_cash' => 5000])->assertRedirect();
        $this->post(route('branch-shifts.reopen-request'), ['reason' => 'Late payment entry'])->assertRedirect();

        $reopenReq = \App\Models\BranchReopenRequest::first();
        $this->actingAs($owner);
        $this->get(route('branch-logs.index', ['tab' => 'logs']))->assertOk();
        $this->get(route('branch-logs.index', ['tab' => 'reopen_requests']))->assertOk();
        $this->get(route('change-logs.index'))->assertOk();
        $this->post(route('branch-shifts.reopen-review', $reopenReq->id), ['status' => 'approved'])->assertRedirect();
        $this->assertSame('open', $shift->fresh()->status);
    }
}
