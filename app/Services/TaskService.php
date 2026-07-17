<?php

namespace App\Services;

use App\Models\StudentTask;
use App\Models\CategoryTask;
use App\Models\Student;
use Illuminate\Support\Facades\DB;

/**
 * Task Service
 * 
 * Centralized service for managing student task completions.
 * Ensures consistent tracking of who completed tasks and when.
 * 
 * @package App\Services
 */
class TaskService extends BaseService
{
    /**
     * Mark a task as completed.
     * 
     * Creates or updates a student task record and tracks who completed it.
     * Prevents instructors from overriding admin completions.
     * 
     * @param Student $student The student
     * @param CategoryTask|array $taskData Either a CategoryTask model or array with task_name, description, order, license_category_id
     * @param string|null $comment Optional comment/notes
     * @param bool $forceOverride If true, allows overriding existing completions (for admins only)
     * @return StudentTask
     * @throws \Exception
     */
    public function markTaskComplete(Student $student, $taskData, ?string $comment = null, bool $forceOverride = false, ?int $completedByUserId = null): StudentTask
    {
        $user = $this->getUser();
        
        if (!$user && !$completedByUserId) {
            throw new \Exception('User must be authenticated to mark tasks as complete.');
        }

        // Extract task information
        $taskName = $taskData instanceof CategoryTask ? $taskData->task_name : $taskData['task_name'];
        $description = $taskData instanceof CategoryTask ? $taskData->description : ($taskData['description'] ?? null);
        $order = $taskData instanceof CategoryTask ? $taskData->order : ($taskData['order'] ?? 0);
        $licenseCategoryId = $taskData instanceof CategoryTask ? $taskData->category_id : ($taskData['license_category_id'] ?? $taskData['category_id'] ?? null);

        return DB::transaction(function () use ($student, $taskName, $description, $order, $licenseCategoryId, $comment, $forceOverride, $user, $completedByUserId) {
            // Build where conditions for finding existing task
            $whereConditions = [
                'student_id' => $student->id,
                'task_name' => $taskName,
            ];
            
            // If license_category_id is provided, use it to isolate tasks by category
            if ($licenseCategoryId) {
                $whereConditions['license_category_id'] = $licenseCategoryId;
            } else {
                // Legacy support: if no category_id, match tasks without category (nullable)
                $whereConditions['license_category_id'] = null;
            }
            
            // Use updateOrCreate to prevent duplicates
            $studentTask = StudentTask::updateOrCreate(
                $whereConditions,
                [
                    'student_id' => $student->id,
                    'license_category_id' => $licenseCategoryId,
                    'task_name' => $taskName,
                    'description' => $description,
                    'order' => $order,
                ]
            );

            // Check if task is already completed (for permission checks)
            if ($studentTask->is_completed && !$forceOverride && $user) {
                // Check permissions: Instructors cannot override admin completions
                if ($user->isInstructor()) {
                    $completedBy = $studentTask->completedBy;
                    if ($completedBy && ($completedBy->isSaasAdmin() || $completedBy->isManager())) {
                        throw new \Exception('This task was already completed by an administrator and cannot be modified by instructors.');
                    }
                }
            }

            // Update completion status if needed
            if (!$studentTask->is_completed || $forceOverride) {
                $studentTask->is_completed = true;
                $studentTask->completed_at = now();
                $studentTask->completed_by = $completedByUserId ?? ($user ? $user->id : null);
            }
            
            // Append comment if provided
            if ($comment) {
                $datePrefix = now()->format('Y-m-d H:i') . ': ';
                $existingNotes = $studentTask->instructor_notes ? $studentTask->instructor_notes . "\n\n" : '';
                $studentTask->instructor_notes = $existingNotes . $datePrefix . $comment;
            }
            
            $studentTask->save();

            // Reload with relationship
            return $studentTask->load('completedBy');
        });
    }

    /**
     * Mark multiple tasks as completed.
     * 
     * @param Student $student The student
     * @param array $tasks Array of task data (each should have task_id or task_name)
     * @param CategoryTask[]|null $categoryTasks Optional map of category tasks for reference
     * @return array Array of created/updated StudentTask models
     */
    public function markTasksComplete(Student $student, array $tasks, ?array $categoryTasks = null): array
    {
        $results = [];
        $categoryTasksMap = null;

        // Build category tasks map if provided
        if ($categoryTasks) {
            $categoryTasksMap = [];
            foreach ($categoryTasks as $ct) {
                $categoryTasksMap[$ct->id] = $ct;
            }
        }

        foreach ($tasks as $taskData) {
            try {
                // Get task info from category task if available
                $taskInfo = null;
                if (isset($taskData['task_id']) && $categoryTasksMap && isset($categoryTasksMap[$taskData['task_id']])) {
                    $taskInfo = $categoryTasksMap[$taskData['task_id']];
                } elseif (isset($taskData['task_name'])) {
                    $taskInfo = $taskData;
                } else {
                    continue; // Skip if no valid task data
                }

                // If license_category_id is provided in taskData, use it (for category-specific tasks)
                if (isset($taskData['license_category_id'])) {
                    if (is_array($taskInfo)) {
                        $taskInfo['license_category_id'] = $taskData['license_category_id'];
                        $taskInfo['category_id'] = $taskData['license_category_id'];
                    } elseif ($taskInfo instanceof CategoryTask) {
                        // Create array representation with category_id
                        $taskInfo = [
                            'task_name' => $taskInfo->task_name,
                            'description' => $taskInfo->description,
                            'order' => $taskInfo->order,
                            'license_category_id' => $taskData['license_category_id'],
                            'category_id' => $taskData['license_category_id'],
                        ];
                    }
                }

                $comment = $taskData['comment'] ?? null;
                $result = $this->markTaskComplete($student, $taskInfo, $comment);
                $results[] = $result;
            } catch (\Exception $e) {
                // Log error but continue with other tasks
                \Log::warning('Failed to mark task as complete: ' . $e->getMessage(), [
                    'student_id' => $student->id,
                    'task_data' => $taskData,
                ]);
            }
        }

        return $results;
    }

    /**
     * Unmark a task as completed.
     * 
     * @param StudentTask $task The task to unmark
     * @param bool $forceOverride If true, allows overriding existing completions (for admins only)
     * @return StudentTask
     * @throws \Exception
     */
    public function unmarkTaskComplete(StudentTask $task, bool $forceOverride = false): StudentTask
    {
        $user = $this->getUser();
        
        if (!$user) {
            throw new \Exception('User must be authenticated to unmark tasks.');
        }

        // Check permissions: Instructors cannot unmark admin completions
        if ($task->is_completed && !$forceOverride) {
            if ($user->isInstructor()) {
                $completedBy = $task->completedBy;
                if ($completedBy && ($completedBy->isSaasAdmin() || $completedBy->isManager())) {
                    throw new \Exception('This task was completed by an administrator and cannot be modified by instructors.');
                }
            }
        }

        $task->is_completed = false;
        $task->completed_at = null;
        $task->completed_by = null;
        $task->save();

        return $task->load('completedBy');
    }
}

