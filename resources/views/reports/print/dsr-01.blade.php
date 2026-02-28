@extends('reports.print_layout')

@section('title', 'DSR-01: Comprehensive Registration & Result Log')

@section('report_title', 'DSR-01: Comprehensive Registration & Result Log')

@section('styles')
<style>
    @page {
        size: A4 landscape;
        margin: 0.5cm;
    }
    body {
        width: 100%;
        background: white !important;
    }
    table {
        width: 100%;
        border-collapse: collapse;
    }
    th, td {
        word-wrap: break-word;
        overflow-wrap: break-word;
        white-space: normal !important;
        vertical-align: top;
    }
    .col-no { width: 3%; }
    .col-date { width: 7%; }
    .col-index { width: 7%; }
    .col-info { width: 23%; }
    .col-bday { width: 7%; }
    .col-cat { width: 8%; }
    .col-bc { width: 7%; }
    .col-exam { width: 7%; }
    .col-train { width: 8%; }
    .col-trial { width: 7%; }
    .col-res { width: 5%; }
    .col-lic { width: 7%; }
    .col-sign { width: 7%; }
</style>
@endsection

@section('content')
<div class="w-full">
    <table class="w-full border-collapse border border-black text-black">
        <thead>
            <tr class="bg-gray-50">
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-no">No</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-date">Admission Date</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-index">Index No</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal col-info text-left">Student Name, Address & NIC</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-bday">Birthday</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-cat">Category</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-bc">BC No</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-exam">Exam Date</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-train">Training Dates</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-trial">Trial Date</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-res">Result</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-lic">License No</th>
                <th class="border border-black px-1 py-1 text-[7pt] font-normal text-center col-sign">Signature</th>
            </tr>
        </thead>
        <tbody>
            @foreach($students as $index => $record)
            <tr>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $index + 1 }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['registration_date'] ?? $record['date'] ?? '-' }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['index_number'] }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-left">
                    <div>{{ $record['full_name'] ?? $record['name'] ?? '-' }}</div>
                    <div>{{ $record['address'] ?? '-' }}</div>
                    <div>{{ $record['id_number'] ?? $record['nic'] ?? '-' }}</div>
                </td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['birthday'] }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['vehicle_categories'] ?? $record['vehicle_category'] ?? '-' }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['bc_number'] }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['exam_date'] }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['training_period'] }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['trial_date'] }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['final_status'] ?? $record['trial_result'] ?? '-' }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center">{{ $record['license_number'] }}</td>
                <td class="border border-black px-1 py-1 text-[7pt] text-center"></td>
            </tr>
            @endforeach
        </tbody>
    </table>
</div>
@endsection

@section('summary')
<div class="mt-4 flex justify-between text-[9px] text-black italic">
    <div>Generated Date: {{ $generated_at->format('Y-m-d H:i') }}</div>
    <div>Branch: {{ $branch->name ?? 'All Branches' }}</div>
    <div>Date Range: {{ $date_from }} to {{ $date_to }}</div>
</div>
@endsection
