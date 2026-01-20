@extends('reports.print_layout')

@section('title', 'DSR-04: Exam Performance Report')

@section('report_title')
    <u>DSR - 04: Exam Performance Report</u>
@endsection

@section('content')
    <div style="text-align: center; font-size: 7pt; margin-bottom: 2mm; color: #000000;">
        Exam Date: {{ \Carbon\Carbon::parse($exam_date)->format('F d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
    </div>

    <table style="width: 100%; border-collapse: collapse;">
        <thead>
            <tr>
                <th style="width: 15%; font-weight: bold; border: 1px solid #000000; color: #000000;">Index Number</th>
                <th style="width: 50%; font-weight: bold; border: 1px solid #000000; color: #000000;">Full Name</th>
                <th style="width: 35%; font-weight: bold; border: 1px solid #000000; color: #000000;">Result</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['index_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['full_name'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">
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
                    <td colspan="3" style="text-align: center; border: 1px solid #000000; padding: 30px; color: #000000;">
                        No exam attempts found for the selected date.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection

@section('summary')
    @if(isset($summary))
    <div style="margin-top: 10px; page-break-inside: avoid;">
        <table style="width: 100%; border-collapse: collapse; page-break-inside: avoid;">
            <thead>
                <tr>
                    <th colspan="2" style="font-weight: bold; border: 1px solid #000000; font-size: 7pt; color: #000000;">Summary Statistics</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td style="border: 1px solid #000000; text-align: left; padding-left: 5mm; font-size: 7pt; color: #000000;">Passed Students:</td>
                    <td style="border: 1px solid #000000; font-size: 7pt; color: #000000;">{{ $summary['pass_count'] ?? 0 }} | {{ number_format($summary['pass_percentage'] ?? 0, 2) }}%</td>
                </tr>
                <tr>
                    <td style="border: 1px solid #000000; text-align: left; padding-left: 5mm; font-size: 7pt; color: #000000;">Failed Students:</td>
                    <td style="border: 1px solid #000000; font-size: 7pt; color: #000000;">{{ $summary['fail_count'] ?? 0 }} | {{ number_format($summary['fail_percentage'] ?? 0, 2) }}%</td>
                </tr>
                <tr>
                    <td style="border: 1px solid #000000; text-align: left; padding-left: 5mm; font-weight: bold; font-size: 7pt; color: #000000;">Total Candidates:</td>
                    <td style="border: 1px solid #000000; font-weight: bold; font-size: 7pt; color: #000000;">{{ $summary['total_candidates'] ?? 0 }}</td>
                </tr>
            </tbody>
        </table>
    </div>
    @endif
@endsection
