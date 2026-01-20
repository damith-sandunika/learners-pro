@extends('reports.layout')

@section('title', 'Student Profile Report')

@section('report_title')
    <u>Student Profile Report</u>
@endsection

@section('content')
    <div class="report-info mb-2">
        Student: {{ $student->full_name }} | Index Number: {{ $student->index_number ?? 'N/A' }}
        | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('F d, Y h:i A') }}
    </div>

    <!-- Personal Information -->
    <div style="margin-bottom: 8mm; page-break-inside: avoid;">
        <div style="margin-bottom: 3mm; font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2mm;">
            Personal Information
        </div>
        <div style="display: table; width: 100%;">
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Full Name:</strong> {{ $student->full_name }}
                </div>
                <div style="display: table-cell; width: 50%; padding-bottom: 3mm;">
                    <strong>NIC Number:</strong> {{ $student->nic ?? 'N/A' }}
                </div>
            </div>
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Phone:</strong> {{ $student->phone ?? 'N/A' }}
                </div>
                <div style="display: table-cell; width: 50%; padding-bottom: 3mm;">
                    <strong>Email:</strong> {{ $student->email ?? 'N/A' }}
                </div>
            </div>
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Date of Birth:</strong> {{ $student->date_of_birth ? \Carbon\Carbon::parse($student->date_of_birth)->format('F d, Y') : 'N/A' }}
                </div>
                <div style="display: table-cell; width: 50%; padding-bottom: 3mm;">
                    <strong>License Category:</strong> {{ $student->license_category ?? 'N/A' }}
                </div>
            </div>
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Admission Date:</strong> {{ $student->admission_date ? \Carbon\Carbon::parse($student->admission_date)->format('F d, Y') : 'N/A' }}
                </div>
                <div style="display: table-cell; width: 50%; padding-bottom: 3mm;">
                    <strong>Status:</strong> {{ ucfirst($student->status) }}
                </div>
            </div>
        </div>
    </div>

    <!-- Financial Information -->
    <div style="margin-bottom: 8mm; page-break-inside: avoid;">
        <div style="margin-bottom: 3mm; font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2mm;">
            Financial Information
        </div>
        <div style="display: table; width: 100%;">
            <div style="display: table-row;">
                <div style="display: table-cell; width: 33.33%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Package Price:</strong> LKR {{ number_format($student->package_price ?? 0, 0) }}
                </div>
                <div style="display: table-cell; width: 33.33%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Total Paid:</strong> LKR {{ number_format($student->paid_amount ?? 0, 0) }}
                </div>
                <div style="display: table-cell; width: 33.33%; padding-bottom: 3mm;">
                    <strong>Outstanding Balance:</strong> LKR {{ number_format($student->balance ?? 0, 0) }}
                </div>
            </div>
        </div>
    </div>

    <!-- Exam Tracking -->
    @if($student->medical_date || $student->written_exam_date || $student->trial_date || $student->exam_status)
    <div style="margin-bottom: 8mm; page-break-inside: avoid;">
        <div style="margin-bottom: 3mm; font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2mm;">
            Exam Tracking
        </div>
        <div style="display: table; width: 100%;">
            @if($student->medical_date)
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Medical Date:</strong> {{ \Carbon\Carbon::parse($student->medical_date)->format('F d, Y') }}
                </div>
            </div>
            @endif
            @if($student->written_exam_date)
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Written Exam Date:</strong> {{ \Carbon\Carbon::parse($student->written_exam_date)->format('F d, Y') }}
                </div>
            </div>
            @endif
            @if($student->trial_date)
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Trial Date:</strong> {{ \Carbon\Carbon::parse($student->trial_date)->format('F d, Y') }}
                </div>
            </div>
            @endif
            @if($student->exam_status)
            <div style="display: table-row;">
                <div style="display: table-cell; width: 50%; padding-right: 5mm; padding-bottom: 3mm;">
                    <strong>Exam Status:</strong> {{ $student->exam_status->value ?? $student->exam_status }}
                </div>
            </div>
            @endif
        </div>
    </div>
    @endif

    <!-- Training Statistics -->
    @if(isset($statistics))
    <div style="margin-bottom: 8mm; page-break-inside: avoid;">
        <div style="margin-bottom: 3mm; font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2mm;">
            Training Statistics
        </div>
        <div style="display: table; width: 100%;">
            <div style="display: table-row;">
                <div style="display: table-cell; width: 25%; text-align: center; padding: 3mm; border: 1px solid #000000;">
                    <div style="font-size: 9pt; margin-bottom: 2mm;">Total Sessions</div>
                    <div style="font-size: 14pt; font-weight: bold;">{{ $statistics['total_sessions'] ?? 0 }}</div>
                </div>
                <div style="display: table-cell; width: 25%; text-align: center; padding: 3mm; border: 1px solid #000000;">
                    <div style="font-size: 9pt; margin-bottom: 2mm;">Completed</div>
                    <div style="font-size: 14pt; font-weight: bold;">{{ $statistics['completed_sessions'] ?? 0 }}</div>
                </div>
                <div style="display: table-cell; width: 25%; text-align: center; padding: 3mm; border: 1px solid #000000;">
                    <div style="font-size: 9pt; margin-bottom: 2mm;">Attended</div>
                    <div style="font-size: 14pt; font-weight: bold;">{{ $statistics['attended_sessions'] ?? 0 }}</div>
                </div>
                <div style="display: table-cell; width: 25%; text-align: center; padding: 3mm; border: 1px solid #000000;">
                    <div style="font-size: 9pt; margin-bottom: 2mm;">Attendance Rate</div>
                    <div style="font-size: 14pt; font-weight: bold;">{{ $statistics['attendance_rate'] ?? 0 }}%</div>
                </div>
            </div>
        </div>
    </div>
    @endif

    <!-- Payment History -->
    @if(isset($payments) && $payments->count() > 0)
    <div style="margin-bottom: 8mm; page-break-inside: avoid;">
        <div style="margin-bottom: 3mm; font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2mm;">
            Payment History
        </div>
        <table>
            <thead>
                <tr>
                    <th style="width: 30%;">Date</th>
                    <th style="width: 30%;">Amount</th>
                    <th style="width: 40%;">Remarks</th>
                </tr>
            </thead>
            <tbody>
                @foreach($payments as $payment)
                <tr>
                    <td>{{ \Carbon\Carbon::parse($payment->payment_date)->format('M d, Y') }}</td>
                    <td>LKR {{ number_format($payment->amount, 0) }}</td>
                    <td>{{ $payment->remarks ?? '-' }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif

    <!-- Session History -->
    @if(isset($sessions) && $sessions->count() > 0)
    <div style="margin-bottom: 8mm; page-break-inside: avoid;">
        <div style="margin-bottom: 3mm; font-size: 11pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 2mm;">
            Practical Session History
        </div>
        <table>
            <thead>
                <tr>
                    <th style="width: 20%;">Date</th>
                    <th style="width: 25%;">Time</th>
                    <th style="width: 20%;">Vehicle</th>
                    <th style="width: 15%;">Status</th>
                    <th style="width: 20%;">Attendance</th>
                </tr>
            </thead>
            <tbody>
                @foreach($sessions as $session)
                <tr>
                    <td>{{ \Carbon\Carbon::parse($session->session_date)->format('M d, Y') }}</td>
                    <td>{{ date('h:i A', strtotime($session->start_time)) }} - {{ date('h:i A', strtotime($session->end_time)) }}</td>
                    <td>{{ $session->vehicle->vehicle_number ?? 'N/A' }}</td>
                    <td>{{ $session->status->value ?? $session->status ?? 'N/A' }}</td>
                    <td>
                        @if($session->is_present === true)
                            Present
                        @elseif($session->is_present === false)
                            Absent
                        @else
                            Not Marked
                        @endif
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif
@endsection

@section('summary')
@endsection

@section('styles')
    <style>
        /* Additional styles for student profile specific sections */
        @media print {
            .content {
                margin-top: 85mm;
            }
        }
    </style>
@endsection
