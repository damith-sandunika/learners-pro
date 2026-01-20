@extends('reports.layout')

@section('title', 'DSR-05: License Category Performance Report')

@section('report_title')
    <u>DSR - 05: License Category Performance Report</u>
@endsection

@section('content')
    <div class="report-info mb-2">
        Trial Date: {{ \Carbon\Carbon::parse($trial_date)->format('F d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
    </div>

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
                    <td>{{ $student['index_number'] ?? '-' }}</td>
                    <td>{{ $student['name'] ?? '-' }}</td>
                    <td>
                        @if(!empty($student['passed_categories']))
                            {{ $student['passed_categories'] }}
                        @else
                            -
                        @endif
                    </td>
                    <td>
                        @if(!empty($student['failed_categories']))
                            {{ $student['failed_categories'] }}
                        @else
                            -
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="4" class="text-center" style="padding: 30px;">
                        No trial results found for the selected date.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection

@section('summary')
    @if(!empty($summary))
    <div class="summary-section">
        <table class="summary-table">
            <thead>
                <tr>
                    <th colspan="5" style="font-size: 9pt;">Summary Statistics by Vehicle Category</th>
                </tr>
                <tr>
                    <th style="width: 20%; font-size: 9pt;">Vehicle Category</th>
                    <th colspan="2" style="font-size: 9pt;">Passed Students</th>
                    <th colspan="2" style="font-size: 9pt;">Failed Students</th>
                </tr>
                <tr>
                    <th style="font-size: 9pt;">Code</th>
                    <th style="font-size: 9pt;">Count</th>
                    <th style="font-size: 9pt;">%</th>
                    <th style="font-size: 9pt;">Count</th>
                    <th style="font-size: 9pt;">%</th>
                </tr>
            </thead>
            <tbody>
                @foreach($summary as $categorySummary)
                    <tr>
                        <td style="text-align: left; padding-left: 20px; font-size: 9pt;">{{ $categorySummary['category_code'] ?? '-' }}</td>
                        <td style="font-size: 9pt;">{{ $categorySummary['pass_count'] ?? 0 }}</td>
                        <td style="font-size: 9pt;">{{ number_format($categorySummary['pass_percentage'] ?? 0, 2) }}%</td>
                        <td style="font-size: 9pt;">{{ $categorySummary['fail_count'] ?? 0 }}</td>
                        <td style="font-size: 9pt;">{{ number_format($categorySummary['fail_percentage'] ?? 0, 2) }}%</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif
@endsection
