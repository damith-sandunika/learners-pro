<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DSR-05: License Category Performance Report - {{ $trial_date }}</title>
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
        .trial-date {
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
        }
        tr:nth-child(even) {
            background-color: #f9fafb;
        }
        .category-passed {
            color: #059669;
            font-weight: bold;
        }
        .category-failed {
            color: #dc2626;
            font-weight: bold;
        }
        .summary-table {
            width: 100%;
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
        .summary-category-code {
            font-weight: bold;
            color: #1f2937;
            text-align: left !important;
            padding-left: 20px !important;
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
        <div class="report-title">DSR - 05: License Category Performance Report</div>
        <div class="trial-date">
            Trial Date: {{ \Carbon\Carbon::parse($trial_date)->format('F d, Y') }}
        </div>
        <div class="report-info">
            @if($branch)
                Branch: {{ $branch->name }} | 
            @endif
            Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
        </div>
    </div>

    <!-- Main Student Table -->
    <table>
        <thead>
            <tr>
                <th style="width: 15%;">Index Number</th>
                <th style="width: 40%;">Name</th>
                <th style="width: 22%;">Passed Categories</th>
                <th style="width: 23%;">Failed Categories</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td style="font-weight: bold;">{{ $student['index_number'] }}</td>
                    <td style="font-weight: bold;">{{ $student['name'] }}</td>
                    <td>
                        @if(!empty($student['passed_categories']))
                            <span class="category-passed">{{ $student['passed_categories'] }}</span>
                        @else
                            <span style="color: #9ca3af;">-</span>
                        @endif
                    </td>
                    <td>
                        @if(!empty($student['failed_categories']))
                            <span class="category-failed">{{ $student['failed_categories'] }}</span>
                        @else
                            <span style="color: #9ca3af;">-</span>
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="4" style="text-align: center; padding: 30px; color: #6b7280;">
                        No trial results found for the selected date.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Summary Statistics Table by Category -->
    @if(!empty($summary))
    <table class="summary-table">
        <thead>
            <tr>
                <th colspan="5" style="font-size: 16px;">Summary Statistics by Vehicle Category</th>
            </tr>
            <tr>
                <th style="width: 20%;">Vehicle Category</th>
                <th colspan="2" style="background-color: #059669;">Passed Students</th>
                <th colspan="2" style="background-color: #dc2626;">Failed Students</th>
            </tr>
            <tr>
                <th>Code</th>
                <th>Count</th>
                <th>%</th>
                <th>Count</th>
                <th>%</th>
            </tr>
        </thead>
        <tbody>
            @foreach($summary as $categorySummary)
                <tr>
                    <td class="summary-category-code">{{ $categorySummary['category_code'] }}</td>
                    <td class="summary-pass">{{ $categorySummary['pass_count'] }}</td>
                    <td class="summary-pass">{{ number_format($categorySummary['pass_percentage'], 2) }}%</td>
                    <td class="summary-fail">{{ $categorySummary['fail_count'] }}</td>
                    <td class="summary-fail">{{ number_format($categorySummary['fail_percentage'], 2) }}%</td>
                </tr>
            @endforeach
        </tbody>
    </table>
    @endif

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

