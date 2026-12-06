<?php

namespace App\Services;

use App\Actions\Notifications\FcmAccessTokenAction;
use App\Models\FcmToken;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FcmNotificationService
{
    protected ?string $fcmServerKey;
    protected ?string $projectId;
    protected ?string $credentialsJson;

    public function __construct(private ?FcmAccessTokenAction $tokenAction = null)
    {
        $this->fcmServerKey = config('services.fcm.server_key');
        $this->projectId = config('services.firebase.project_id');
        $this->credentialsJson = config('services.firebase.credentials_json');
        $this->tokenAction ??= app(FcmAccessTokenAction::class);
    }

    public function sendToUser(int $userId, string $title, string $body, array $data = []): bool
    {
        $tokens = FcmToken::where('user_id', $userId)->get();
        if ($tokens->isEmpty()) {
            Log::info("No FCM tokens found for user {$userId}");
            return false;
        }

        $success = false;
        foreach ($tokens as $token) {
            if ($this->sendToToken($token->device_token, $title, $body, $data)) {
                $success = true;
            }
        }
        return $success;
    }

    public function sendToUsers(array $userIds, string $title, string $body, array $data = []): int
    {
        $tokens = FcmToken::whereIn('user_id', $userIds)->get();
        if ($tokens->isEmpty()) {
            Log::info('No FCM tokens found for users: ' . implode(', ', $userIds));
            return 0;
        }

        $count = 0;
        foreach ($tokens as $token) {
            if ($this->sendToToken($token->device_token, $title, $body, $data)) {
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

    protected function sendToToken(string $deviceToken, string $title, string $body, array $data = []): bool
    {
        if (!$this->projectId) {
            Log::error('Firebase Project ID not configured');
            return false;
        }

        try {
            if ($this->credentialsJson && file_exists($this->credentialsJson)) {
                return $this->sendWithFcmV1($deviceToken, $title, $body, $data);
            }
            if ($this->fcmServerKey) {
                return $this->sendWithLegacyFcm($deviceToken, $title, $body, $data);
            }
            Log::error('No FCM credentials configured');
            return false;
        } catch (\Exception $e) {
            Log::error('FCM notification error: ' . $e->getMessage());
            return false;
        }
    }

    protected function sendWithFcmV1(string $deviceToken, string $title, string $body, array $data = []): bool
    {
        $accessToken = $this->tokenAction->getToken($this->credentialsJson);
        if (!$accessToken) {
            Log::error('Failed to get FCM access token');
            return false;
        }

        $url = "https://fcm.googleapis.com/v1/projects/{$this->projectId}/messages:send";
        $response = Http::withToken($accessToken)->post($url, [
            'message' => [
                'token' => $deviceToken,
                'notification' => ['title' => $title, 'body' => $body],
                'data' => array_map('strval', $data),
                'webpush' => [
                    'notification' => [
                        'title' => $title,
                        'body' => $body,
                        'icon' => asset('images/logo.png'),
                        'badge' => asset('images/logo.png'),
                    ],
                    'fcm_options' => ['link' => $data['url'] ?? '/'],
                ],
            ],
        ]);

        if ($response->successful()) {
            return true;
        }

        Log::error('Failed to send FCM v1 notification: ' . $response->body());
        if (in_array($response->status(), [400, 404], true)) {
            FcmToken::where('device_token', $deviceToken)->delete();
        }
        return false;
    }

    protected function sendWithLegacyFcm(string $deviceToken, string $title, string $body, array $data = []): bool
    {
        $response = Http::withHeaders([
            'Authorization' => 'key=' . $this->fcmServerKey,
            'Content-Type' => 'application/json',
        ])->post('https://fcm.googleapis.com/fcm/send', [
            'to' => $deviceToken,
            'notification' => [
                'title' => $title,
                'body' => $body,
                'icon' => asset('images/logo.png'),
                'badge' => asset('images/logo.png'),
            ],
            'data' => array_map('strval', $data),
            'priority' => 'high',
        ]);

        if ($response->successful()) {
            return true;
        }

        Log::error('Failed to send FCM legacy notification: ' . $response->body());
        if ($response->status() === 404) {
            FcmToken::where('device_token', $deviceToken)->delete();
        }
        return false;
    }
}
