<?php

namespace App\Actions\Notifications;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class GetNotificationsPageAction
{
    public function execute(User $user): LengthAwarePaginator
    {
        $targetRole = match ($user->role?->value) {
            'saas_admin' => 'Super Admin',
            'owner', 'manager' => 'Branch Manager',
            'instructor' => 'Instructor',
            'student' => 'Students',
            default => 'All',
        };

        $query = $user->isSaasAdmin()
            ? Notification::with('creator')->latest()
            : Notification::forRole($targetRole)->with('creator')->latest();

        $paginator = $query->paginate(15)->withQueryString();

        $paginator->through(function (Notification $n) use ($user) {
            return [
                'id' => $n->id,
                'title' => $n->title,
                'message' => $n->message,
                'target_roles' => $n->target_roles ?? [$n->target_role],
                'created_at' => $n->created_at,
                'creator' => $n->creator ? ['id' => $n->creator->id, 'name' => $n->creator->name] : null,
                'is_read' => $n->isReadBy($user->id),
            ];
        });

        return $paginator;
    }
}
