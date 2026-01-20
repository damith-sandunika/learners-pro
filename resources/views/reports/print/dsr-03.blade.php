@extends('reports.print_layout')

@section('title', 'DSR-03: Training Attendance Report')

@section('report_title')
    <u>DSR - 03: Training Attendance Report</u>
@endsection

@section('content')
    <div style="text-align: center; font-size: 7pt; margin-bottom: 2mm; color: #000000;">
        Date Range: {{ \Carbon\Carbon::parse($date_from)->format('F d, Y') }} to {{ \Carbon\Carbon::parse($date_to)->format('F d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Total Sessions: {{ $total_count ?? 0 }}
        | Generated: {{ $generated_at->format('F d, Y h:i A') }}
    </div>

    @if($sessions && $sessions->count() > 0)
        <table style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr>
                    <th style="width: 15%; font-weight: bold; border: 1px solid #000000; color: #000000;">Date</th>
                    <th style="width: 20%; font-weight: bold; border: 1px solid #000000; color: #000000;">Index Number</th>
                    <th style="width: 65%; font-weight: bold; border: 1px solid #000000; color: #000000;">Student Name</th>
                </tr>
            </thead>
            <tbody>
                @foreach($sessions as $session)
                <tr>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $session['date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $session['index_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $session['student_name'] ?? '-' }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    @else
        <div style="text-align: center; border: 1px solid #000000; padding: 30px; color: #000000;">
            No attendance records found for the selected date range.
        </div>
    @endif
@endsection

@section('summary')
@endsection
