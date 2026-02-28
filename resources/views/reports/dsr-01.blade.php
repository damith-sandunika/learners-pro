@extends('reports.print_layout')

@section('title', 'DSR-01: Comprehensive Registration & Result Log')

@section('report_title', 'DSR-01: Comprehensive Registration & Result Log')

@section('content')
<div class="overflow-x-auto">
    <table class="min-w-full border-collapse border border-black text-black">
        <thead>
            <tr class="bg-white">
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">No</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Admission Date</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Index No</th>
                <th class="border border-black px-1 py-1 text-xs font-bold leading-tight">Student Name, Address & NIC</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Birthday</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Category</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Medical No</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Exam Date</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Training (Days)</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Trial Date</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Result</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">License No</th>
                <th class="border border-black px-1 py-1 text-xs font-bold text-center">Signature</th>
            </tr>
        </thead>
        <tbody>
            @foreach($students as $index => $student)
            <tr>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $index + 1 }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $student['date'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center font-bold">{{ $student['index_number'] }}</td>
                <td class="border border-black px-1 py-1 text-xs">
                    <div class="font-bold">{{ $student['student_info']['name'] }}</div>
                    <div class="text-[10px]">{{ $student['student_info']['address'] }}</div>
                    <div class="font-mono text-[10px]">{{ $student['student_info']['nic'] }}</div>
                </td>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $student['birthday'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center font-bold">{{ $student['vehicle_category'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $student['medical_report_number'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $student['exam_date'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $student['training_period'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $student['trial_date'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center font-bold">{{ $student['trial_result'] }}</td>
                <td class="border border-black px-1 py-1 text-xs text-center">{{ $student['license_number'] }}</td>
                <td class="border border-black px-1 py-1 text-xs h-8"></td>
            </tr>
            @endforeach
        </tbody>
    </table>
</div>
@endsection

@section('summary')
<div class="mt-4 flex justify-between text-xs text-black italic">
    <div>Generated Date: {{ $generated_at->format('Y-m-d H:i') }}</div>
    <div>Branch: {{ $branch->name ?? 'All Branches' }}</div>
    <div>Date Range: {{ $date_from }} to {{ $date_to }}</div>
</div>
@endsection
