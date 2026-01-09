<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Profile - {{ $student->full_name }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 11px;
            color: #333;
            margin: 0;
            padding: 20px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 20px;
        }
        .header h1 {
            margin: 0;
            color: #1f2937;
            font-size: 22px;
        }
        .section {
            margin-bottom: 25px;
            page-break-inside: avoid;
        }
        .section-title {
            background-color: #3b82f6;
            color: white;
            padding: 8px 12px;
            font-weight: 600;
            margin-bottom: 10px;
            font-size: 14px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-bottom: 15px;
        }
        .info-item {
            padding: 8px;
            border-bottom: 1px solid #e5e7eb;
        }
        .info-label {
            font-weight: 600;
            color: #6b7280;
            font-size: 10px;
        }
        .info-value {
            color: #1f2937;
            margin-top: 3px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        th {
            background-color: #f3f4f6;
            color: #1f2937;
            padding: 8px;
            text-align: left;
            font-weight: 600;
            font-size: 10px;
            border: 1px solid #e5e7eb;
        }
        td {
            padding: 8px;
            border: 1px solid #e5e7eb;
            font-size: 10px;
        }
        tr:nth-child(even) {
            background-color: #f9fafb;
        }
        .stat-box {
            display: inline-block;
            background-color: #eff6ff;
            padding: 10px 15px;
            margin: 5px;
            border-radius: 5px;
            border-left: 4px solid #3b82f6;
        }
        .stat-label {
            font-size: 9px;
            color: #6b7280;
        }
        .stat-value {
            font-size: 16px;
            font-weight: 700;
            color: #1f2937;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 9px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Student Profile Report</h1>
        <p>{{ $student->full_name }}</p>
        <p>Generated on: {{ \Carbon\Carbon::parse($generated_at)->format('F d, Y h:i A') }}</p>
    </div>

    <!-- Personal Information -->
    <div class="section">
        <div class="section-title">Personal Information</div>
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Full Name</div>
                <div class="info-value">{{ $student->full_name }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">NIC Number</div>
                <div class="info-value">{{ $student->nic ?? 'N/A' }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Phone</div>
                <div class="info-value">{{ $student->phone ?? 'N/A' }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Email</div>
                <div class="info-value">{{ $student->email ?? 'N/A' }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Date of Birth</div>
                <div class="info-value">{{ $student->date_of_birth ? \Carbon\Carbon::parse($student->date_of_birth)->format('F d, Y') : 'N/A' }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">License Category</div>
                <div class="info-value">{{ $student->license_category ?? 'N/A' }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Admission Date</div>
                <div class="info-value">{{ $student->admission_date ? \Carbon\Carbon::parse($student->admission_date)->format('F d, Y') : 'N/A' }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Status</div>
                <div class="info-value">{{ ucfirst($student->status) }}</div>
            </div>
        </div>
    </div>

    <!-- Financial Information -->
    <div class="section">
        <div class="section-title">Financial Information</div>
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Package Price</div>
                <div class="info-value">LKR {{ number_format($student->package_price, 0) }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Total Paid</div>
                <div class="info-value">LKR {{ number_format($student->paid_amount, 0) }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Outstanding Balance</div>
                <div class="info-value" style="color: {{ $student->balance > 0 ? '#dc2626' : '#059669' }}; font-weight: 700;">
                    LKR {{ number_format($student->balance, 0) }}
                </div>
            </div>
        </div>
    </div>

    <!-- Exam Tracking -->
    @if($student->medical_date || $student->written_exam_date || $student->trial_date || $student->exam_status)
    <div class="section">
        <div class="section-title">Exam Tracking</div>
        <div class="info-grid">
            @if($student->medical_date)
            <div class="info-item">
                <div class="info-label">Medical Date</div>
                <div class="info-value">{{ \Carbon\Carbon::parse($student->medical_date)->format('F d, Y') }}</div>
            </div>
            @endif
            @if($student->written_exam_date)
            <div class="info-item">
                <div class="info-label">Written Exam Date</div>
                <div class="info-value">{{ \Carbon\Carbon::parse($student->written_exam_date)->format('F d, Y') }}</div>
            </div>
            @endif
            @if($student->trial_date)
            <div class="info-item">
                <div class="info-label">Trial Date</div>
                <div class="info-value">{{ \Carbon\Carbon::parse($student->trial_date)->format('F d, Y') }}</div>
            </div>
            @endif
            @if($student->exam_status)
            <div class="info-item">
                <div class="info-label">Exam Status</div>
                <div class="info-value">{{ $student->exam_status->value }}</div>
            </div>
            @endif
        </div>
    </div>
    @endif

    <!-- Training Statistics -->
    <div class="section">
        <div class="section-title">Training Statistics</div>
        <div style="text-align: center; margin: 15px 0;">
            <div class="stat-box">
                <div class="stat-label">Total Sessions</div>
                <div class="stat-value">{{ $statistics['total_sessions'] }}</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Completed</div>
                <div class="stat-value">{{ $statistics['completed_sessions'] }}</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Attended</div>
                <div class="stat-value">{{ $statistics['attended_sessions'] }}</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Attendance Rate</div>
                <div class="stat-value">{{ $statistics['attendance_rate'] }}%</div>
            </div>
        </div>
    </div>

    <!-- Payment History -->
    @if($payments->count() > 0)
    <div class="section">
        <div class="section-title">Payment History</div>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Remarks</th>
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
    @if($sessions->count() > 0)
    <div class="section">
        <div class="section-title">Practical Session History</div>
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Vehicle</th>
                    <th>Status</th>
                    <th>Attendance</th>
                </tr>
            </thead>
            <tbody>
                                                    @foreach($sessions as $session)
                                                    <tr>
                                                        <td>{{ \Carbon\Carbon::parse($session->session_date)->format('M d, Y') }}</td>
                                                        <td>{{ date('h:i A', strtotime($session->start_time)) }} - {{ date('h:i A', strtotime($session->end_time)) }}</td>
                                                        <td>{{ $session->vehicle->vehicle_number ?? 'N/A' }}</td>
                                                        <td>{{ $session->status->value ?? $session->status }}</td>
                                                        <td>
                                                            @if($session->is_present === true)
                                                                <span style="color: #059669; font-weight: 600;">Present</span>
                                                            @elseif($session->is_present === false)
                                                                <span style="color: #dc2626; font-weight: 600;">Absent</span>
                                                            @else
                                                                <span style="color: #6b7280;">Not Marked</span>
                                                            @endif
                                                        </td>
                                                    </tr>
                                                    @endforeach
            </tbody>
        </table>
    </div>
    @endif

    <div class="footer">
        <p>This is an automated report generated by {{ config('app.name') }}</p>
        <p>Confidential - For Internal Use Only</p>
    </div>
</body>
</html>

