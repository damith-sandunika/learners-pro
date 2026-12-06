<?php

namespace App\Actions\Reports;

use App\Models\Branch;
use App\Models\Student;
use Carbon\Carbon;

class GenerateDsr01Action
{
    public function execute(array $filters, bool $preview = false): array
    {
        $user = auth()->user();
        $query = Student::query();

        if (!empty($filters['branch_id'])) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif ($user && !$user->isSaasAdmin() && !$user->isOwner()) {
            $query->where('branch_id', $user->branch_id);
        }

        if (!empty($filters['date_from']) && !empty($filters['date_to'])) {
            $query->where(function ($q) use ($filters) {
                $q->whereBetween('admission_date', [$filters['date_from'], $filters['date_to']])
                  ->orWhereBetween('trial_date', [$filters['date_from'], $filters['date_to']]);
            });
        }

        if (!empty($filters['index_number'])) {
            $query->where('index_number', 'like', '%' . $filters['index_number'] . '%');
        }

        if (!empty($filters['nic'])) {
            $query->where('nic', 'like', '%' . $filters['nic'] . '%');
        }

        $query->with([
            'licenseCategories',
            'examAttempts' => fn ($q) => $q->orderBy('exam_date', 'asc'),
        ])->orderBy('admission_date', 'desc');

        $tableData = [];
        if ($preview) {
            foreach ($query->limit(15)->get() as $student) {
                $tableData[] = $this->mapStudentRow($student);
            }
        } else {
            $query->chunk(200, function ($students) use (&$tableData) {
                foreach ($students as $student) {
                    $tableData[] = $this->mapStudentRow($student);
                }
            });
        }

        $branch = !empty($filters['branch_id'])
            ? Branch::find($filters['branch_id'])
            : (($user && !$user->isSaasAdmin()) ? $user->branch : null);

        return [
            'students' => collect($tableData),
            'branch' => $branch,
            'date_from' => $filters['date_from'] ?? null,
            'date_to' => $filters['date_to'] ?? null,
            'generated_at' => now(),
        ];
    }

    private function mapStudentRow(Student $student): array
    {
        $categories = $student->licenseCategories;
        $categoryLetters = $categories->pluck('letter')->filter()->sort()->values()->implode(', ')
            ?: ($student->license_category ?? '-');

        $allPass = $categories->isNotEmpty() && $categories->every(fn ($c) => ($c->pivot->status ?? '') === 'pass');
        $anyFail = $categories->contains(fn ($c) => ($c->pivot->status ?? '') === 'fail');
        $anyPending = $categories->contains(fn ($c) => in_array($c->pivot->status ?? '', ['pending', ''], true));

        if ($allPass) {
            $finalStatus = 'Pass';
        } elseif ($anyFail) {
            $finalStatus = 'Fail';
        } elseif ($anyPending) {
            $finalStatus = 'Incomplete';
        } elseif ($categories->isEmpty()) {
            $ts = strtolower($student->trial_status ?? '');
            $finalStatus = $ts === 'passed' ? 'Pass' : ($ts === 'failed' ? 'Fail' : 'Incomplete');
        } else {
            $finalStatus = 'Incomplete';
        }

        $firstExam = $student->examAttempts->first();
        $examDate = $firstExam
            ? Carbon::parse($firstExam->exam_date)->format('Y-m-d')
            : ($student->written_exam_date ? Carbon::parse($student->written_exam_date)->format('Y-m-d') : '-');

        $resultDates = $categories->map(fn ($c) => $c->pivot->result_date ?? null)->filter();
        $firstResultDate = $resultDates->isEmpty()
            ? null
            : $resultDates->sortBy(fn ($d) => Carbon::parse($d)->format('Y-m-d'))->first();
        $trialDate = $firstResultDate
            ? Carbon::parse($firstResultDate)->format('Y-m-d')
            : ($student->trial_date ? Carbon::parse($student->trial_date)->format('Y-m-d') : '-');

        return [
            'registration_date' => $student->admission_date ? Carbon::parse($student->admission_date)->format('Y-m-d') : '-',
            'date' => $student->admission_date ? Carbon::parse($student->admission_date)->format('Y-m-d') : '-',
            'index_number' => $student->index_number ?? '-',
            'full_name' => $student->full_name ?? '-',
            'name' => $student->full_name ?? '-',
            'address' => $student->address ?? '-',
            'nic' => $student->nic ?? '-',
            'id_number' => $student->nic ?? '-',
            'birthday' => $student->date_of_birth ? Carbon::parse($student->date_of_birth)->format('Y-m-d') : '-',
            'vehicle_category' => $categoryLetters,
            'vehicle_categories' => $categoryLetters,
            'medical_report_number' => $student->medical_report_number ?? '-',
            'bc_number' => $student->bc_number ?? '-',
            'exam_date' => $examDate,
            'training_period' => (int) ($student->training_time_period ?? 0),
            'trial_date' => $trialDate,
            'trial_result' => $finalStatus,
            'final_status' => $finalStatus,
            'license_number' => $student->license_number ?? '-',
            'license_date' => $student->license_issued_date ? Carbon::parse($student->license_issued_date)->format('Y-m-d') : '-',
            'officer_signature' => '',
        ];
    }
}
