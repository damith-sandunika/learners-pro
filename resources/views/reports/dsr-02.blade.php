@extends('reports.layout')

@section('title', 'DSR-02: Individual Training Log')

@section('report_title')
    <u>DSR - 02: Individual Training Log</u>
@endsection

@section('content')
    <!-- Student Name and Index Number Header -->
    @if(isset($student) && $student)
    <div style="margin: 0 0 3mm 0; font-size: 10pt; font-weight: bold; color: #000000;">
        Student Name: {{ is_object($student) ? $student->full_name : ($student['full_name'] ?? 'N/A') }}
        @if(is_object($student) && $student->index_number)
            | Index Number: {{ $student->index_number }}
        @elseif(isset($student['index_number']))
            | Index Number: {{ $student['index_number'] }}
        @endif
    </div>
    @endif

    <!-- Table 1: Theory/Exam Lessons -->
    <div style="margin-top: 3mm; margin-bottom: 2mm; font-size: 9pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 1mm;">
        Theory / Lessons
    </div>
    <table style="width: 100%;">
        <thead>
            <tr>
                <th style="width: 15%; font-weight: bold; color: #000000;">Date</th>
                <th style="width: 30%; font-weight: bold; color: #000000;">Lesson Title</th>
                <th style="width: 15%; font-weight: bold; color: #000000;">Start Time</th>
                <th style="width: 15%; font-weight: bold; color: #000000;">End Time</th>
                <th style="width: 25%; font-weight: bold; color: #000000;">Instructor Name</th>
            </tr>
        </thead>
        <tbody>
            @php
                $completions = $examTaskCompletions ?? collect([]);
            @endphp
            @forelse($completions as $completion)
                <tr>
                    <td style="color: #000000;">{{ is_array($completion) ? ($completion['date'] ?? '') : ($completion->date ?? '') }}</td>
                    <td style="color: #000000;">{{ is_array($completion) ? ($completion['task_name'] ?? '') : ($completion['task_name'] ?? ($completion->examTask->task_name ?? '')) }}</td>
                    <td style="color: #000000;">{{ is_array($completion) ? ($completion['start_time'] ?? '') : ($completion->start_time ?? '') }}</td>
                    <td style="color: #000000;">{{ is_array($completion) ? ($completion['end_time'] ?? '') : ($completion->end_time ?? '') }}</td>
                    <td style="color: #000000;">{{ is_array($completion) ? ($completion['instructor_name'] ?? '') : ($completion->instructor->name ?? ($completion['instructor_name'] ?? '')) }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="5" class="text-center" style="padding: 15px; color: #000000;">
                        No theory tasks defined.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <!-- Table 2: Practical Training Log -->
    <div style="margin-top: 5mm; margin-bottom: 2mm; font-size: 9pt; font-weight: bold; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 1mm;">
        Practical Training
    </div>
    <table style="width: 100%;">
        <thead>
            <tr>
                <th style="width: 18%; font-weight: bold; color: #000000;">Practical Task</th>
                <th style="width: 12%; font-weight: bold; color: #000000;">Date</th>
                <th style="width: 12%; font-weight: bold; color: #000000;">Start Time</th>
                <th style="width: 12%; font-weight: bold; color: #000000;">End Time</th>
                <th style="width: 10%; font-weight: bold; color: #000000;">Driven KM</th>
                <th style="width: 18%; font-weight: bold; color: #000000;">Vehicle (Cat & No)</th>
                <th style="width: 18%; font-weight: bold; color: #000000;">Instructor Name</th>
            </tr>
        </thead>
        <tbody>
            @php
                // CRITICAL: Loop through student's licenseCategories, then through each category's tasks
                // Match each task with taskCompletions by task_id AND license_category_id
                $practicalTasks = collect([]);
                
                if (isset($student) && is_object($student) && $student->licenseCategories) {
                    foreach ($student->licenseCategories as $category) {
                        if ($category->tasks) {
                            foreach ($category->tasks as $task) {
                                // Find matching completion: must match task_id AND license_category_id
                                $completion = $student->taskCompletions->first(function ($tc) use ($task, $category) {
                                    $studentTask = $tc->studentTask ?? null;
                                    if (!$studentTask) return false;
                                    return $studentTask->task_name === $task->task_name 
                                        && $studentTask->license_category_id == $category->id;
                                });
                                
                                // Build task row data
                                $taskData = [
                                    'task_name' => $task->task_name ?? '',
                                    'date' => '',
                                    'start_time' => '',
                                    'end_time' => '',
                                    'driven_km' => '',
                                    'vehicle_info' => '',
                                    'instructor_name' => '',
                                ];
                                
                                if ($completion) {
                                    $taskData['date'] = $completion->date ? \Carbon\Carbon::parse($completion->date)->format('Y-m-d') : '';
                                    $taskData['start_time'] = $completion->start_time ?? '';
                                    $taskData['end_time'] = $completion->end_time ?? '';
                                    $taskData['driven_km'] = isset($completion->driven_km) ? number_format($completion->driven_km, 2) : '';
                                    
                                    if ($completion->vehicle) {
                                        $taskData['vehicle_info'] = ($completion->vehicle->license_category ?? '') . ' - ' . ($completion->vehicle->vehicle_number ?? '');
                                    }
                                    
                                    if ($completion->instructor) {
                                        $taskData['instructor_name'] = $completion->instructor->name ?? '';
                                    }
                                }
                                
                                $practicalTasks->push($taskData);
                            }
                        }
                    }
                }
            @endphp
            @forelse($practicalTasks as $task)
                <tr>
                    <td style="color: #000000;">{{ $task['task_name'] }}</td>
                    <td style="color: #000000;">{{ $task['date'] }}</td>
                    <td style="color: #000000;">{{ $task['start_time'] }}</td>
                    <td style="color: #000000;">{{ $task['end_time'] }}</td>
                    <td class="text-right" style="color: #000000;">{{ $task['driven_km'] }}</td>
                    <td style="color: #000000;">{{ $task['vehicle_info'] }}</td>
                    <td style="color: #000000;">{{ $task['instructor_name'] }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" class="text-center" style="padding: 15px; color: #000000;">
                        No practical tasks defined.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
@endsection

@section('summary')
@endsection
