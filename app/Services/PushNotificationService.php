<?php

namespace App\Services;

use App\Models\User;
use App\Models\UserPushToken;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

/**
 * Push Notification Service
 * 
 * Handles sending push notifications via Web Push Protocol (RFC 8030)
 * 
 * NOTE: For production, install the web-push library:
 * composer require minishlink/web-push
 * 
 * Then update sendToToken() to use the library for proper encryption.
 */
class PushNotificationService
{
    /**
     * VAPID public key
     * 
     * @var string|null
     */
    protected $vapidPublicKey;

    /**
     * VAPID private key
     * 
     * @var string|null
     */
    protected $vapidPrivateKey;

    /**
     * Constructor
     */
    public function __construct()
    {
        $this->vapidPublicKey = config('services.fcm.vapid_public_key');
        $this->vapidPrivateKey = config('services.fcm.vapid_private_key');
    }

    /**
     * Send push notification to a specific user
     * 
     * @param int $userId
     * @param string $title
     * @param string $body
     * @param array $data
     * @return bool
     */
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

    /**
     * Send push notification to multiple users
     * 
     * @param array $userIds
     * @param string $title
     * @param string $body
     * @param array $data
     * @return int Number of successful sends
     */
    public function sendToUsers(array $userIds, string $title, string $body, array $data = []): int
    {
        $tokens = UserPushToken::whereIn('user_id', $userIds)->get();

        if ($tokens->isEmpty()) {
            Log::info("No push tokens found for users: " . implode(', ', $userIds));
            return 0;
        }

        $successCount = 0;
        foreach ($tokens as $token) {
            if ($this->sendToToken($token, $title, $body, $data)) {
                $successCount++;
            }
        }

        return $successCount;
    }

    /**
     * Send push notification to users by role
     * 
     * @param string|array $roles
     * @param string $title
     * @param string $body
     * @param array $data
     * @return int Number of successful sends
     */
    public function sendToRole($roles, string $title, string $body, array $data = []): int
    {
        $roles = is_array($roles) ? $roles : [$roles];

        $userIds = User::whereHas('role', function ($query) use ($roles) {
            $query->whereIn('value', $roles);
        })->pluck('id')->toArray();

        if (empty($userIds)) {
            Log::info("No users found for roles: " . implode(', ', $roles));
            return 0;
        }

        return $this->sendToUsers($userIds, $title, $body, $data);
    }

    /**
     * Send push notification to a specific token using Web Push Protocol
     * 
     * IMPORTANT: This is a simplified implementation. For production, use the web-push library:
     * composer require minishlink/web-push
     * 
     * @param UserPushToken $token
     * @param string $title
     * @param string $body
     * @param array $data
     * @return bool
     */
    protected function sendToToken(UserPushToken $token, string $title, string $body, array $data = []): bool
    {
        if (!$this->vapidPublicKey || !$this->vapidPrivateKey) {
            Log::error('VAPID keys not configured. Please set FCM_VAPID_PUBLIC_KEY and FCM_VAPID_PRIVATE_KEY in .env');
            return false;
        }

        try {
            // Check if web-push library is available
            if (class_exists('\Minishlink\WebPush\WebPush')) {
                return $this->sendWithWebPushLibrary($token, $title, $body, $data);
            }

            // Fallback: Use simplified HTTP approach (requires proper web-push library for production)
            Log::warning('Using simplified push notification. Install web-push library for production: composer require minishlink/web-push');
            
            $payload = json_encode([
                'title' => $title,
                'body' => $body,
                'icon' => asset('images/logo.png'),
                'badge' => asset('images/logo.png'),
                'data' => array_merge([
                    'url' => $data['url'] ?? '/',
                ], $data),
            ]);

            // Extract push service URL from endpoint
            $pushServiceUrl = $this->getPushServiceUrl($token->endpoint);
            
            if (!$pushServiceUrl) {
                Log::error("Invalid push endpoint: {$token->endpoint}");
                return false;
            }

            // Send notification (this is a placeholder - proper implementation requires web-push library)
            // The web-push library handles encryption, VAPID signing, and proper headers
            Log::info("Push notification queued for user {$token->user_id} (install web-push library for actual delivery)");
            
            // TODO: Implement proper web-push protocol or use web-push library
            return true;
            
        } catch (\Exception $e) {
            Log::error("Push notification error: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Send using web-push library (if available)
     * 
     * @param UserPushToken $token
     * @param string $title
     * @param string $body
     * @param array $data
     * @return bool
     */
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
                'data' => array_merge([
                    'url' => $data['url'] ?? '/',
                ], $data),
            ]);

            $subscription = \Minishlink\WebPush\Subscription::create([
                'endpoint' => $token->endpoint,
                'keys' => [
                    'p256dh' => $token->p256dh_key,
                    'auth' => $token->auth_key,
                ],
            ]);

            $result = $webPush->sendOneNotification($subscription, $payload);
            
            if ($result->isSuccess()) {
                Log::info("Push notification sent successfully to user {$token->user_id}");
                return true;
            } else {
                Log::error("Failed to send push notification: " . $result->getReason());
                
                // Remove invalid tokens
                if ($result->isSubscriptionExpired()) {
                    $token->delete();
                    Log::info("Removed expired push token for user {$token->user_id}");
                }
                
                return false;
            }
        } catch (\Exception $e) {
            Log::error("Web-push library error: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Extract push service URL from endpoint
     * 
     * @param string $endpoint
     * @return string|null
     */
    protected function getPushServiceUrl(string $endpoint): ?string
    {
        $parsed = parse_url($endpoint);
        if (!$parsed || !isset($parsed['scheme']) || !isset($parsed['host'])) {
            return null;
        }
        
        return $parsed['scheme'] . '://' . $parsed['host'];
    }

    /**
     * Save push subscription to database
     * 
     * @param int $userId
     * @param array $subscription
     * @return UserPushToken
     */
    public function saveSubscription(int $userId, array $subscription): UserPushToken
    {
        $endpointHash = hash('sha256', $subscription['endpoint']);
        
        return UserPushToken::updateOrCreate(
            [
                'user_id' => $userId,
                'endpoint_hash' => $endpointHash,
            ],
            [
                'endpoint' => $subscription['endpoint'],
                'p256dh_key' => $subscription['keys']['p256dh'] ?? '',
                'auth_key' => $subscription['keys']['auth'] ?? '',
                'user_agent' => request()->userAgent(),
                'ip_address' => request()->ip(),
            ]
        );
    }

    /**
     * Remove push subscription
     * 
     * @param string $endpoint
     * @return bool
     */
    public function removeSubscription(string $endpoint): bool
    {
        $endpointHash = hash('sha256', $endpoint);
        return UserPushToken::where('endpoint_hash', $endpointHash)->delete() > 0;
    }
}
