@extends('reports.print_layout')

@section('title', 'DSR-05: License Category Performance Report')

@section('report_title')
    <u>DSR - 05: License Category Performance Report</u>
@endsection

@section('content')
    <div style="text-align: center; font-size: 7pt; margin-bottom: 2mm; color: #000000;">
        Trial Date: {{ \Carbon\Carbon::parse($trial_date)->format('F d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
    </div>

    <table style="width: 100%; border-collapse: collapse;">
        <thead>
            <tr>
                <th style="width: 15%; font-weight: bold; border: 1px solid #000000; color: #000000;">Index Number</th>
                <th style="width: 40%; font-weight: bold; border: 1px solid #000000; color: #000000;">Name</th>
                <th style="width: 22%; font-weight: bold; border: 1px solid #000000; color: #000000;">Passed Categories</th>
                <th style="width: 23%; font-weight: bold; border: 1px solid #000000; color: #000000;">Failed Categories</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['index_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['name'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">
                        @if(!empty($student['passed_categories']))
                            {{ $student['passed_categories'] }}
                        @else
                            -
                        @endif
                    </td>
                    <td style="border: 1px solid #000000; color: #000000;">
                        @if(!empty($student['failed_categories']))
                            {{ $student['failed_categories'] }}
                        @else
                            -
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="4" style="text-align: center; border: 1px solid #000000; padding: 30px; color: #000000;">
                        No trial results found for the selected date.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection

@section('summary')
    @if(!empty($summary))
    <div style="margin-top: 10px; page-break-inside: avoid;">
        <table style="width: 100%; border-collapse: collapse; page-break-inside: avoid;">
            <thead>
                <tr>
                    <th colspan="5" style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Summary Statistics by Vehicle Category</th>
                </tr>
                <tr>
                    <th style="width: 20%; font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Vehicle Category</th>
                    <th colspan="2" style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Passed Students</th>
                    <th colspan="2" style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Failed Students</th>
                </tr>
                <tr>
                    <th style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Code</th>
                    <th style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Count</th>
                    <th style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">%</th>
                    <th style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Count</th>
                    <th style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">%</th>
                </tr>
            </thead>
            <tbody>
                @foreach($summary as $categorySummary)
                    <tr>
                        <td style="border: 1px solid #000000; text-align: left; padding-left: 5mm; font-size: 7pt; color: #000000;">{{ $categorySummary['category_code'] ?? '-' }}</td>
                        <td style="border: 1px solid #000000; font-size: 7pt; color: #000000;">{{ $categorySummary['pass_count'] ?? 0 }}</td>
                        <td style="border: 1px solid #000000; font-size: 7pt; color: #000000;">{{ number_format($categorySummary['pass_percentage'] ?? 0, 2) }}%</td>
                        <td style="border: 1px solid #000000; font-size: 7pt; color: #000000;">{{ $categorySummary['fail_count'] ?? 0 }}</td>
                        <td style="border: 1px solid #000000; font-size: 7pt; color: #000000;">{{ number_format($categorySummary['fail_percentage'] ?? 0, 2) }}%</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif
@endsection
