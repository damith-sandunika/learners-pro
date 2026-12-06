<?php

namespace App\Actions\Reports;

use App\Models\Branch;
use App\Models\PracticalSession;

class GenerateDsr03Action
{
    public function execute(array $filters, bool $preview = false): array
    {
        $user = auth()->user();

        $query = PracticalSession::where('is_present', true)
            ->whereBetween('session_date', [$filters['date_from'], $filters['date_to']])
            ->with(['student:id,index_number,full_name'])
            ->orderBy('session_date', 'asc')
            ->orderBy('start_time', 'asc');

        if (!empty($filters['branch_id'])) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif ($user && !$user->isSaasAdmin() && !$user->isOwner()) {
            $query->where('branch_id', $user->branch_id);
        }

        $totalCount = (clone $query)->count();
        $tableData = [];

        if ($preview) {
            foreach ($query->limit(15)->get() as $session) {
                if ($session->student) {
                    $tableData[] = [
                        'date' => $session->session_date ? $session->session_date->format('Y-m-d') : '-',
                        'index_number' => $session->student->index_number ?? '-',
                        'student_name' => $session->student->full_name ?? '-',
                    ];
                }
            }
        } else {
            $query->chunk(200, function ($sessions) use (&$tableData) {
                foreach ($sessions as $session) {
                    if ($session->student) {
                        $tableData[] = [
                            'date' => $session->session_date ? $session->session_date->format('Y-m-d') : '-',
                            'index_number' => $session->student->index_number ?? '-',
                            'student_name' => $session->student->full_name ?? '-',
                        ];
                    }
                }
            });
        }

        $branch = !empty($filters['branch_id'])
            ? Branch::find($filters['branch_id'])
            : (($user && !$user->isSaasAdmin()) ? Branch::find($user->branch_id) : null);

        return [
            'sessions' => collect($tableData),
            'total_count' => $totalCount,
            'date_from' => $filters['date_from'],
            'date_to' => $filters['date_to'],
            'branch' => $branch,
            'generated_at' => now(),
        ];
    }
}
