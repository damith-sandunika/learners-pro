@extends('reports.print_layout')

@section('title', 'DSR-03: Training Attendance Report')

@section('report_title', 'DSR-03: Training Attendance Report')

@section('content')
<div class="mb-4 text-xs text-black italic text-center">
    Date Range: {{ $date_from }} to {{ $date_to }}
</div>

<table class="min-w-full border-collapse border border-black text-black">
    <thead>
        <tr class="bg-white">
            <th class="border border-black px-2 py-2 text-xs font-bold text-center w-12">No</th>
            <th class="border border-black px-2 py-2 text-xs font-bold text-center w-32">Date</th>
            <th class="border border-black px-2 py-2 text-xs font-bold text-center w-32">Index Number</th>
            <th class="border border-black px-2 py-2 text-xs font-bold">Student Name</th>
            <th class="border border-black px-2 py-2 text-xs font-bold text-center w-32">Signature</th>
        </tr>
    </thead>
    <tbody>
        @forelse($sessions as $index => $session)
        <tr>
            <td class="border border-black px-2 py-1 text-xs text-center">{{ $index + 1 }}</td>
            <td class="border border-black px-2 py-1 text-xs text-center">{{ $session['date'] }}</td>
            <td class="border border-black px-2 py-1 text-xs text-center font-bold">{{ $session['index_number'] }}</td>
            <td class="border border-black px-2 py-1 text-xs uppercase">{{ $session['student_name'] }}</td>
            <td class="border border-black px-2 py-1 text-xs h-8"></td>
        </tr>
        @empty
        <tr>
            <td colspan="5" class="border border-black px-2 py-8 text-center text-xs">No attendance records found for this period.</td>
        </tr>
        @endforelse
    </tbody>
</table>

<div class="mt-8 flex justify-between px-4">
    <div class="text-center">
        <div class="w-48 border-b border-black h-8 mb-1"></div>
        <p class="text-[10px] font-bold">Instructor Signature</p>
    </div>
    <div class="text-center">
        <div class="w-48 border-b border-black h-8 mb-1"></div>
        <p class="text-[10px] font-bold">Branch Manager / Supervisor</p>
    </div>
</div>
@endsection

@section('summary')
<div class="mt-4 flex justify-between text-[10px] text-black italic">
    <div>Total Present: {{ $total_count }}</div>
    <div>Generated: {{ $generated_at->format('Y-m-d H:i') }} | {{ $branch->name ?? 'All Branches' }}</div>
</div>
@endsection
