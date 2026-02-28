@extends('reports.print_layout')

@section('title', 'DSR-02: Individual Training Log')

@section('report_title', 'DSR-02: Individual Training Log')

@section('content')
@if($student)
<div class="mb-4 border border-black p-2 text-black">
    <div class="grid grid-cols-2 gap-4">
        <div>
            <span class="font-bold">Student Name:</span> {{ $student->full_name }}
        </div>
        <div>
            <span class="font-bold">Index Number:</span> {{ $student->index_number }}
        </div>
        <div>
            <span class="font-bold">NIC Number:</span> {{ $student->nic }}
        </div>
        <div>
            <span class="font-bold">Admission Date:</span> {{ $student->admission_date ? \Carbon\Carbon::parse($student->admission_date)->format('Y-m-d') : '-' }}
        </div>
    </div>
</div>

<!-- Theory Section -->
<div class="mb-4">
    <h3 class="bg-black text-white px-2 py-1 text-sm font-bold uppercase mb-2">Theory / Exam Lessons</h3>
    <table class="min-w-full border-collapse border border-black text-black">
        <thead>
            <tr class="bg-gray-100">
                <th class="border border-black px-2 py-1 text-xs font-bold text-center w-24">Date</th>
                <th class="border border-black px-2 py-1 text-xs font-bold">Lesson Title</th>
                <th class="border border-black px-2 py-1 text-xs font-bold text-center w-20">Start</th>
                <th class="border border-black px-2 py-1 text-xs font-bold text-center w-20">End</th>
                <th class="border border-black px-2 py-1 text-xs font-bold">Instructor</th>
            </tr>
        </thead>
        <tbody>
            @foreach($examTaskCompletions as $task)
            <tr>
                <td class="border border-black px-2 py-1 text-xs text-center">{{ $task['date'] ?: '-' }}</td>
                <td class="border border-black px-2 py-1 text-xs">{{ $task['task_name'] }}</td>
                <td class="border border-black px-2 py-1 text-xs text-center">{{ $task['start_time'] ?: '-' }}</td>
                <td class="border border-black px-2 py-1 text-xs text-center">{{ $task['end_time'] ?: '-' }}</td>
                <td class="border border-black px-2 py-1 text-xs">{{ $task['instructor_name'] ?: '-' }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</div>

<!-- Practical Section -->
<div>
    <h3 class="bg-black text-white px-2 py-1 text-sm font-bold uppercase mb-2">Practical Training Sessions</h3>
    
    @foreach($practicalTasksByCategory as $category)
    <div class="mb-6 avoid-break">
        <h4 class="font-bold text-xs border-b border-black mb-1">Category: {{ $category['category_name'] }}</h4>
        <table class="min-w-full border-collapse border border-black text-black">
            <thead>
                <tr class="bg-gray-50">
                    <th class="border border-black px-2 py-1 text-xs font-bold">Practical Task</th>
                    <th class="border border-black px-2 py-1 text-xs font-bold text-center w-24">Date</th>
                    <th class="border border-black px-2 py-1 text-xs font-bold">Instructor</th>
                    <th class="border border-black px-2 py-1 text-xs font-bold text-center w-32">Student Signature</th>
                </tr>
            </thead>
            <tbody>
                @foreach($category['tasks'] as $task)
                <tr>
                    <td class="border border-black px-2 py-1 text-xs">{{ $task['task_name'] }}</td>
                    <td class="border border-black px-2 py-1 text-xs text-center">{{ $task['date'] ?: '-' }}</td>
                    <td class="border border-black px-2 py-1 text-xs">{{ $task['instructor_name'] ?: '-' }}</td>
                    <td class="border border-black px-2 py-1 text-xs h-8"></td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endforeach
</div>
@else
<div class="text-center p-8 border border-red-500 text-red-600 font-bold">
    Student data not found.
</div>
@endif
@endsection

@section('styles')
<style>
    .avoid-break {
        page-break-inside: avoid;
    }
</style>
@endsection
