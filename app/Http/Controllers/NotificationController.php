<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * Store a newly created notification.
     *
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can create notifications.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:1000'],
            'target_roles' => ['required', 'array', 'min:1'],
            'target_roles.*' => ['string', 'in:All,Staff,Students,Super Admin,Branch Manager,Instructor,Receptionist'],
        ]);

        // If "All" is selected, use single target_role for backward compatibility
        $targetRole = in_array('All', $validated['target_roles']) ? 'All' : $validated['target_roles'][0];

        Notification::create([
            'title' => $validated['title'],
            'message' => $validated['message'],
            'created_by' => $user->id,
            'target_role' => $targetRole,
            'target_roles' => $validated['target_roles'],
        ]);

        return redirect()->back()->with('success', 'Notification created successfully.');
    }

    /**
     * Delete a notification.
     *
     * @param int $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroy(int $id)
    {
        $user = auth()->user();
        
        // Only Super Admin can delete notifications
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can delete notifications.');
        }

        $notification = Notification::findOrFail($id);
        $notification->delete();

        return redirect()->back()->with('success', 'Notification deleted successfully.');
    }

    /**
     * Get latest notifications for dashboard.
     *
     * @param Request $request
     * @return \Illuminate\Support\Collection
     */
    public function getLatest(Request $request)
    {
        $user = auth()->user();
        
        if (!$user) {
            return collect();
        }

        // Map user role to notification target role
        $targetRole = match($user->role->value) {
            'super_admin' => 'Super Admin',
            'branch_manager' => 'Branch Manager',
            'instructor' => 'Instructor',
            'student' => 'Students',
            default => 'All',
        };

        $notifications = Notification::forRole($targetRole)
            ->with('creator')
            ->get()
            ->map(function ($notification) use ($user) {
                $isRead = $notification->isReadBy($user->id);
                return [
                    'id' => $notification->id,
                    'title' => $notification->title,
                    'message' => $notification->message,
                    'created_at' => $notification->created_at,
                    'creator' => $notification->creator,
                    'is_read' => $isRead,
                ];
            })
            ->sortBy([
                ['is_read', 'asc'], // Unread first (false before true)
                ['created_at', 'desc'], // Then newest first
            ])
            ->values()
            ->take(5);

        return $notifications;
    }

    /**
     * Mark a notification as read for the current user.
     *
     * @param Request $request
     * @param int $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function markAsRead(Request $request, int $id)
    {
        $user = auth()->user();
        
        if (!$user) {
            abort(401, 'Unauthorized');
        }

        $notification = Notification::findOrFail($id);
        $notification->markAsRead($user->id);

        // Return redirect response for Inertia compatibility
        // The frontend will reload only the notifications data
        return redirect()->back();
    }
}
