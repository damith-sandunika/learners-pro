<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\Student;
use App\Support\BrandHelper;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class LayoutSettingController extends Controller
{
    public function index(): Response
    {
        $latestPayment = Payment::with(['student:id,full_name,nic,index_number,branch_id', 'student.branch:id,name,address,phone'])
            ->latest('id')
            ->first();
        $fallbackStudent = Student::with('branch:id,name,address,phone')->latest('id')->first(['id', 'full_name', 'nic', 'index_number', 'branch_id']);
        $fallbackBranch = Branch::orderBy('id')->first(['id', 'name', 'address', 'phone']);
        $branch = $latestPayment?->student?->branch ?? $fallbackStudent?->branch ?? $fallbackBranch;
        $student = $latestPayment?->student ?? $fallbackStudent;

        return Inertia::render('Settings/Layout', [
            'billLayout' => BrandHelper::billLayoutConfig(),
            'logoUrl' => BrandHelper::logoUrl(),
            'previewPayment' => [
                'id' => $latestPayment?->id ?? 1001,
                'payment_date' => $latestPayment?->payment_date ?? now()->toDateString(),
                'amount' => (float) ($latestPayment?->amount ?? 15000),
                'payment_method' => $latestPayment?->payment_method ?? 'Cash',
                'remarks' => $latestPayment?->remarks ?? 'Course installment payment',
            ],
            'previewStudent' => [
                'full_name' => $student?->full_name ?? 'Sample Student',
                'nic' => $student?->nic ?? '200012345678',
                'index_number' => $student?->index_number ?? 'IDX-001',
                'branch' => $branch ? [
                    'name' => $branch->name,
                    'address' => $branch->address,
                    'phone' => $branch->phone,
                ] : null,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'bill_show_logo' => ['boolean'],
            'bill_logo_width' => ['required', 'integer', 'min:32', 'max:180'],
            'bill_header_title' => ['required', 'string', 'max:120'],
            'bill_header_size' => ['required', 'integer', 'min:12', 'max:32'],
            'bill_header_bold' => ['boolean'],
            'bill_header_subtitle' => ['nullable', 'string', 'max:180'],
            'bill_subtitle_size' => ['required', 'integer', 'min:9', 'max:20'],
            'bill_subtitle_bold' => ['boolean'],
            'bill_show_branch' => ['boolean'],
            'bill_show_address' => ['boolean'],
            'bill_show_phone' => ['boolean'],
            'bill_branch_size' => ['required', 'integer', 'min:9', 'max:18'],
            'bill_branch_bold' => ['boolean'],
            'bill_show_receipt_no' => ['boolean'],
            'bill_show_date' => ['boolean'],
            'bill_show_student' => ['boolean'],
            'bill_show_nic' => ['boolean'],
            'bill_show_method' => ['boolean'],
            'bill_show_remarks' => ['boolean'],
            'bill_font_size' => ['required', 'integer', 'min:10', 'max:18'],
            'bill_body_bold' => ['boolean'],
            'bill_amount_size' => ['required', 'integer', 'min:14', 'max:32'],
            'bill_amount_bold' => ['boolean'],
            'bill_accent_color' => ['required', 'string', 'max:20'],
            'bill_footer_message' => ['nullable', 'string', 'max:255'],
            'bill_footer_size' => ['required', 'integer', 'min:9', 'max:18'],
            'bill_footer_bold' => ['boolean'],
            'bill_terms' => ['nullable', 'string', 'max:1000'],
            'bill_show_system_note' => ['boolean'],
        ]);

        foreach ($validated as $key => $val) {
            $stored = is_bool($val) ? ($val ? '1' : '0') : (string) ($val ?? '');
            Setting::setValue($key, $stored);
        }

        $tenantId = (function_exists('tenancy') && tenancy()->initialized) ? (string) tenant('id') : 'central';
        Cache::forget("bill_layout_config:{$tenantId}");

        return back()->with('success', 'Bill print layout updated successfully.');
    }
}
