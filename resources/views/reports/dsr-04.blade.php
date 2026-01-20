@extends('reports.layout')

@section('title', 'DSR-04: Exam Performance Report')

@section('report_title')
    <u>DSR - 04: Exam Performance Report</u>
@endsection

@section('content')
    <div class="report-info mb-2">
        Exam Date: {{ \Carbon\Carbon::parse($exam_date)->format('F d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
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
                    <td>{{ $student['index_number'] ?? '-' }}</td>
                    <td>{{ $student['full_name'] ?? '-' }}</td>
                    <td>
                        @if(isset($student['result']) && $student['result'] === 'Passed')
                            Pass
                        @elseif(isset($student['result']) && $student['result'] === 'Failed')
                            Fail
                        @else
                            {{ $student['result'] ?? 'Pending' }}
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="3" class="text-center" style="padding: 30px;">
                        No exam attempts found for the selected date.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection

@section('summary')
    @if(isset($summary))
    <div class="summary-section">
        <table class="summary-table">
            <thead>
                <tr>
                    <th colspan="2" style="font-size: 9pt;">Summary Statistics</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td style="text-align: left; padding-left: 20px; font-size: 9pt;">Passed Students:</td>
                    <td style="font-size: 9pt;">{{ $summary['pass_count'] ?? 0 }} | {{ number_format($summary['pass_percentage'] ?? 0, 2) }}%</td>
                </tr>
                <tr>
                    <td style="text-align: left; padding-left: 20px; font-size: 9pt;">Failed Students:</td>
                    <td style="font-size: 9pt;">{{ $summary['fail_count'] ?? 0 }} | {{ number_format($summary['fail_percentage'] ?? 0, 2) }}%</td>
                </tr>
                <tr>
                    <td style="text-align: left; padding-left: 20px; font-weight: bold; font-size: 9pt;">Total Candidates:</td>
                    <td style="font-weight: bold; font-size: 9pt;">{{ $summary['total_candidates'] ?? 0 }}</td>
                </tr>
            </tbody>
        </table>
    </div>
    @endif
@endsection
