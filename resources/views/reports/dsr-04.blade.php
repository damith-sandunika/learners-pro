<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DSR-04: Exam Performance Report - {{ $exam_date }}</title>
    <style>
        @page {
            margin: 20mm;
        }
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #1f2937;
            margin: 0;
            padding: 0;
        }
        .header {
            text-align: center;
            margin-bottom: 25px;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 15px;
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
            margin-top: 15px;
            font-size: 18px;
            font-weight: bold;
            color: #1f2937;
        }
        .exam-date {
            margin-top: 10px;
            font-size: 16px;
            font-weight: bold;
            color: #3b82f6;
            background-color: #dbeafe;
            padding: 10px;
            border-radius: 5px;
            display: inline-block;
        }
        .report-info {
            margin-top: 10px;
            font-size: 10px;
            color: #6b7280;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            margin-bottom: 30px;
        }
        th {
            background-color: #3b82f6;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: bold;
            border: 1px solid #2563eb;
        }
        td {
            padding: 10px 12px;
            border: 1px solid #e5e7eb;
            color: #1f2937;
            font-weight: 500;
        }
        tr:nth-child(even) {
            background-color: #f9fafb;
        }
        .result-pass {
            font-weight: bold;
            color: #059669;
        }
        .result-fail {
            font-weight: bold;
            color: #dc2626;
        }
        .summary-table {
            width: 60%;
            margin: 30px auto 0;
            border-collapse: collapse;
            background-color: #f3f4f6;
        }
        .summary-table th {
            background-color: #1f2937;
            padding: 12px;
            text-align: center;
            font-size: 13px;
        }
        .summary-table td {
            padding: 12px;
            text-align: center;
            font-weight: bold;
            font-size: 13px;
        }
        .summary-pass {
            color: #059669;
        }
        .summary-fail {
            color: #dc2626;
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
        <div class="report-title">DSR - 04: Exam Performance Report</div>
        <div class="exam-date">
            Exam Date: {{ \Carbon\Carbon::parse($exam_date)->format('F d, Y') }}
        </div>
        <div class="report-info">
            @if($branch)
                Branch: {{ $branch->name }} | 
            @endif
            Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 15%;">Index Number</th>
                <th style="width: 50%;">Full Name</th>
                <th style="width: 35%;">Result</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td style="font-weight: bold; color: #1f2937;">{{ $student['index_number'] ?? '-' }}</td>
                    <td style="font-weight: bold; color: #1f2937;">{{ $student['full_name'] ?? '-' }}</td>
                    <td>
                        @if(isset($student['result']) && $student['result'] === 'Passed')
                            <span class="result-pass">Pass</span>
                        @elseif(isset($student['result']) && $student['result'] === 'Failed')
                            <span class="result-fail">Fail</span>
                        @else
                            <span style="color: #6b7280;">{{ $student['result'] ?? 'Pending' }}</span>
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="3" style="text-align: center; padding: 30px; color: #1f2937; font-weight: bold;">
                        No exam attempts found for the selected date.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Summary Statistics Table -->
    <table class="summary-table">
        <thead>
            <tr>
                <th colspan="2">Summary Statistics</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td style="text-align: left; padding-left: 20px; font-weight: bold; color: #1f2937;">Passed Students:</td>
                <td class="summary-pass">{{ $summary['pass_count'] }} | {{ number_format($summary['pass_percentage'], 2) }}%</td>
            </tr>
            <tr>
                <td style="text-align: left; padding-left: 20px; font-weight: bold; color: #1f2937;">Failed Students:</td>
                <td class="summary-fail">{{ $summary['fail_count'] }} | {{ number_format($summary['fail_percentage'], 2) }}%</td>
            </tr>
            <tr style="background-color: #e5e7eb;">
                <td style="text-align: left; padding-left: 20px; font-size: 14px; font-weight: bold; color: #1f2937;">Total Candidates:</td>
                <td style="font-size: 14px; font-weight: bold; color: #1f2937;">{{ $summary['total_candidates'] }}</td>
            </tr>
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

