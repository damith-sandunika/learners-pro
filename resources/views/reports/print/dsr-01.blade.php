@extends('reports.print_layout')

@section('title', 'DSR-01: Comprehensive Registration & Result Log')

@section('styles')
<style>
    @media print {
        @page { size: A4 landscape; }
        table tbody td { font-size: 7pt !important; padding: 2pt 1.5pt; color: #000000 !important; }
        table thead th { font-size: 8pt !important; padding: 3pt 1.5pt; color: #000000 !important; border: 1px solid #000000 !important; }
    }
    table tbody td { font-size: 7pt !important; color: #000000 !important; }
    table thead th { font-size: 8pt !important; color: #000000 !important; }
</style>
@endsection

@section('report_title')
    <u>DSR - 01: Comprehensive Registration &amp; Result Log</u>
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
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Registration Date</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Index Number</th>
                <th style="width: 10%; font-weight: bold; border: 1px solid #000000; color: #000000;">Full Name</th>
                <th style="width: 12%; font-weight: bold; border: 1px solid #000000; color: #000000;">Address</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">ID Number (NIC)</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Birthday</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">Vehicle Categories</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">Medical Report No.</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">License Number</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">BC Number</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Exam Date</th>
                <th style="width: 4%; font-weight: bold; border: 1px solid #000000; color: #000000;">Training Period (Days)</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Trial Date</th>
                <th style="width: 5%; font-weight: bold; border: 1px solid #000000; color: #000000;">Final Status</th>
                <th style="width: 6%; font-weight: bold; border: 1px solid #000000; color: #000000;">Officer Signature</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $student)
                <tr>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['registration_date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['index_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['full_name'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['address'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['id_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['birthday'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['vehicle_categories'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['medical_report_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['license_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['bc_number'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['exam_date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['training_period'] ?? '0' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['trial_date'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ $student['final_status'] ?? '-' }}</td>
                    <td style="border: 1px solid #000000; color: #000000;"></td>
                </tr>
            @empty
                <tr>
                    <td colspan="15" style="text-align: center; border: 1px solid #000000; padding: 15px; color: #000000;">
                        No students found for the selected period.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection

@section('summary')
@endsection
