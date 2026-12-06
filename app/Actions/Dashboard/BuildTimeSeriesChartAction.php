<?php

namespace App\Actions\Dashboard;

use App\Models\Payment;
use App\Models\Student;
use Carbon\Carbon;

class BuildTimeSeriesChartAction
{
    public function revenue(string $timeRange = 'last_week', ?int $branchId = null, bool $withoutScopes = false): array
    {
        return $this->buildSeries($timeRange, 'revenue', function (Carbon $start, Carbon $end, bool $hourly) use ($branchId, $withoutScopes) {
            $query = $withoutScopes ? Payment::withoutGlobalScopes() : Payment::query();
            if ($branchId !== null) {
                $query->where('branch_id', $branchId);
            }
            if ($hourly) {
                return (float) ($query->whereDate('payment_date', $start->toDateString())
                    ->whereBetween('created_at', [$start->toDateTimeString(), $end->toDateTimeString()])
                    ->sum('amount') ?? 0);
            }

            return (float) ($query->whereBetween('payment_date', [$start->toDateString(), $end->toDateString()])
                ->sum('amount') ?? 0);
        });
    }

    public function enrollments(string $timeRange = 'last_6_months', ?int $branchId = null, bool $withoutScopes = false): array
    {
        return $this->buildSeries($timeRange, 'enrollments', function (Carbon $start, Carbon $end) use ($branchId, $withoutScopes) {
            $query = $withoutScopes ? Student::withoutGlobalScopes() : Student::query();
            if ($branchId !== null) {
                $query->where('branch_id', $branchId);
            }

            return (int) $query->whereBetween('created_at', [$start->toDateTimeString(), $end->toDateTimeString()])->count();
        });
    }

    private function buildSeries(string $timeRange, string $metricKey, callable $resolver): array
    {
        $now = Carbon::now();
        $data = [];

        if (in_array($timeRange, ['today', 'yesterday'], true)) {
            $dayStart = $timeRange === 'yesterday' ? $now->copy()->subDay()->startOfDay() : $now->copy()->startOfDay();
            for ($hour = 0; $hour < 24; $hour++) {
                $start = $dayStart->copy()->addHours($hour);
                $end = $start->copy()->addHour()->subSecond();
                $data[] = [
                    'label' => $start->format('g A'),
                    'date' => $start->format('Y-m-d H:i:s'),
                    'hour' => $hour,
                    $metricKey => $resolver($start, $end, true),
                ];
            }
            return $data;
        }

        if (in_array($timeRange, ['last_week', 'last_month'], true)) {
            $days = $timeRange === 'last_month' ? 29 : 6;
            for ($i = $days; $i >= 0; $i--) {
                $date = $now->copy()->subDays($i);
                $data[] = [
                    'label' => $date->format('M d'),
                    'date' => $date->format('Y-m-d'),
                    'day' => $date->format('D'),
                    $metricKey => $resolver($date->copy()->startOfDay(), $date->copy()->endOfDay(), false),
                ];
            }
            return $data;
        }

        $months = $timeRange === 'last_year' ? 11 : 5;
        for ($i = $months; $i >= 0; $i--) {
            $month = $now->copy()->subMonths($i);
            $data[] = [
                'label' => $month->format('M Y'),
                'monthShort' => $month->format('M'),
                'date' => $month->format('Y-m'),
                'year' => $month->format('Y'),
                $metricKey => $resolver($month->copy()->startOfMonth(), $month->copy()->endOfMonth(), false),
            ];
        }

        return $data;
    }
}
