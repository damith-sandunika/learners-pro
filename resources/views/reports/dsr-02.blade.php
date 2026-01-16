<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DSR-02: Individual Training Logbook - {{ $student->full_name ?? 'Student' }}</title>
    <style>
        @page {
            margin: 15mm;
        }
        body {
            font-family: Arial, sans-serif;
            font-size: 11px;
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
            font-size: 10px;
            color: #4b5563;
            margin: 2px 0;
        }
        .report-title {
            margin-top: 15px;
            font-size: 18px;
            font-weight: bold;
            color: #1f2937;
        }
        .student-info {
            margin: 20px 0;
            padding: 15px;
            background-color: #f3f4f6;
            border-radius: 5px;
            border: 1px solid #e5e7eb;
        }
        .student-info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 12px;
        }
        .student-info-label {
            font-weight: bold;
            color: #374151;
        }
        .student-info-value {
            color: #1f2937;
            font-weight: bold;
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
            padding: 10px 8px;
            text-align: left;
            font-weight: bold;
            border: 1px solid #2563eb;
            font-size: 10px;
        }
        td {
            padding: 8px;
            border: 1px solid #e5e7eb;
            color: #1f2937;
            font-size: 10px;
        }
        tr:nth-child(even) {
            background-color: #f9fafb;
        }
        .table-title {
            margin-top: 30px;
            margin-bottom: 10px;
            font-size: 14px;
            font-weight: bold;
            color: #1f2937;
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 5px;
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
            right: 15mm;
            font-size: 9px;
            color: #6b7280;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="school-name">SISIRA DRIVING TRAINING SCHOOL</div>
        @if($student && $student->branch)
            <div class="school-details">Address: {{ $student->branch->address ?? 'N/A' }}</div>
            <div class="school-details">Phone: {{ $student->branch->phone ?? 'N/A' }}</div>
        @else
            <div class="school-details">Address: [School Address]</div>
            <div class="school-details">Phone: [School Phone]</div>
        @endif
        <div class="report-title">DSR - 02: Individual Training Logbook</div>
    </div>

    <!-- Student Information -->
    @if($student)
    <div class="student-info">
        <div class="student-info-row">
            <span class="student-info-label">Student Name:</span>
            <span class="student-info-value">{{ $student->full_name }}</span>
        </div>
        <div class="student-info-row">
            <span class="student-info-label">Index Number:</span>
            <span class="student-info-value">{{ $student->index_number ?? 'N/A' }}</span>
        </div>
        <div class="student-info-row">
            <span class="student-info-label">NIC Number:</span>
            <span class="student-info-value">{{ $student->nic ?? 'N/A' }}</span>
        </div>
        <div class="student-info-row">
            <span class="student-info-label">Branch:</span>
            <span class="student-info-value">{{ $student->branch->name ?? 'N/A' }}</span>
        </div>
    </div>
    @endif

    <!-- Table A: Written/Exam Lessons -->
    <div class="table-title">Table A: Written/Exam Lessons</div>
    <table>
        <thead>
            <tr>
                <th style="width: 12%;">Date</th>
                <th style="width: 30%;">Lesson Title</th>
                <th style="width: 14%;">Start Time</th>
                <th style="width: 14%;">End Time</th>
                <th style="width: 30%;">Instructor Name</th>
            </tr>
        </thead>
        <tbody>
            @forelse($examTaskCompletions as $completion)
                <tr>
                    <td style="font-weight: bold;">{{ \Carbon\Carbon::parse($completion->date)->format('Y-m-d') }}</td>
                    <td style="font-weight: bold;">{{ $completion->examTask->task_name ?? '-' }}</td>
                    <td>{{ $completion->start_time }}</td>
                    <td>{{ $completion->end_time }}</td>
                    <td>{{ $completion->instructor->name ?? '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="5" style="text-align: center; padding: 20px; color: #6b7280;">
                        No exam lessons recorded.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Table B: Practical Training Log -->
    <div class="table-title">Table B: Practical Training Log</div>
    <table>
        <thead>
            <tr>
                <th style="width: 20%;">Task Name</th>
                <th style="width: 12%;">Date</th>
                <th style="width: 12%;">Start Time</th>
                <th style="width: 12%;">End Time</th>
                <th style="width: 15%;">Vehicle (Cat & Plate)</th>
                <th style="width: 10%;">Driven KM</th>
                <th style="width: 19%;">Instructor Name</th>
            </tr>
        </thead>
        <tbody>
            @forelse($taskCompletions as $completion)
                <tr>
                    <td style="font-weight: bold;">{{ $completion->studentTask->task_name ?? '-' }}</td>
                    <td style="font-weight: bold;">{{ \Carbon\Carbon::parse($completion->date)->format('Y-m-d') }}</td>
                    <td>{{ $completion->start_time }}</td>
                    <td>{{ $completion->end_time }}</td>
                    <td>
                        @if($completion->vehicle)
                            {{ $completion->vehicle->license_category ?? '-' }} - {{ $completion->vehicle->vehicle_number ?? '-' }}
                        @else
                            -
                        @endif
                    </td>
                    <td style="text-align: right;">{{ number_format($completion->driven_km ?? 0, 2) }}</td>
                    <td>{{ $completion->instructor->name ?? '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" style="text-align: center; padding: 20px; color: #6b7280;">
                        No practical training sessions recorded.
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

