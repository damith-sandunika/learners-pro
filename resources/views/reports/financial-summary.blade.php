<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Financial Summary Report - {{ $financial_summary['date_from'] }} to {{ $financial_summary['date_to'] }}</title>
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
            font-size: 20px;
        }
        .income { color: #10b981; }
        .expense { color: #ef4444; }
        .profit { color: #10b981; }
        .profit-negative { color: #ef4444; }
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
        <p>Financial Summary Report</p>
        <p>Period: {{ \Carbon\Carbon::parse($financial_summary['date_from'])->format('F d, Y') }} to {{ \Carbon\Carbon::parse($financial_summary['date_to'])->format('F d, Y') }}</p>
        <p>Generated on: {{ \Carbon\Carbon::now()->format('F d, Y h:i A') }}</p>
    </div>

    <div class="summary">
        <h2>Financial Overview</h2>
        <div class="summary-grid">
            <div class="summary-card">
                <div class="summary-label">Total Income</div>
                <div class="summary-value income">LKR {{ number_format($financial_summary['total_income'], 0) }}</div>
            </div>
            <div class="summary-card">
                <div class="summary-label">Total Expenses</div>
                <div class="summary-value expense">LKR {{ number_format($financial_summary['total_expenses'], 0) }}</div>
            </div>
            <div class="summary-card">
                <div class="summary-label">Net Profit</div>
                <div class="summary-value {{ $financial_summary['net_profit'] >= 0 ? 'profit' : 'profit-negative' }}">
                    LKR {{ number_format($financial_summary['net_profit'], 0) }}
                </div>
            </div>
        </div>
    </div>

    @if(!empty($financial_summary['daily_income']) && count($financial_summary['daily_income']) > 0)
    <h2 style="color: #1e293b; font-weight: bold; margin-top: 30px; margin-bottom: 15px;">Daily Income Breakdown</h2>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th style="text-align: right;">Income (LKR)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($financial_summary['daily_income'] as $day)
            <tr>
                <td>{{ \Carbon\Carbon::parse($day['date'])->format('F d, Y') }}</td>
                <td style="text-align: right; font-weight: 600;">{{ number_format($day['income'], 0) }}</td>
            </tr>
            @endforeach
            <tr style="background-color: #dbeafe !important; font-weight: bold;">
                <td><strong>Total</strong></td>
                <td style="text-align: right;"><strong>LKR {{ number_format($financial_summary['total_income'], 0) }}</strong></td>
            </tr>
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

