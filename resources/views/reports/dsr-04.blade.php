@extends('reports.print_layout')

@section('title', 'DSR-04: Exam Performance Report')

@section('report_title', 'DSR-04: Exam Performance Report')

@section('content')
<div class="mb-4 text-xs text-black italic text-center">
    Exam Date: {{ $exam_date }}
</div>

<div class="grid grid-cols-2 gap-8 mb-6">
    <div>
        <table class="min-w-full border-collapse border border-black text-black text-xs">
            <thead>
                <tr class="bg-gray-100">
                    <th class="border border-black px-2 py-1 font-bold text-center w-12">No</th>
                    <th class="border border-black px-2 py-1 font-bold">Index No</th>
                    <th class="border border-black px-2 py-1 font-bold">Student Name</th>
                    <th class="border border-black px-2 py-1 font-bold text-center">Result</th>
                </tr>
            </thead>
            <tbody>
                @foreach($students as $index => $student)
                <tr>
                    <td class="border border-black px-2 py-1 text-center">{{ $index + 1 }}</td>
                    <td class="border border-black px-2 py-1 font-bold">{{ $student['index_number'] }}</td>
                    <td class="border border-black px-2 py-1 uppercase">{{ $student['full_name'] }}</td>
                    <td class="border border-black px-2 py-1 text-center font-bold {{ $student['result'] === 'Passed' ? 'text-green-800' : 'text-red-800' }}">
                        {{ $student['result'] }}
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div>
        <div class="border border-black p-4 bg-gray-50 h-fit">
            <h3 class="font-bold text-sm border-b border-black mb-3 pb-1">Performance Summary</h3>
            <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                    <span>Total Candidates:</span>
                    <span class="font-bold">{{ $summary['total_candidates'] }}</span>
                </div>
                <div class="flex justify-between text-green-800">
                    <span>Passed:</span>
                    <span class="font-bold">{{ $summary['pass_count'] }} ({{ $summary['pass_percentage'] }}%)</span>
                </div>
                <div class="flex justify-between text-red-800">
                    <span>Failed:</span>
                    <span class="font-bold">{{ $summary['fail_count'] }} ({{ $summary['fail_percentage'] }}%)</span>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection

@section('summary')
<div class="mt-8 flex justify-between text-[10px] text-black italic">
    <div>Generated: {{ $generated_at->format('Y-m-d H:i') }} | {{ $branch->name ?? 'All Branches' }}</div>
    <div class="text-right">
        <div class="w-48 border-b border-black h-8 mb-1 ml-auto"></div>
        <p class="font-bold">Authorized Officer Signature</p>
    </div>
</div>
@endsection
