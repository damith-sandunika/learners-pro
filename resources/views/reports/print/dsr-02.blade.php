@extends('reports.print_layout')

@section('title', 'DSR-02: Individual Training Log')

@section('report_title')
    <u>DSR - 02: Individual Training Log</u>
@endsection

@section('content')
    <!-- Student Name and Index Number Header -->
    @if(isset($student) && $student)
    <div style="margin-bottom: 3mm; font-size: 10pt; font-weight: bold; color: #000000;">
        Student Name: {{ is_object($student) ? $student->full_name : ($student['full_name'] ?? 'N/A') }}
        @if(is_object($student) && $student->index_number)
            | Index Number: {{ $student->index_number }}
        @elseif(isset($student['index_number']))
            | Index Number: {{ $student['index_number'] }}
        @endif
    </div>
    @endif

    <!-- Table 1: Theory/Exam Lessons - Show ALL Tasks -->
    <div style="margin-top: 3mm; margin-bottom: 2mm; font-size: 9pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 1mm;">
        Theory / Lessons
    </div>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 5mm; page-break-inside: avoid;">
        <thead>
            <tr>
                <th style="width: 15%; font-weight: bold; border: 1px solid #000000; color: #000000;">Date</th>
                <th style="width: 30%; font-weight: bold; border: 1px solid #000000; color: #000000;">Lesson Title</th>
                <th style="width: 15%; font-weight: bold; border: 1px solid #000000; color: #000000;">Start Time</th>
                <th style="width: 15%; font-weight: bold; border: 1px solid #000000; color: #000000;">End Time</th>
                <th style="width: 25%; font-weight: bold; border: 1px solid #000000; color: #000000;">Instructor Name</th>
            </tr>
        </thead>
        <tbody>
            @php
                $completions = $examTaskCompletions ?? collect([]);
            @endphp
            @forelse($completions as $completion)
                <tr>
                    <td style="border: 1px solid #000000; color: #000000;">{{ is_array($completion) ? ($completion['date'] ?? '') : ($completion->date ?? '') }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ is_array($completion) ? ($completion['task_name'] ?? '') : ($completion['task_name'] ?? ($completion->examTask->task_name ?? '')) }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ is_array($completion) ? ($completion['start_time'] ?? '') : ($completion->start_time ?? '') }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ is_array($completion) ? ($completion['end_time'] ?? '') : ($completion->end_time ?? '') }}</td>
                    <td style="border: 1px solid #000000; color: #000000;">{{ is_array($completion) ? ($completion['instructor_name'] ?? '') : ($completion->instructor->name ?? ($completion['instructor_name'] ?? '')) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="5" style="text-align: center; border: 1px solid #000000; padding: 15px; color: #000000;">
                        No theory tasks defined.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Practical Training - Grouped by Category -->
    @php
        $studentCategories = $student->licenseCategories ?? collect([]);
    @endphp
    
    @if($studentCategories->count() > 0)
        @foreach($studentCategories->sortBy('letter') as $index => $category)
            <!-- Category Sub-heading -->
            <div style="margin-top: {{ $index > 0 ? '8mm' : '5mm' }}; margin-bottom: 2mm; font-size: 10pt; font-weight: bold; color: #000000; {{ $index > 0 ? 'page-break-before: always;' : '' }}">
                Category: {{ $category->letter ?? '' }} - {{ $category->name ?? '' }}
            </div>
            
            <!-- Tasks Table for this Category - Show ALL Tasks from Master List -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: {{ $index < $studentCategories->count() - 1 ? '8mm' : '0' }}; page-break-inside: avoid;">
                <thead>
                    <tr>
                        <th style="width: 18%; font-weight: bold; border: 1px solid #000000; color: #000000;">Practical Task</th>
                        <th style="width: 12%; font-weight: bold; border: 1px solid #000000; color: #000000;">Date</th>
                        <th style="width: 12%; font-weight: bold; border: 1px solid #000000; color: #000000;">Start Time</th>
                        <th style="width: 12%; font-weight: bold; border: 1px solid #000000; color: #000000;">End Time</th>
                        <th style="width: 10%; font-weight: bold; border: 1px solid #000000; color: #000000;">Driven KM</th>
                        <th style="width: 18%; font-weight: bold; border: 1px solid #000000; color: #000000;">Vehicle (Cat & No)</th>
                        <th style="width: 18%; font-weight: bold; border: 1px solid #000000; color: #000000;">Instructor Name</th>
                    </tr>
                </thead>
                <tbody>
                    @php
                        $categoryTasks = $category->tasks ?? collect();
                    @endphp
                    @forelse($categoryTasks as $task)
                        @php
                            // CRITICAL: Find completion by matching task_name AND license_category_id
                            // Look for StudentTaskCompletion where:
                            // 1. studentTask->task_name matches $task->task_name
                            // 2. studentTask->license_category_id matches $category->id
                            // Use earliest completion if multiple exist
                            $completion = null;
                            if ($student->taskCompletions) {
                                $matchingCompletions = $student->taskCompletions->filter(function ($comp) use ($task, $category) {
                                    $studentTask = $comp->studentTask ?? null;
                                    if (!$studentTask) {
                                        return false;
                                    }
                                    $nameMatch = $studentTask->task_name === $task->task_name;
                                    $categoryMatch = $studentTask->license_category_id == $category->id;
                                    return $nameMatch && $categoryMatch;
                                });
                                
                                // Get earliest completion (first by date, then by start_time)
                                if ($matchingCompletions->isNotEmpty()) {
                                    $completion = $matchingCompletions->sortBy([
                                        ['date', 'asc'],
                                        ['start_time', 'asc']
                                    ])->first();
                                }
                            }
                        @endphp
                        <tr>
                            <td style="border: 1px solid #000000; color: #000000;">{{ $task->task_name ?? '' }}</td>
                            <td style="border: 1px solid #000000; color: #000000;">{{ $completion ? ($completion->date ? $completion->date->format('Y-m-d') : '') : '' }}</td>
                            <td style="border: 1px solid #000000; color: #000000;">{{ $completion ? ($completion->start_time ?? '') : '' }}</td>
                            <td style="border: 1px solid #000000; color: #000000;">{{ $completion ? ($completion->end_time ?? '') : '' }}</td>
                            <td style="text-align: right; border: 1px solid #000000; color: #000000;">{{ $completion && $completion->driven_km ? number_format($completion->driven_km, 2) : '' }}</td>
                            <td style="border: 1px solid #000000; color: #000000;">
                                @if($completion && $completion->vehicle)
                                    {{ $completion->vehicle->license_category ?? '' }} - {{ $completion->vehicle->vehicle_number ?? '' }}
                                @endif
                            </td>
                            <td style="border: 1px solid #000000; color: #000000;">{{ $completion && $completion->instructor ? $completion->instructor->name : '' }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" style="text-align: center; border: 1px solid #000000; padding: 15px; color: #000000;">
                                No practical tasks defined for this category.
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        @endforeach
    @else
        <div style="margin-top: 5mm; margin-bottom: 2mm; font-size: 10pt; font-weight: bold; color: #000000;">
            Practical Training
        </div>
        <table style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr>
                    <th style="width: 18%; font-weight: bold; border: 1px solid #000000; color: #000000;">Practical Task</th>
                    <th style="width: 12%; font-weight: bold; border: 1px solid #000000; color: #000000;">Date</th>
                    <th style="width: 12%; font-weight: bold; border: 1px solid #000000; color: #000000;">Start Time</th>
                    <th style="width: 12%; font-weight: bold; border: 1px solid #000000; color: #000000;">End Time</th>
                    <th style="width: 10%; font-weight: bold; border: 1px solid #000000; color: #000000;">Driven KM</th>
                    <th style="width: 18%; font-weight: bold; border: 1px solid #000000; color: #000000;">Vehicle (Cat & No)</th>
                    <th style="width: 18%; font-weight: bold; border: 1px solid #000000; color: #000000;">Instructor Name</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td colspan="7" style="text-align: center; border: 1px solid #000000; padding: 15px; color: #000000;">
                        No practical tasks defined.
                    </td>
                </tr>
            </tbody>
        </table>
    @endif
@endsection

@section('summary')
@endsection
