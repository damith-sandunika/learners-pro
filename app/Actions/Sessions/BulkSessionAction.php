<?php

namespace App\Actions\Sessions;

use App\Enums\SessionStatus;
use App\Models\CategoryTask;
use App\Models\ExamTask;
use App\Models\LicenseCategory;
use App\Models\PracticalSession;
use App\Models\Student;
use App\Models\StudentExamTask;
use App\Models\StudentExamTaskCompletion;
use App\Models\StudentTask;
use App\Services\SessionService;
use App\Services\TaskService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BulkSessionAction
{
    public function __construct(
        private SessionService $sessionService,
        private TaskService $taskService
    ) {}

    public function storeBulk(Request $request): array
    {
        $user = auth()->user();

        return DB::transaction(function () use ($request, $user) {
            $createdCount = 0;
            $errors = [];

            foreach ($request->student_ids ?? [] as $studentId) {
                try {
                    $sessionData = [
                        'student_id' => $studentId,
                        'instructor_id' => $request->instructor_id ?: null,
                        'session_date' => $request->session_date,
                        'start_time' => $request->start_time,
                        'end_time' => $request->end_time,
                        'session_type' => $request->session_type,
                        'status' => 'Completed',
                        'is_present' => true,
                        'marked_by' => $user->id,
                        'attendance_marked_at' => now(),
                        'notes' => 'Bulk session booking',
                        'vehicle_id' => $request->session_type === 'Practical' ? $request->vehicle_id : null,
                    ];

                    $this->sessionService->bookSession($sessionData, $createdCount > 0);
                    $createdCount++;

                    if ($student = Student::find($studentId)) {
                        $this->applyTasksForStudent($student, $request, $request->session_type, $user);
                    }
                } catch (\Exception $e) {
                    $student = Student::find($studentId);
                    $name = $student ? $student->full_name : "ID {$studentId}";
                    $errors[] = "{$name}: " . $e->getMessage();
                }
            }

            return ['created' => $createdCount, 'errors' => $errors];
        });
    }

    public function updateBulk(Request $request): void
    {
        $user = auth()->user();

        DB::transaction(function () use ($request, $user) {
            $existingSessions = PracticalSession::whereIn('id', $request->session_ids)->get();
            if ($existingSessions->isEmpty()) {
                return;
            }

            $sessionType = $existingSessions->first()->session_type;
            $branchId = $existingSessions->first()->branch_id;
            $oldIds = $existingSessions->pluck('student_id')->toArray();
            $newIds = $request->student_ids;

            $toRemove = array_diff($oldIds, $newIds);
            $toAdd = array_diff($newIds, $oldIds);

            foreach ($existingSessions as $session) {
                if (in_array($session->student_id, $toRemove, true)) {
                    $this->sessionService->deleteSession($session->id);
                    continue;
                }

                $updateData = [
                    'session_date' => $request->session_date,
                    'start_time' => $request->start_time,
                    'end_time' => $request->end_time,
                    'instructor_id' => $request->instructor_id,
                ];
                if ($session->session_type === 'Practical') {
                    $updateData['vehicle_id'] = $request->vehicle_id;
                }

                $this->sessionService->updateSession($session->id, $updateData, $request->session_ids);
                if ($student = Student::find($session->student_id)) {
                    $this->applyTasksForStudent($student, $request, $sessionType, $user);
                }
            }

            foreach ($toAdd as $studentId) {
                $student = Student::find($studentId);
                if (!$student) {
                    continue;
                }
                $sessionData = [
                    'student_id' => $studentId,
                    'branch_id' => $branchId,
                    'session_date' => $request->session_date,
                    'start_time' => $request->start_time,
                    'end_time' => $request->end_time,
                    'session_type' => $sessionType,
                    'instructor_id' => $request->instructor_id,
                    'is_present' => true,
                    'attendance_marked_at' => now(),
                    'marked_by' => $user->id,
                    'status' => SessionStatus::COMPLETED->value,
                    'vehicle_id' => $sessionType === 'Practical' ? $request->vehicle_id : null,
                ];

                $this->sessionService->createSession($sessionData);
                $this->applyTasksForStudent($student, $request, $sessionType, $user);
            }
        });
    }

    public function destroyBulk(array $sessionIds): void
    {
        DB::transaction(function () use ($sessionIds) {
            foreach ($sessionIds as $id) {
                $this->sessionService->deleteSession($id);
            }
        });
    }

    private function applyTasksForStudent(Student $student, Request $request, string $sessionType, $user): void
    {
        if ($sessionType === 'Practical' && is_array($request->task_names)) {
            $categories = LicenseCategory::whereHas('students', fn ($q) => $q->where('students.id', $student->id))->get();
            foreach ($categories as $category) {
                foreach ($request->task_names as $taskName) {
                    $categoryTask = CategoryTask::where('category_id', $category->id)->where('task_name', $taskName)->first();
                    if (!$categoryTask) {
                        continue;
                    }
                    $existing = StudentTask::where('student_id', $student->id)
                        ->where('task_name', $taskName)
                        ->where('license_category_id', $category->id)
                        ->first();
                    if ($existing && $existing->is_completed) {
                        continue;
                    }
                    $this->taskService->markTaskComplete(
                        $student,
                        [
                            'task_name' => $categoryTask->task_name,
                            'description' => $categoryTask->description,
                            'order' => $categoryTask->order,
                            'license_category_id' => $category->id,
                        ],
                        "Completed during bulk session on {$request->session_date}",
                        true,
                        $request->instructor_id ?: $user->id
                    );
                }
            }
        } elseif ($sessionType === 'Theory' && is_array($request->task_ids)) {
            foreach ($request->task_ids as $taskId) {
                if (!ExamTask::find($taskId)) {
                    continue;
                }
                $existing = StudentExamTask::where('student_id', $student->id)->where('exam_task_id', $taskId)->first();
                if ($existing && $existing->is_completed) {
                    continue;
                }
                if (!$existing) {
                    StudentExamTask::create([
                        'student_id' => $student->id,
                        'exam_task_id' => $taskId,
                        'is_completed' => true,
                        'completed_at' => now(),
                        'completed_by' => $request->instructor_id ?: $user->id,
                        'notes' => "Completed during bulk session on {$request->session_date}",
                    ]);
                } else {
                    $existing->update([
                        'is_completed' => true,
                        'completed_at' => now(),
                        'completed_by' => $request->instructor_id ?: $user->id,
                    ]);
                }

                StudentExamTaskCompletion::create([
                    'student_id' => $student->id,
                    'exam_task_id' => $taskId,
                    'date' => $request->session_date,
                    'start_time' => $request->start_time,
                    'end_time' => $request->end_time,
                    'instructor_id' => $request->instructor_id ?: $user->id,
                    'notes' => 'Bulk session task completion',
                ]);
            }
        }
    }
}
