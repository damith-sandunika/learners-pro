@extends('reports.layout')

@section('title', 'DSR-01: Student Registration & Training Report')

@section('styles')
    <style>
        @page {
            size: A4 landscape;
        }
        /* DSR-01 specific: 7pt font for all table data */
        table tbody td {
            font-size: 7pt !important;
            padding: 2pt 1.5pt;
        }
        table thead th {
            font-size: 8pt !important;
            padding: 3pt 1.5pt;
        }
        /* Stacked student info styling */
        .student-info-stacked {
            font-size: 7pt;
            line-height: 1.2;
        }
        .student-info-stacked .name {
            font-weight: bold;
            margin-bottom: 1pt;
            font-size: 7pt;
        }
        .student-info-stacked .address {
            margin-bottom: 0.5pt;
            font-size: 7pt;
        }
        .student-info-stacked .nic {
            font-size: 6pt;
        }
    </style>
@endsection

@section('report_title')
    <u>DSR - 01: Student Registration & Training Report</u>
@endsection

@section('content')
    <div class="report-info mb-2">
        Period: {{ \Carbon\Carbon::parse($date_from)->format('M d, Y') }} to {{ \Carbon\Carbon::parse($date_to)->format('M d, Y') }}
        @if($branch)
            | Branch: {{ is_object($branch) ? $branch->name : ($branch['name'] ?? 'N/A') }}
        @endif
        | Generated: {{ \Carbon\Carbon::parse($generated_at)->format('M d, Y h:i A') }}
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 5%;">Date</th>
                <th style="width: 6%;">Index Number</th>
                <th style="width: 18%;">Student Information</th>
                <th style="width: 5%;">Date of Birth</th>
                <th style="width: 6%;">Medical Report Number</th>
                <th style="width: 6%;">BC Number</th>
                <th style="width: 5%;">Vehicle Category</th>
                <th style="width: 5%;">Exam Date</th>
                <th style="width: 5%;">Training Period<br/>(Days)</th>
                <th style="width: 5%;">Trial Date</th>
                <th style="width: 5%;">Trial Result</th>
                <th style="width: 6%;">License Number</th>
                <th style="width: 5%;">License Issued Date</th>
                <th style="width: 8%;">Officer Signature</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td>{{ $student['date'] ?? '-' }}</td>
                    <td>{{ $student['index_number'] ?? '-' }}</td>
                    <td class="student-info-stacked">
                        <div class="name">{{ $student['student_info']['name'] ?? '-' }}</div>
                        <div class="address">{{ $student['student_info']['address'] ?? '-' }}</div>
                        <div class="nic">NIC: {{ $student['student_info']['nic'] ?? '-' }}</div>
                    </td>
                    <td>{{ $student['birthday'] ?? '-' }}</td>
                    <td>{{ $student['medical_report_number'] ?? '-' }}</td>
                    <td>{{ $student['bc_number'] ?? '-' }}</td>
                    <td>{{ $student['vehicle_category'] ?? '-' }}</td>
                    <td>{{ $student['exam_date'] ?? '-' }}</td>
                    <td>{{ $student['training_period'] ?? '-' }}</td>
                    <td>{{ $student['trial_date'] ?? '-' }}</td>
                    <td>{{ $student['trial_result'] ?? '-' }}</td>
                    <td>{{ $student['license_number'] ?? '-' }}</td>
                    <td>{{ $student['license_date'] ?? '-' }}</td>
                    <td style="min-height: 30px;"></td>
                </tr>
            @empty
                <tr>
                    <td colspan="14" class="text-center" style="padding: 20px;">
                        No students found for the selected period.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection
