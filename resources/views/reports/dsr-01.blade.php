<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DSR-01 Report - {{ $date_from }} to {{ $date_to }}</title>
    <style>
        @page {
            margin: 20mm;
            size: A4 landscape;
        }
        body {
            font-family: Arial, sans-serif;
            font-size: 10px;
            color: #1f2937;
            margin: 0;
            padding: 0;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 15px;
        }
        .header h1 {
            margin: 0;
            color: #1f2937;
            font-size: 22px;
            font-weight: bold;
        }
        .header .school-name {
            font-size: 24px;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 8px;
            text-align: center;
        }
        .header .school-details {
            font-size: 11px;
            color: #4b5563;
            margin: 2px 0;
        }
        .report-title {
            margin-top: 10px;
            font-size: 16px;
            font-weight: bold;
            color: #1f2937;
        }
        .report-info {
            margin-top: 10px;
            font-size: 10px;
            color: #6b7280;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            font-size: 9px;
        }
        th {
            background-color: #3b82f6;
            color: white;
            padding: 8px 4px;
            text-align: left;
            font-weight: bold;
            border: 1px solid #2563eb;
            font-size: 9px;
        }
        td {
            padding: 6px 4px;
            border: 1px solid #e5e7eb;
            vertical-align: top;
        }
        tr:nth-child(even) {
            background-color: #f9fafb;
        }
        .student-info {
            font-size: 8px;
            line-height: 1.3;
        }
        .student-info strong {
            display: block;
            font-weight: bold;
            margin-bottom: 2px;
        }
        .footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            text-align: center;
            padding: 10px 0;
            border-top: 1px solid #e5e7eb;
            background-color: white;
            font-size: 9px;
            color: #6b7280;
        }
        .page-number {
            position: absolute;
            bottom: 10px;
            right: 20px;
            font-size: 9px;
            color: #6b7280;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="school-name">SISIRA DRIVING TRAINING SCHOOL</div>
        @if($branch)
            <div class="school-details">Address: {{ $branch->address ?? 'N/A' }}</div>
            <div class="school-details">Phone: {{ $branch->phone ?? 'N/A' }}</div>
        @else
            <div class="school-details">Address: [School Address]</div>
            <div class="school-details">Phone: [School Phone]</div>
        @endif
        <div class="report-title">DSR - 01: Student Registration & Training Report</div>
        <div class="report-info">
            Period: {{ \Carbon\Carbon::parse($date_from)->format('M d, Y') }} to {{ \Carbon\Carbon::parse($date_to)->format('M d, Y') }}
            @if($branch)
                | Branch: {{ $branch->name }}
            @endif
            | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 5%;">Date</th>
                <th style="width: 6%;">Index Number</th>
                <th style="width: 12%;">Full Name</th>
                <th style="width: 7%;">Identity Card Number</th>
                <th style="width: 10%;">Address</th>
                <th style="width: 5%;">Date of Birth</th>
                <th style="width: 6%;">Medical Report Number</th>
                <th style="width: 6%;">BC Number</th>
                <th style="width: 5%;">Vehicle Category</th>
                <th style="width: 5%;">Exam Date</th>
                <th style="width: 5%;">Training Period<br/>(Days)</th>
                <th style="width: 5%;">Trial Date</th>
                <th style="width: 5%;">Trial Result</th>
                <th style="width: 6%;">License Number</th>
                <th style="width: 5%;">License Issued Date</th>
                <th style="width: 8%;">Officer Signature</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td>{{ $student['date'] }}</td>
                    <td>{{ $student['index_number'] }}</td>
                    <td>{{ $student['student_info']['name'] }}</td>
                    <td>{{ $student['student_info']['nic'] }}</td>
                    <td>{{ $student['student_info']['address'] }}</td>
                    <td>{{ $student['birthday'] }}</td>
                    <td>{{ $student['medical_report_number'] }}</td>
                    <td>{{ $student['bc_number'] }}</td>
                    <td>{{ $student['vehicle_category'] }}</td>
                    <td>{{ $student['exam_date'] }}</td>
                    <td>{{ $student['training_period'] }}</td>
                    <td>{{ $student['trial_date'] }}</td>
                    <td>{{ $student['trial_result'] }}</td>
                    <td>{{ $student['license_number'] }}</td>
                    <td>{{ $student['license_date'] }}</td>
                    <td style="min-height: 30px;"></td>
                </tr>
            @empty
                <tr>
                    <td colspan="16" style="text-align: center; padding: 20px; color: #6b7280;">
                        No students found for the selected period.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        <div style="display: inline-block;">
            Printed on {{ \Carbon\Carbon::now()->format('F d, Y h:i A') }}
        </div>
        <div class="page-number">
            Page {PAGE_NUM} of {PAGE_COUNT}
        </div>
    </div>
</body>
</html>

