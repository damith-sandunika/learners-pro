<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePaymentRequest;
use App\Models\ChangeLog;
use App\Models\Payment;
use App\Models\Student;
use App\Services\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Payment Controller
 * 
 * Handles all payment-related HTTP requests.
 * Uses PaymentService for business logic.
 * All operations are automatically scoped to user's branch via Global Scope.
 * 
 * @package App\Http\Controllers
 */
class PaymentController extends Controller
{
    /**
     * Payment Service instance.
     * 
     * @var PaymentService
     */
    protected PaymentService $paymentService;

    /**
     * Constructor.
     * 
     * @param PaymentService $paymentService
     */
    public function __construct(PaymentService $paymentService)
    {
        $this->paymentService = $paymentService;
    }

    /**
     * Display a listing of payments.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $filters = [
            'student_id' => $request->get('student_id'),
            'date_from' => $request->get('date_from'),
            'date_to' => $request->get('date_to'),
        ];

        $payments = $this->paymentService->getAllPayments($filters, 15);

        $students = \App\Models\Student::orderBy('full_name')
            ->limit(250)
            ->get(['id', 'full_name', 'index_number', 'nic', 'package_price', 'paid_amount', 'balance']);

        return Inertia::render('Payments/Index', [
            'payments' => $payments,
            'filters' => $filters,
            'students' => $students,
            'bankAccounts' => \App\Models\CompanyBankAccount::where('is_active', true)->orderByDesc('is_default')->get(['id', 'bank_name', 'account_number', 'is_default']),
        ]);
    }

    public function store(StorePaymentRequest $request): RedirectResponse
    {
        try {
            return DB::transaction(function () use ($request) {
                $payment = $this->paymentService->processPayment($request->validated());
                $payment->loadMissing('student');
                if ($payment->student && ($pending = app(\App\Services\StudentNotificationService::class)->buildPendingPayload('payment_receipt', $payment->student, ['amount' => $payment->amount, 'date' => optional($payment->payment_date)->format('Y-m-d') ?? now()->toDateString()]))) {
                    session()->flash('pending_notification', $pending);
                }

                return redirect()
                    ->back()
                    ->with('print_payment_id', $payment->id)
                    ->with('success', 'Payment recorded successfully.');
            });
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to record payment: ' . $e->getMessage());
        }
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_method' => ['required', 'string', 'in:Cash,Bank'],
            'payment_date' => ['required', 'date'],
            'remarks' => ['nullable', 'string', 'max:500'],
            'edit_reason' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            return DB::transaction(function () use ($id, $validated) {
                $payment = Payment::findOrFail($id);
                $user = auth()->user();
                if ($user && !$user->isSaasAdmin() && !$user->isOwner() && $payment->branch_id !== $user->branch_id) {
                    abort(403, 'You do not have permission to edit this payment.');
                }

                $student = Student::lockForUpdate()->findOrFail($payment->student_id);

                $oldValues = [
                    'amount' => (float) $payment->amount,
                    'payment_method' => $payment->payment_method,
                    'payment_date' => $payment->payment_date ? \Carbon\Carbon::parse($payment->payment_date)->toDateString() : null,
                    'remarks' => $payment->remarks,
                ];

                $payment->update([
                    'amount' => $validated['amount'],
                    'payment_method' => $validated['payment_method'],
                    'payment_date' => $validated['payment_date'],
                    'remarks' => $validated['remarks'] ?? null,
                ]);

                $this->paymentService->adjustLedgerOnChange(
                    $payment,
                    (float) $oldValues['amount'],
                    (string) $oldValues['payment_method'],
                    (float) $payment->amount,
                    (string) $payment->payment_method,
                    'Payment edited'
                );

                $totalPaid = round($student->payments()->sum('amount'), 2);
                $student->paid_amount = $totalPaid;
                $student->balance = round($student->package_price - $totalPaid, 2);
                $student->save();

                $newValues = [
                    'amount' => (float) $payment->amount,
                    'payment_method' => $payment->payment_method,
                    'payment_date' => \Carbon\Carbon::parse($payment->payment_date)->toDateString(),
                    'remarks' => $payment->remarks,
                ];

                $changedOld = [];
                $changedNew = [];
                foreach ($newValues as $k => $v) {
                    if ((string) ($oldValues[$k] ?? '') !== (string) ($v ?? '')) {
                        $changedOld[$k] = $oldValues[$k];
                        $changedNew[$k] = $v;
                    }
                }

                if (!empty($changedNew)) {
                    ChangeLog::record(
                        $payment->branch_id,
                        'payments',
                        $payment->id,
                        'PMT-' . str_pad((string) $payment->id, 6, '0', STR_PAD_LEFT) . ' (' . $student->full_name . ')',
                        'updated',
                        $validated['edit_reason'] ?? 'Payment updated',
                        $changedOld,
                        $changedNew
                    );
                }

                return redirect()->back()->with('success', 'Payment updated successfully.');
            });
        } catch (\Exception $e) {
            return redirect()->back()->withInput()->with('error', 'Failed to update payment: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified payment.
     * 
     * Uses database transaction to ensure balance is recalculated correctly.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
        try {
            return \DB::transaction(function () use ($id) {
                // Get payment before deletion to update student balance
                $payment = $this->paymentService->getPaymentById($id);
                
                if (!$payment) {
                    throw new \Exception('Payment not found.');
                }

                // Load student relationship explicitly
                $payment->load('student');
                $student = $payment->student;

                if (!$student) {
                    // Payment exists but student doesn't - just delete the payment
                    $this->paymentService->deletePayment($id);
                    return redirect()
                        ->back()
                        ->with('success', 'Payment deleted successfully.');
                }

                // Store student ID and payment snapshot before deletion
                $studentId = $student->id;
                $oldAmount = (float) $payment->amount;
                $oldMethod = (string) ($payment->payment_method ?? 'Cash');

                // Delete payment
                $this->paymentService->deletePayment($id);

                $this->paymentService->adjustLedgerOnChange(
                    $payment,
                    $oldAmount,
                    $oldMethod,
                    0.0,
                    $oldMethod,
                    'Payment deleted'
                );

                // Reload student to get fresh data
                $student = \App\Models\Student::find($studentId);
                
                if (!$student) {
                    // Student was deleted - payment is already deleted
                    return redirect()
                        ->back()
                        ->with('success', 'Payment deleted successfully.');
                }

                // Recalculate student balance
                $student->refresh();
                $totalPaid = round($student->payments()->sum('amount'), 2);
                $student->paid_amount = $totalPaid;
                $student->balance = round($student->package_price - $totalPaid, 2);
                $student->save();

                return redirect()
                    ->back()
                    ->with('success', 'Payment deleted successfully.');
            });
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete payment: ' . $e->getMessage());
        }
    }

    public function printReceipt(int $id)
    {
        $payment = $this->paymentService->getPaymentById($id);
        
        if (!$payment) {
            abort(404, 'Payment not found.');
        }

        $payment->load(['student.branch', 'student.licenseCategories']);
        
        // Calculate historical balance (Balance at the time of this payment)
        $totalPaidUntilNow = round($this->paymentService->calculateTotalPaidUntil($payment->id, $payment->student_id), 2);
        $historicalBalance = round($payment->student->package_price - $totalPaidUntilNow, 2);

        // Get branch settings
        $branchId = $payment->student->branch_id;
        $settings = \App\Models\Setting::where('branch_id', $branchId)->pluck('value', 'key')->toArray();

        return view('payments.print.receipt', [
            'payment' => $payment,
            'student' => $payment->student,
            'new_balance' => $historicalBalance,
            'settings' => $settings,
        ]);
    }
}
