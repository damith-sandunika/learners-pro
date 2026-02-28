@extends('reports.print_layout')

@section('title', 'DSR-05: License Category Performance Report')

@section('report_title', 'DSR-05: License Category Performance Report')

@section('content')
<div class="mb-4 text-xs text-black italic text-center">
    Trial Date: {{ $trial_date }}
</div>

<div class="mb-8">
    <h3 class="font-bold text-sm bg-black text-white px-2 py-1 mb-2">Category-wise Summary</h3>
    <table class="min-w-full border-collapse border border-black text-black text-xs">
        <thead>
            <tr class="bg-gray-100">
                <th class="border border-black px-2 py-2 font-bold text-center">License Category</th>
                <th class="border border-black px-2 py-2 font-bold text-center">Passed</th>
                <th class="border border-black px-2 py-2 font-bold text-center">Failed</th>
                <th class="border border-black px-2 py-2 font-bold text-center">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($category_summary as $letter => $stats)
            <tr>
                <td class="border border-black px-2 py-2 text-center font-bold text-lg leading-none">{{ $letter }}</td>
                <td class="border border-black px-2 py-2 text-center font-bold text-green-800 text-lg leading-none">{{ $stats['pass'] }}</td>
                <td class="border border-black px-2 py-2 text-center font-bold text-red-800 text-lg leading-none">{{ $stats['fail'] }}</td>
                <td class="border border-black px-2 py-2 text-center font-bold bg-gray-50 text-lg leading-none">{{ $stats['pass'] + $stats['fail'] }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</div>

<div>
    <h3 class="font-bold text-sm bg-black text-white px-2 py-1 mb-2">Candidate Details</h3>
    <table class="min-w-full border-collapse border border-black text-black text-[10px]">
        <thead>
            <tr class="bg-gray-100">
                <th class="border border-black px-2 py-1 font-bold text-center w-12">No</th>
                <th class="border border-black px-2 py-1 font-bold w-24">Index Number</th>
                <th class="border border-black px-2 py-1 font-bold">Student Name</th>
                <th class="border border-black px-2 py-1 font-bold text-center w-32">Passed Categories</th>
                <th class="border border-black px-2 py-1 font-bold text-center w-32">Failed Categories</th>
            </tr>
        </thead>
        <tbody>
            @forelse($students as $index => $student)
            <tr>
                <td class="border border-black px-2 py-1 text-center">{{ $index + 1 }}</td>
                <td class="border border-black px-2 py-1 font-bold">{{ $student['index_number'] }}</td>
                <td class="border border-black px-2 py-1 uppercase">{{ $student['name'] }}</td>
                <td class="border border-black px-2 py-1 text-center font-bold text-green-800">{{ $student['passed_categories'] ?: '-' }}</td>
                <td class="border border-black px-2 py-1 text-center font-bold text-red-800">{{ $student['failed_categories'] ?: '-' }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="5" class="border border-black px-2 py-8 text-center">No trail results found for this date.</td>
            </tr>
            @endforelse
        </tbody>
    </table>
</div>
@endsection

@section('summary')
<div class="mt-8 flex justify-between text-[10px] text-black italic">
    <div>Generated: {{ $generated_at->format('Y-m-d H:i') }} | {{ $branch->name ?? 'All Branches' }}</div>
    <div class="text-right">
        <div class="w-48 border-b border-black h-8 mb-1 ml-auto"></div>
        <p class="font-bold text-xs">Examiner / Responsible Officer Signature</p>
    </div>
</div>
@endsection
