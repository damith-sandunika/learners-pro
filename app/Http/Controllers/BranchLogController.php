<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use App\Models\BranchLog;
use App\Models\BranchReopenRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BranchLogController extends Controller
{
    public function index(Request $request): Response
    {
        $tab = $request->input('tab', 'logs');
        $branches = Branch::orderBy('name')->get(['id', 'name']);

        $logsQuery = BranchLog::with(['branch:id,name', 'user:id,name,role'])->latest();
        if ($request->filled('branch_id')) {
            $logsQuery->where('branch_id', $request->branch_id);
        }
        if ($request->filled('date')) {
            $logsQuery->whereDate('created_at', $request->date);
        }
        $logs = $logsQuery->paginate(15, ['*'], 'logs_page')->withQueryString();

        $reopenQuery = BranchReopenRequest::with(['branch:id,name', 'requestedBy:id,name', 'reviewedBy:id,name'])->latest();
        if ($request->filled('request_status')) {
            $reopenQuery->where('status', $request->request_status);
        }
        if ($request->filled('branch_id')) {
            $reopenQuery->where('branch_id', $request->branch_id);
        }
        if ($request->filled('date')) {
            $reopenQuery->where('request_date', $request->date);
        }
        $reopenRequests = $reopenQuery->paginate(15, ['*'], 'requests_page')->withQueryString();

        return Inertia::render('Branches/Logs', [
            'tab' => in_array($tab, ['logs', 'reopen_requests'], true) ? $tab : 'logs',
            'branches' => $branches,
            'logs' => $logs,
            'reopenRequests' => $reopenRequests,
            'pendingReopenCount' => BranchReopenRequest::where('status', 'pending')->count(),
            'filters' => [
                'branch_id' => $request->input('branch_id', ''),
                'date' => $request->input('date', ''),
                'request_status' => $request->input('request_status', ''),
            ],
        ]);
    }
}
