<?php

namespace App\Services;

use App\Models\PracticalSession;
use App\Models\Student;
use App\Models\Vehicle;
use App\SessionStatus;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

/**
 * Session Service
 * 
 * Handles all business logic related to practical sessions.
 * Implements branch-level data isolation via Global Scope.
 * Uses database transactions for session booking to ensure data integrity.
 * 
 * @package App\Services
 */
class SessionService extends BaseService
{
    /**
     * Get all sessions for the current user's branch.
     * 
     * The Global Scope automatically filters by branch_id.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator|Collection
     */
    public function getAllSessions(array $filters = [], int $perPage = 15)
    {
        $query = PracticalSession::query();

        // Apply filters
        if (isset($filters['student_id'])) {
            $query->where('student_id', $filters['student_id']);
        }

        if (isset($filters['vehicle_id'])) {
            $query->where('vehicle_id', $filters['vehicle_id']);
        }

        if (isset($filters['instructor_id'])) {
            $query->where('instructor_id', $filters['instructor_id']);
        }

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['date_from'])) {
            $query->where('session_date', '>=', $filters['date_from']);
        }

        if (isset($filters['date_to'])) {
            $query->where('session_date', '<=', $filters['date_to']);
        }

        $query->with(['student', 'vehicle', 'instructor', 'branch'])
            ->orderBy('session_date', 'asc')
            ->orderBy('start_time', 'asc');

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get a session by ID.
     * 
     * The Global Scope automatically ensures the session belongs to the
     * user's branch. If not, findOrFail will throw ModelNotFoundException.
     * 
     * @param int $id
     * @return PracticalSession
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getSessionById(int $id): PracticalSession
    {
        // Global Scope automatically filters by branch_id
        return PracticalSession::with(['student', 'vehicle', 'instructor', 'branch'])
            ->findOrFail($id);
    }

    /**
     * Book a new practical session.
     * 
     * Uses database transaction to ensure data integrity.
     * Validates that student, vehicle, and instructor belong to the same branch.
     * Prevents double booking of instructors and vehicles at overlapping times.
     * 
     * @param array $data
     * @return PracticalSession
     * @throws \Exception
     */
    public function bookSession(array $data, bool $skipConflictCheck = false): PracticalSession
    {
        $user = $this->getUser();

        // Use database transaction to ensure data integrity
        return DB::transaction(function () use ($data, $user) {
            // Verify student exists and belongs to branch (Global Scope handles this)
            $student = Student::findOrFail($data['student_id']);

            // Verify vehicle exists and belongs to branch (only for Practical sessions)
            $vehicle = null;
            if (isset($data['session_type']) && $data['session_type'] === 'Practical') {
                if (!isset($data['vehicle_id']) || $data['vehicle_id'] === null || $data['vehicle_id'] === '') {
                    throw new \Exception('Vehicle is required for Practical sessions.');
                }
                $vehicle = Vehicle::findOrFail($data['vehicle_id']);
            } else {
                // Theory sessions don't require a vehicle - explicitly set to null
                $data['vehicle_id'] = null;
            }

            // SECURITY: Set branch_id server-side - never trust frontend
            // Use student's branch_id as the source of truth, or user's branch_id for non-super-admins
            if (!isset($data['branch_id']) || $data['branch_id'] === null || $data['branch_id'] === '') {
                if ($user->isSaasAdmin()) {
                    // Super admins: use student's branch_id
                    $data['branch_id'] = $student->branch_id;
                } else {
                    // Regular users: use their own branch_id (should match student's)
                    $data['branch_id'] = $user->getBranchId();
                }
            }

            // Verify branch_id matches for all entities
            $branchId = $data['branch_id'];
            
            // Ensure branch_id is explicitly set in data array for database insertion
            $data['branch_id'] = $branchId;
            
            // Verify vehicle belongs to branch (only for Practical sessions)
            if ($vehicle && $vehicle->branch_id != $branchId) {
                throw new \Exception('Vehicle does not belong to the same branch as the student.');
            }
            
            if ($student->branch_id != $branchId) {
                throw new \Exception('Student does not belong to the specified branch.');
            }

            // If instructor is provided, verify they belong to the branch
            if (isset($data['instructor_id']) && !empty($data['instructor_id'])) {
                $instructor = \App\Models\User::findOrFail($data['instructor_id']);
                if ($instructor->branch_id != $branchId && $instructor->branch_id !== null) {
                    throw new \Exception('Instructor does not belong to the specified branch.');
                }
            }

            // Set default status and session_type if not provided
            if (!isset($data['status'])) {
                $data['status'] = SessionStatus::SCHEDULED->value;
            }
            if (!isset($data['session_type'])) {
                $data['session_type'] = 'Practical'; // Default to Practical for backward compatibility
            }

            // Validate required fields
            if (!isset($data['session_date']) || !isset($data['start_time']) || !isset($data['end_time'])) {
                throw new \Exception('Session date, start time, and end time are required.');
            }

            if (!$skipConflictCheck) {
                // Prevent double booking: Check for overlapping sessions with the same vehicle (only for Practical sessions)
                if (isset($data['session_type']) && $data['session_type'] === 'Practical' && isset($data['vehicle_id']) && $data['vehicle_id']) {
                    $vehicleConflict = PracticalSession::where('branch_id', $branchId)
                        ->where('vehicle_id', $data['vehicle_id'])
                        ->where('session_date', $data['session_date'])
                        ->where('status', '!=', SessionStatus::CANCELED->value) // Exclude canceled sessions
                        ->where(function ($query) use ($data) {
                            // Check for time overlap: new session overlaps with existing session
                            // Overlap occurs when: (new_start < existing_end) AND (new_end > existing_start)
                            $query->whereRaw('? < end_time AND ? > start_time', [
                                $data['start_time'],
                                $data['end_time']
                            ]);
                        })
                        ->exists();

                    if ($vehicleConflict) {
                        throw new \Exception('This vehicle is already booked for another session at the selected time.');
                    }
                }

                // Prevent double booking: Check for overlapping sessions with the same instructor
                if (isset($data['instructor_id']) && !empty($data['instructor_id'])) {
                    $instructorConflict = PracticalSession::where('branch_id', $branchId)
                        ->where('instructor_id', $data['instructor_id'])
                        ->where('session_date', $data['session_date'])
                        ->where('status', '!=', SessionStatus::CANCELED->value) // Exclude canceled sessions
                        ->where(function ($query) use ($data) {
                            // Check for time overlap
                            $query->whereRaw('? < end_time AND ? > start_time', [
                                $data['start_time'],
                                $data['end_time']
                            ]);
                        })
                        ->exists();

                    if ($instructorConflict) {
                        throw new \Exception('This instructor is already assigned to another session at the selected time.');
                    }
                }
            }

            // Create the session
            $session = PracticalSession::create($data);
            return $session->fresh(['student', 'vehicle', 'instructor', 'branch']);
        });
    }

    /**
     * Update an existing session.
     * 
     * Global Scope ensures user can only update sessions from their branch.
     * Prevents double booking if time/vehicle/instructor is changed.
     * 
     * @param int $id
     * @param array $data
     * @return PracticalSession
     * @throws \Exception
     */
    public function updateSession(int $id, array $data, array $ignoreIds = []): PracticalSession
    {
        // Global Scope ensures this session belongs to user's branch
        $session = $this->getSessionById($id);

        // If updating time, vehicle, or instructor, check for double booking
        $needsDoubleBookingCheck = isset($data['session_date']) || 
                                   isset($data['start_time']) || 
                                   isset($data['end_time']) || 
                                   isset($data['vehicle_id']) || 
                                   isset($data['instructor_id']);

        if ($needsDoubleBookingCheck) {
            $sessionDate = $data['session_date'] ?? $session->session_date;
            $startTime = $data['start_time'] ?? $session->start_time;
            $endTime = $data['end_time'] ?? $session->end_time;
            $vehicleId = $data['vehicle_id'] ?? $session->vehicle_id;
            $instructorId = $data['instructor_id'] ?? $session->instructor_id;
            $branchId = $session->branch_id;
            
            // By default ignore the current session
            if (!in_array($id, $ignoreIds)) {
                $ignoreIds[] = $id;
            }

            // Check for vehicle conflict (exclude current session/group)
            if ($vehicleId) {
                $vehicleConflict = PracticalSession::where('branch_id', $branchId)
                    ->where('vehicle_id', $vehicleId)
                    ->where('session_date', $sessionDate)
                    ->whereNotIn('id', $ignoreIds)
                    ->where('status', '!=', SessionStatus::CANCELED->value)
                    ->where(function ($query) use ($startTime, $endTime) {
                        $query->whereRaw('? < end_time AND ? > start_time', [
                            $startTime,
                            $endTime
                        ]);
                    })
                    ->exists();

                if ($vehicleConflict) {
                    throw new \Exception('This vehicle is already booked for another session at the selected time.');
                }
            }

            // Check for instructor conflict (exclude current session/group)
            if ($instructorId) {
                $instructorConflict = PracticalSession::where('branch_id', $branchId)
                    ->where('instructor_id', $instructorId)
                    ->where('session_date', $sessionDate)
                    ->whereNotIn('id', $ignoreIds)
                    ->where('status', '!=', SessionStatus::CANCELED->value)
                    ->where(function ($query) use ($startTime, $endTime) {
                        $query->whereRaw('? < end_time AND ? > start_time', [
                            $startTime,
                            $endTime
                        ]);
                    })
                    ->exists();

                if ($instructorConflict) {
                    throw new \Exception('This instructor is already assigned to another session at the selected time.');
                }
            }
        }

        // Handle attendance marking
        if (isset($data['is_present'])) {
            $data['attendance_marked_at'] = now();
            $data['marked_by'] = $this->getUser()->id;
        }

        $session->update($data);

        return $session->fresh(['student', 'vehicle', 'instructor', 'branch']);
    }

    /**
     * Delete a session (soft delete).
     * 
     * Global Scope ensures user can only delete sessions from their branch.
     * 
     * @param int $id
     * @return bool
     */
    public function deleteSession(int $id): bool
    {
        // Global Scope ensures this session belongs to user's branch
        $session = $this->getSessionById($id);
        return $session->delete();
    }

    /**
     * Get sessions for a specific date range.
     * 
     * Useful for calendar views.
     * 
     * @param string $startDate
     * @param string $endDate
     * @return Collection
     */
    public function getSessionsByDateRange(string $startDate, string $endDate): Collection
    {
        return PracticalSession::whereBetween('session_date', [$startDate, $endDate])
            ->with(['student', 'vehicle', 'instructor'])
            ->orderBy('session_date', 'asc')
            ->orderBy('start_time', 'asc')
            ->get();
    }
}

