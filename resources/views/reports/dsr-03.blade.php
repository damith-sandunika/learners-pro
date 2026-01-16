<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DSR-03: Training Attendance Report</title>
    <style>
        @page {
            margin: 15mm;
        }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10pt;
            color: #1e293b;
            line-height: 1.4;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 3px solid #334155;
        }
        .header h1 {
            font-size: 24pt;
            font-weight: bold;
            color: #1e293b;
            margin: 0;
            margin-bottom: 8px;
            text-align: center;
        }
        .header .school-name {
            font-size: 24pt;
            font-weight: bold;
            color: #1e293b;
            margin-bottom: 8px;
            text-align: center;
        }
        .header p {
            font-size: 10pt;
            color: #1e293b;
            margin: 2px 0;
        }
        .logo-placeholder {
            width: 80px;
            height: 80px;
            border: 2px solid #334155;
            margin: 0 auto 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #f8fafc;
            color: #64748b;
            font-size: 8pt;
        }
        .report-info {
            margin-bottom: 15px;
            padding: 10px;
            background-color: #f1f5f9;
            border-left: 4px solid #334155;
        }
        .report-info p {
            margin: 3px 0;
            color: #1e293b;
            font-weight: bold;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            background-color: #ffffff;
        }
        thead {
            background-color: #334155;
            color: #ffffff;
        }
        thead th {
            padding: 10px 8px;
            text-align: left;
            font-weight: bold;
            font-size: 9pt;
            border: 1px solid #1e293b;
        }
        tbody td {
            padding: 8px;
            border: 1px solid #cbd5e1;
            color: #1e293b;
            font-size: 9pt;
        }
        tbody tr:nth-child(even) {
            background-color: #f8fafc;
        }
        tbody tr:nth-child(odd) {
            background-color: #ffffff;
        }
        .footer {
            margin-top: 30px;
            padding-top: 10px;
            border-top: 2px solid #334155;
            text-align: center;
            font-size: 8pt;
            color: #475569;
        }
        .summary {
            margin-top: 15px;
            padding: 10px;
            background-color: #f1f5f9;
            border: 1px solid #cbd5e1;
        }
        .summary p {
            margin: 3px 0;
            color: #1e293b;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="school-name">SISIRA DRIVING TRAINING SCHOOL</div>
        @if($branch)
            <p>Address: {{ $branch->address ?? 'N/A' }}</p>
            <p>Phone: {{ $branch->phone ?? 'N/A' }}</p>
        @else
            <p>Address: [School Address]</p>
            <p>Phone: [School Phone]</p>
        @endif
        <h2 style="margin: 15px 0 10px 0; color: #1e293b; font-size: 16pt; font-weight: bold;">Training Attendance Report</h2>
    </div>

    <div class="report-info">
        <p>Date Range: {{ \Carbon\Carbon::parse($date_from)->format('F d, Y') }} to {{ \Carbon\Carbon::parse($date_to)->format('F d, Y') }}</p>
        @if($branch)
        <p>Branch: {{ $branch->name }}</p>
        @endif
        <p>Total Sessions: {{ $total_count }}</p>
        <p>Generated: {{ $generated_at->format('F d, Y h:i A') }}</p>
    </div>

    @if($sessions && $sessions->count() > 0)
        <table>
            <thead>
                <tr>
                    <th style="width: 15%;">Date</th>
                    <th style="width: 20%;">Index Number</th>
                    <th style="width: 65%;">Student Name</th>
                </tr>
            </thead>
            <tbody>
                @foreach($sessions as $session)
                <tr>
                    <td style="font-weight: bold; color: #1e293b;">{{ $session['date'] }}</td>
                    <td style="font-weight: bold; color: #1e293b;">{{ $session['index_number'] }}</td>
                    <td style="font-weight: bold; color: #1e293b;">{{ $session['student_name'] }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    @else
        <div class="summary">
            <p>No attendance records found for the selected date range.</p>
        </div>
    @endif

    <div class="footer">
        <p>Printed on {{ now()->format('F d, Y') }} | Page {PAGE_NUM} of {PAGE_COUNT}</p>
    </div>
</body>
</html>

