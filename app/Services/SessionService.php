<?php

namespace App\Services;

use App\Models\PracticalSession;
use App\Models\Student;
use App\Models\User;
use App\Models\Vehicle;
use App\SessionStatus;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class SessionService extends BaseService
{
    public function getAllSessions(array $filters = [], int $perPage = 15)
    {
        $query = PracticalSession::query()
            ->when(isset($filters['student_id']), fn ($q) => $q->where('student_id', $filters['student_id']))
            ->when(isset($filters['vehicle_id']), fn ($q) => $q->where('vehicle_id', $filters['vehicle_id']))
            ->when(isset($filters['instructor_id']), fn ($q) => $q->where('instructor_id', $filters['instructor_id']))
            ->when(isset($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(isset($filters['date_from']), fn ($q) => $q->where('session_date', '>=', $filters['date_from']))
            ->when(isset($filters['date_to']), fn ($q) => $q->where('session_date', '<=', $filters['date_to']))
            ->with(['student', 'vehicle', 'instructor', 'branch'])
            ->orderBy('session_date', 'asc')
            ->orderBy('start_time', 'asc');

        return $perPage > 0 ? $query->paginate($perPage) : $query->get();
    }

    public function getSessionById(int $id): PracticalSession
    {
        return PracticalSession::with(['student', 'vehicle', 'instructor', 'branch'])->findOrFail($id);
    }

    public function bookSession(array $data, bool $skipConflictCheck = false): PracticalSession
    {
        $user = $this->getUser();

        return DB::transaction(function () use ($data, $user, $skipConflictCheck) {
            $student = Student::findOrFail($data['student_id']);
            $vehicle = null;

            if (($data['session_type'] ?? 'Practical') === 'Practical') {
                if (empty($data['vehicle_id'])) {
                    throw new \Exception('Vehicle is required for Practical sessions.');
                }
                $vehicle = Vehicle::findOrFail($data['vehicle_id']);
            } else {
                $data['vehicle_id'] = null;
            }

            if (empty($data['branch_id'])) {
                $data['branch_id'] = $user->isSaasAdmin() ? $student->branch_id : $user->getBranchId();
            }

            $branchId = $data['branch_id'];
            if ($vehicle && $vehicle->branch_id != $branchId) {
                throw new \Exception('Vehicle does not belong to the same branch as the student.');
            }
            if ($student->branch_id != $branchId) {
                throw new \Exception('Student does not belong to the specified branch.');
            }
            if (!empty($data['instructor_id'])) {
                $instructor = User::findOrFail($data['instructor_id']);
                if ($instructor->branch_id != $branchId && $instructor->branch_id !== null) {
                    throw new \Exception('Instructor does not belong to the specified branch.');
                }
            }

            $data['status'] ??= SessionStatus::SCHEDULED->value;
            $data['session_type'] ??= 'Practical';

            if (empty($data['session_date']) || empty($data['start_time']) || empty($data['end_time'])) {
                throw new \Exception('Session date, start time, and end time are required.');
            }

            if (!$skipConflictCheck) {
                $this->ensureNoScheduleConflict(
                    $branchId,
                    $data['session_date'],
                    $data['start_time'],
                    $data['end_time'],
                    $data['session_type'] === 'Practical' ? ($data['vehicle_id'] ?? null) : null,
                    $data['instructor_id'] ?? null
                );
            }

            return PracticalSession::create($data)->fresh(['student', 'vehicle', 'instructor', 'branch']);
        });
    }

    public function createSession(array $data): PracticalSession
    {
        return PracticalSession::create($data)->fresh(['student', 'vehicle', 'instructor', 'branch']);
    }

    public function updateSession(int $id, array $data, array $ignoreIds = []): PracticalSession
    {
        $session = $this->getSessionById($id);
        $needsCheck = isset($data['session_date']) || isset($data['start_time']) || isset($data['end_time'])
            || isset($data['vehicle_id']) || isset($data['instructor_id']);

        if ($needsCheck) {
            if (!in_array($id, $ignoreIds, true)) {
                $ignoreIds[] = $id;
            }
            $this->ensureNoScheduleConflict(
                $session->branch_id,
                $data['session_date'] ?? $session->session_date,
                $data['start_time'] ?? $session->start_time,
                $data['end_time'] ?? $session->end_time,
                $data['vehicle_id'] ?? $session->vehicle_id,
                $data['instructor_id'] ?? $session->instructor_id,
                $ignoreIds
            );
        }

        if (isset($data['is_present'])) {
            $data['attendance_marked_at'] = now();
            $data['marked_by'] = $this->getUser()->id;
        }

        $session->update($data);
        return $session->fresh(['student', 'vehicle', 'instructor', 'branch']);
    }

    public function deleteSession(int $id): bool
    {
        return $this->getSessionById($id)->delete();
    }

    public function getSessionsByDateRange(string $startDate, string $endDate): Collection
    {
        return PracticalSession::whereBetween('session_date', [$startDate, $endDate])
            ->with(['student', 'vehicle', 'instructor'])
            ->orderBy('session_date')
            ->orderBy('start_time')
            ->get();
    }

    private function ensureNoScheduleConflict(
        int $branchId,
        string $date,
        string $start,
        string $end,
        ?int $vehicleId,
        ?int $instructorId,
        array $ignoreIds = []
    ): void {
        $base = fn () => PracticalSession::where('branch_id', $branchId)
            ->where('session_date', $date)
            ->where('status', '!=', SessionStatus::CANCELED->value)
            ->when(!empty($ignoreIds), fn ($q) => $q->whereNotIn('id', $ignoreIds))
            ->whereRaw('? < end_time AND ? > start_time', [$start, $end]);

        if ($vehicleId && $base()->where('vehicle_id', $vehicleId)->exists()) {
            throw new \Exception('This vehicle is already booked for another session at the selected time.');
        }
        if ($instructorId && $base()->where('instructor_id', $instructorId)->exists()) {
            throw new \Exception('This instructor is already assigned to another session at the selected time.');
        }
    }
}
