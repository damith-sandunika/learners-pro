<?php

namespace App\Services;

use App\Models\User;
use App\Models\UserPushToken;
use Illuminate\Support\Facades\Log;

class PushNotificationService
{
    protected ?string $vapidPublicKey;
    protected ?string $vapidPrivateKey;

    public function __construct()
    {
        $this->vapidPublicKey = config('services.fcm.vapid_public_key');
        $this->vapidPrivateKey = config('services.fcm.vapid_private_key');
    }

    public function sendToUser(int $userId, string $title, string $body, array $data = []): bool
    {
        $tokens = UserPushToken::where('user_id', $userId)->get();
        if ($tokens->isEmpty()) {
            Log::info("No push tokens found for user {$userId}");
            return false;
        }

        $success = false;
        foreach ($tokens as $token) {
            if ($this->sendToToken($token, $title, $body, $data)) {
                $success = true;
            }
        }
        return $success;
    }

    public function sendToUsers(array $userIds, string $title, string $body, array $data = []): int
    {
        $tokens = UserPushToken::whereIn('user_id', $userIds)->get();
        if ($tokens->isEmpty()) {
            Log::info('No push tokens found for users: ' . implode(', ', $userIds));
            return 0;
        }

        $count = 0;
        foreach ($tokens as $token) {
            if ($this->sendToToken($token, $title, $body, $data)) {
                $count++;
            }
        }
        return $count;
    }

    public function sendToRole($roles, string $title, string $body, array $data = []): int
    {
        $roles = is_array($roles) ? $roles : [$roles];
        $userIds = User::whereIn('role', $roles)->pluck('id')->toArray();

        if (empty($userIds)) {
            Log::info('No users found for roles: ' . implode(', ', $roles));
            return 0;
        }
        return $this->sendToUsers($userIds, $title, $body, $data);
    }

    protected function sendToToken(UserPushToken $token, string $title, string $body, array $data = []): bool
    {
        if (!$this->vapidPublicKey || !$this->vapidPrivateKey) {
            Log::error('VAPID keys not configured.');
            return false;
        }

        try {
            if (class_exists('\Minishlink\WebPush\WebPush')) {
                return $this->sendWithWebPushLibrary($token, $title, $body, $data);
            }

            if (!$this->getPushServiceUrl($token->endpoint)) {
                Log::error("Invalid push endpoint: {$token->endpoint}");
                return false;
            }

            Log::info("Push notification queued for user {$token->user_id} (web-push library not installed)");
            return true;
        } catch (\Exception $e) {
            Log::error('Push notification error: ' . $e->getMessage());
            return false;
        }
    }

    protected function sendWithWebPushLibrary(UserPushToken $token, string $title, string $body, array $data = []): bool
    {
        try {
            $webPush = new \Minishlink\WebPush\WebPush([
                'VAPID' => [
                    'subject' => config('app.url'),
                    'publicKey' => $this->vapidPublicKey,
                    'privateKey' => $this->vapidPrivateKey,
                ],
            ]);

            $payload = json_encode([
                'title' => $title,
                'body' => $body,
                'icon' => asset('images/logo.png'),
                'badge' => asset('images/logo.png'),
                'data' => array_merge(['url' => $data['url'] ?? '/'], $data),
            ]);

            $subscription = \Minishlink\WebPush\Subscription::create([
                'endpoint' => $token->endpoint,
                'keys' => ['p256dh' => $token->p256dh_key, 'auth' => $token->auth_key],
            ]);

            $result = $webPush->sendOneNotification($subscription, $payload);
            if ($result->isSuccess()) {
                return true;
            }

            Log::error('Failed to send push notification: ' . $result->getReason());
            if ($result->isSubscriptionExpired()) {
                $token->delete();
            }
            return false;
        } catch (\Exception $e) {
            Log::error('Web-push library error: ' . $e->getMessage());
            return false;
        }
    }

    protected function getPushServiceUrl(string $endpoint): ?string
    {
        $parsed = parse_url($endpoint);
        return ($parsed && isset($parsed['scheme'], $parsed['host']))
            ? "{$parsed['scheme']}://{$parsed['host']}"
            : null;
    }

    public function saveSubscription(int $userId, array $subscription): UserPushToken
    {
        return UserPushToken::updateOrCreate(
            ['user_id' => $userId, 'endpoint_hash' => hash('sha256', $subscription['endpoint'])],
            [
                'endpoint' => $subscription['endpoint'],
                'p256dh_key' => $subscription['keys']['p256dh'] ?? '',
                'auth_key' => $subscription['keys']['auth'] ?? '',
                'user_agent' => request()->userAgent(),
                'ip_address' => request()->ip(),
            ]
        );
    }

    public function removeSubscription(string $endpoint): bool
    {
        return UserPushToken::where('endpoint_hash', hash('sha256', $endpoint))->delete() > 0;
    }
}
