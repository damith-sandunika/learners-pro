@extends('reports.layout')

@section('title', 'DSR-03: Training Attendance Report')

@section('report_title')
    <u>DSR - 03: Training Attendance Report</u>
@endsection

@section('content')
    <div class="report-info mb-2">
        Date Range: {{ \Carbon\Carbon::parse($date_from)->format('F d, Y') }} to {{ \Carbon\Carbon::parse($date_to)->format('F d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Total Sessions: {{ $total_count ?? 0 }}
        | Generated: {{ $generated_at->format('F d, Y h:i A') }}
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
                    <td>{{ $session['date'] ?? '-' }}</td>
                    <td>{{ $session['index_number'] ?? '-' }}</td>
                    <td>{{ $session['student_name'] ?? '-' }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    @else
        <div class="text-center" style="padding: 30px;">
            No attendance records found for the selected date range.
        </div>
    @endif
@endsection

@section('summary')
@endsection
