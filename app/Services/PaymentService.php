<?php

namespace App\Services;

use App\Mail\PaymentReceiptMail;
use App\Models\Payment;
use App\Models\Student;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Payment Service
 * 
 * Handles all business logic related to payments.
 * The Global Scope automatically filters payments by branch_id.
 * 
 * @package App\Services
 */
class PaymentService extends BaseService
{
    /**
     * Get all payments for the current user's branch.
     * 
     * Global Scope automatically filters by branch_id.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator
     */
    public function getAllPayments(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Payment::query()->withTrashed();

        // Apply filters
        if (isset($filters['student_id'])) {
            $query->where('student_id', $filters['student_id']);
        }

        if (isset($filters['date_from'])) {
            $query->where('payment_date', '>=', $filters['date_from']);
        }

        if (isset($filters['date_to'])) {
            $query->where('payment_date', '<=', $filters['date_to']);
        }

        return $query->with(['student', 'branch'])
            ->orderBy('payment_date', 'desc')
            ->paginate($perPage);
    }

    /**
     * Get a payment by ID.
     * 
     * Global Scope ensures the payment belongs to user's branch.
     * 
     * @param int $id
     * @return Payment
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getPaymentById(int $id): Payment
    {
        // Global Scope automatically filters by branch_id
        return Payment::with(['student', 'branch'])->findOrFail($id);
    }

    /**
     * Process a payment for a student.
     * 
     * Creates a payment record and updates student balance.
     * Uses database transaction to ensure data integrity.
     * Global Scope ensures the student belongs to user's branch.
     * 
     * @param array $data Payment data
     * @return Payment
     * @throws \Exception
     */
    public function processPayment(array $data): Payment
    {
        $user = $this->getUser();

        // Ensure student exists and belongs to user's branch (Global Scope handles this)
        // Use database transaction with row-level lock to prevent concurrent balance race conditions
        return DB::transaction(function () use ($data) {
            $student = Student::lockForUpdate()->findOrFail($data['student_id']);

            // SECURITY: Set branch_id server-side from student - never trust frontend
            $data['branch_id'] = $student->branch_id;

            // Set payment_date to today if not provided
            if (!isset($data['payment_date'])) {
                $data['payment_date'] = now();
            }

            // Create the payment
            $payment = Payment::create($data);

            // Update student's paid amount and balance
            $student->paid_amount = round($student->paid_amount + $data['amount'], 2);
            $student->balance = round($student->package_price - $student->paid_amount, 2);
            $student->save();

            Log::info('Payment recorded', [
                'payment_id' => $payment->id,
                'student_id' => $student->id,
                'branch_id' => $payment->branch_id,
                'amount' => $payment->amount,
                'recorded_by' => auth()->id(),
            ]);

            // Queue payment receipt email AFTER transaction commits so SMTP issues never roll back payments
            if (!empty($student->email) && filter_var($student->email, FILTER_VALIDATE_EMAIL)) {
                DB::afterCommit(function () use ($payment, $student) {
                    Mail::to($student->email)->queue(new PaymentReceiptMail($payment, $student));
                });
            }

            return $payment->load(['student', 'branch']);
        });
    }

    /**
     * Update an existing payment.
     * 
     * Global Scope ensures user can only update payments from their branch.
     * 
     * @param int $id
     * @param array $data
     * @return Payment
     */
    public function updatePayment(int $id, array $data): Payment
    {
        // Global Scope ensures this payment belongs to user's branch
        $payment = $this->getPaymentById($id);
        $payment->update($data);

        return $payment->fresh(['student', 'branch']);
    }

    /**
     * Delete a payment (soft delete).
     * 
     * Global Scope ensures user can only delete payments from their branch.
     * 
     * @param int $id
     * @return bool
     */
    public function deletePayment(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            $payment = Payment::lockForUpdate()->findOrFail($id);

            if (!$payment->trashed() && $payment->student_id) {
                $student = Student::lockForUpdate()->find($payment->student_id);
                if ($student) {
                    $student->paid_amount = max(0, round($student->paid_amount - $payment->amount, 2));
                    $student->balance = round($student->package_price - $student->paid_amount, 2);
                    $student->save();
                }
            }

            Log::warning('Payment deleted', [
                'payment_id' => $payment->id,
                'student_id' => $payment->student_id,
                'branch_id' => $payment->branch_id,
                'amount' => $payment->amount,
                'deleted_by' => auth()->id(),
            ]);

            return $payment->delete();
        });
    }

    /**
     * Get payments for a specific student.
     * 
     * @param int $studentId
     * @return Collection
     */
    public function getStudentPayments(int $studentId): Collection
    {
        // Global Scope ensures student belongs to user's branch
        $student = Student::findOrFail($studentId);
        
        return Payment::where('student_id', $studentId)
            ->with('branch')
            ->orderBy('payment_date', 'desc')
            ->get();
    }

    /**
     * Calculate total paid amount by a student up to a specific payment.
     * 
     * useful for generating historical receipts.
     * 
     * @param int $paymentId
     * @param int $studentId
     * @return float
     */
    public function calculateTotalPaidUntil(int $paymentId, int $studentId): float
    {
        return Payment::where('student_id', $studentId)
            ->where('id', '<=', $paymentId)
            ->sum('amount');
    }
}

