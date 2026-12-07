<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Performance Report</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #1e293b;
            margin: 0;
            padding: 20px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #6366f1;
            padding-bottom: 20px;
        }
        .header h1 {
            margin: 0;
            color: #1e293b;
            font-size: 24px;
            font-weight: bold;
        }
        .header p {
            margin: 5px 0;
            color: #475569;
            font-weight: 600;
        }
        .summary {
            background-color: #f1f5f9;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
            border: 1px solid #cbd5e1;
        }
        .summary h2 {
            margin: 0 0 15px 0;
            color: #1e293b;
            font-size: 18px;
            font-weight: bold;
        }
        .summary-grid {
            display: flex;
            justify-content: space-around;
            flex-wrap: wrap;
            gap: 15px;
        }
        .summary-card {
            flex: 1;
            min-width: 200px;
            padding: 15px;
            background-color: white;
            border-radius: 5px;
            border: 1px solid #cbd5e1;
            text-align: center;
        }
        .summary-label {
            font-weight: 600;
            color: #475569;
            font-size: 11px;
            margin-bottom: 5px;
        }
        .summary-value {
            color: #1e293b;
            font-weight: bold;
            font-size: 24px;
        }
        .passed { color: #10b981; }
        .failed { color: #ef4444; }
        .total { color: #6366f1; }
        .pass-rate { color: #3b82f6; }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th {
            background-color: #6366f1;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: bold;
        }
        td {
            padding: 10px 12px;
            border-bottom: 1px solid #e2e8f0;
            color: #1e293b;
        }
        tr:nth-child(even) {
            background-color: #f8fafc;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #e2e8f0;
            text-align: center;
            color: #64748b;
            font-size: 10px;
            font-weight: 600;
        }
        .brand {
            font-weight: bold;
            color: #1e293b;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>⚙️ {{ strtoupper(\App\Support\BrandHelper::name()) }}</h1>
        <p>Student Performance Report</p>
        <p>Generated on: {{ \Carbon\Carbon::now()->format('F d, Y h:i A') }}</p>
    </div>

    <div class="summary">
        <h2>Overall Performance Summary</h2>
        <div class="summary-grid">
            <div class="summary-card">
                <div class="summary-label">Total Exams</div>
                <div class="summary-value total">{{ $student_performance['total_exams'] }}</div>
            </div>
            <div class="summary-card">
                <div class="summary-label">Passed</div>
                <div class="summary-value passed">{{ $student_performance['passed'] }}</div>
            </div>
            <div class="summary-card">
                <div class="summary-label">Failed</div>
                <div class="summary-value failed">{{ $student_performance['failed'] }}</div>
            </div>
            <div class="summary-card">
                <div class="summary-label">Pass Rate</div>
                <div class="summary-value pass-rate">{{ number_format($student_performance['pass_rate'], 2) }}%</div>
            </div>
        </div>
    </div>

    @if(!empty($student_performance['by_instructor']) && count($student_performance['by_instructor']) > 0)
    <h2 style="color: #1e293b; font-weight: bold; margin-top: 30px; margin-bottom: 15px;">Performance by Instructor</h2>
    <table>
        <thead>
            <tr>
                <th>Instructor</th>
                <th style="text-align: right;">Total Exams</th>
                <th style="text-align: right;">Passed</th>
                <th style="text-align: right;">Failed</th>
                <th style="text-align: right;">Pass Rate (%)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($student_performance['by_instructor'] as $instructor)
            <tr>
                <td style="font-weight: 600;">{{ $instructor['instructor_name'] }}</td>
                <td style="text-align: right;">{{ $instructor['total_exams'] }}</td>
                <td style="text-align: right; color: #10b981; font-weight: 600;">{{ $instructor['passed'] }}</td>
                <td style="text-align: right; color: #ef4444; font-weight: 600;">{{ $instructor['failed'] }}</td>
                <td style="text-align: right; font-weight: 600;">{{ number_format($instructor['pass_rate'], 2) }}%</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    <div class="footer">
        <p class="brand">{{ strtoupper(\App\Support\BrandHelper::name()) }}</p>
        <p>This is an automated report generated by the Driving School Management System</p>
        <p>Confidential - For Internal Use Only</p>
    </div>
</body>
</html>

