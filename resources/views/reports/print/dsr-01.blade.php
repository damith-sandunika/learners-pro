@extends('reports.print_layout')

@section('title', 'DSR-01: Student Registration & Training Report')

@section('styles')
<style>
    @media print {
        @page {
            size: A4 landscape;
        }
        
        /* DSR-01 specific: 7pt font for all table data */
        table tbody td {
            font-size: 7pt !important;
            padding: 2pt 1.5pt;
            color: #000000 !important;
        }
        table thead th {
            font-size: 8pt !important;
            padding: 3pt 1.5pt;
            color: #000000 !important;
            border: 1px solid #000000 !important;
        }
        
        .student-info-stacked {
            font-size: 7pt;
            line-height: 1.2;
            color: #000000 !important;
        }
        .student-info-stacked .name {
            font-weight: bold;
            margin-bottom: 1pt;
            font-size: 7pt;
            color: #000000 !important;
        }
        .student-info-stacked .address {
            margin-bottom: 0.5pt;
            font-size: 7pt;
            color: #000000 !important;
        }
        .student-info-stacked .nic {
            font-size: 6pt;
            color: #000000 !important;
        }
    }
</style>
@endsection

@section('report_title')
    <u>DSR - 01: Student Registration & Training Report</u>
@endsection

@section('content')
    <div style="text-align: center; font-size: 7pt; margin-bottom: 2mm; color: #000000;">
        Period: {{ \Carbon\Carbon::parse($date_from)->format('M d, Y') }} to {{ \Carbon\Carbon::parse($date_to)->format('M d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
    </div>

    <table style="width: 100%; border-collapse: collapse;">
        <thead>
            <tr>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Date</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">Index Number</th>
                <th style="width: 18%; font-weight: bold; border: 1px solid #000000; color: #000000;">Student Information</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Date of Birth</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">Medical Report Number</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">BC Number</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Vehicle Category</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Exam Date</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Training Period<br/>(Days)</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Trial Date</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Trial Result</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">License Number</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">License Issued Date</th>
                <th style="width: 8%; font-weight: bold; border: 1px solid #000000; color: #000000;">Officer Signature</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['index_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;" class="student-info-stacked">
                        <div class="name">{{ $student['student_info']['name'] ?? '-' }}</div>
                        <div class="address">{{ $student['student_info']['address'] ?? '-' }}</div>
                        <div class="nic">NIC: {{ $student['student_info']['nic'] ?? '-' }}</div>
                    </td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['birthday'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['medical_report_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['bc_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['vehicle_category'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['exam_date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['training_period'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['trial_date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['trial_result'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['license_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['license_date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; min-height: 30px;"></td>
                </tr>
            @empty
                <tr>
                    <td colspan="14" style="text-align: center; border: 1px solid #000000; padding: 15px; color: #000000;">
                        No students found for the selected period.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection

@section('summary')
@endsection
