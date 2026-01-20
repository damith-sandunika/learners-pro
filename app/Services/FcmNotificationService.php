<?php

namespace App\Services;

use App\Models\FcmToken;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

/**
 * FCM Notification Service
 * 
 * Handles sending push notifications via Firebase Cloud Messaging (FCM) v1 API
 */
class FcmNotificationService
{
    /**
     * FCM Server Key (Legacy)
     * 
     * @var string|null
     */
    protected $fcmServerKey;

    /**
     * Firebase Project ID
     * 
     * @var string|null
     */
    protected $projectId;

    /**
     * Firebase Service Account JSON path
     * 
     * @var string|null
     */
    protected $credentialsJson;

    /**
     * Access token for FCM v1 API
     * 
     * @var string|null
     */
    protected $accessToken = null;

    /**
     * Constructor
     */
    public function __construct()
    {
        $this->fcmServerKey = config('services.fcm.server_key');
        $this->projectId = config('services.firebase.project_id');
        $this->credentialsJson = config('services.firebase.credentials_json');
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
        $tokens = FcmToken::whereIn('user_id', $userIds)->get();

        if ($tokens->isEmpty()) {
            Log::info("No FCM tokens found for users: " . implode(', ', $userIds));
            return 0;
        }

        $successCount = 0;
        foreach ($tokens as $token) {
            if ($this->sendToToken($token->device_token, $title, $body, $data)) {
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
     * Send push notification to a specific device token using FCM v1 API
     * 
     * @param string $deviceToken
     * @param string $title
     * @param string $body
     * @param array $data
     * @return bool
     */
    protected function sendToToken(string $deviceToken, string $title, string $body, array $data = []): bool
    {
        if (!$this->projectId) {
            Log::error('Firebase Project ID not configured');
            return false;
        }

        try {
            // Try FCM v1 API first (recommended)
            if ($this->credentialsJson && file_exists($this->credentialsJson)) {
                return $this->sendWithFcmV1($deviceToken, $title, $body, $data);
            }

            // Fallback to legacy FCM API
            if ($this->fcmServerKey) {
                return $this->sendWithLegacyFcm($deviceToken, $title, $body, $data);
            }

            Log::error('No FCM credentials configured');
            return false;
        } catch (\Exception $e) {
            Log::error("FCM notification error: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Send using FCM v1 API (recommended)
     * 
     * @param string $deviceToken
     * @param string $title
     * @param string $body
     * @param array $data
     * @return bool
     */
    protected function sendWithFcmV1(string $deviceToken, string $title, string $body, array $data = []): bool
    {
        // Get access token
        $accessToken = $this->getAccessToken();
        if (!$accessToken) {
            Log::error('Failed to get FCM access token');
            return false;
        }

        $url = "https://fcm.googleapis.com/v1/projects/{$this->projectId}/messages:send";

        $payload = [
            'message' => [
                'token' => $deviceToken,
                'notification' => [
                    'title' => $title,
                    'body' => $body,
                ],
                'data' => array_map('strval', $data), // All values must be strings
                'webpush' => [
                    'notification' => [
                        'title' => $title,
                        'body' => $body,
                        'icon' => asset('images/logo.png'),
                        'badge' => asset('images/logo.png'),
                    ],
                    'fcm_options' => [
                        'link' => $data['url'] ?? '/',
                    ],
                ],
            ],
        ];

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $accessToken,
            'Content-Type' => 'application/json',
        ])->post($url, $payload);

        if ($response->successful()) {
            Log::info("FCM v1 notification sent successfully to token");
            return true;
        } else {
            Log::error("Failed to send FCM v1 notification: " . $response->body());
            
            // Remove invalid tokens
            if ($response->status() === 404 || $response->status() === 400) {
                FcmToken::where('device_token', $deviceToken)->delete();
                Log::info("Removed invalid FCM token");
            }
            
            return false;
        }
    }

    /**
     * Send using Legacy FCM API
     * 
     * @param string $deviceToken
     * @param string $title
     * @param string $body
     * @param array $data
     * @return bool
     */
    protected function sendWithLegacyFcm(string $deviceToken, string $title, string $body, array $data = []): bool
    {
        $url = 'https://fcm.googleapis.com/fcm/send';

        $payload = [
            'to' => $deviceToken,
            'notification' => [
                'title' => $title,
                'body' => $body,
                'icon' => asset('images/logo.png'),
                'badge' => asset('images/logo.png'),
            ],
            'data' => array_map('strval', $data),
            'priority' => 'high',
        ];

        $response = Http::withHeaders([
            'Authorization' => 'key=' . $this->fcmServerKey,
            'Content-Type' => 'application/json',
        ])->post($url, $payload);

        if ($response->successful()) {
            Log::info("FCM legacy notification sent successfully");
            return true;
        } else {
            Log::error("Failed to send FCM legacy notification: " . $response->body());
            
            // Remove invalid tokens
            if ($response->status() === 404) {
                FcmToken::where('device_token', $deviceToken)->delete();
            }
            
            return false;
        }
    }

    /**
     * Get OAuth2 access token for FCM v1 API
     * 
     * @return string|null
     */
    protected function getAccessToken(): ?string
    {
        // Return cached token if still valid
        if ($this->accessToken) {
            return $this->accessToken;
        }

        if (!$this->credentialsJson || !file_exists($this->credentialsJson)) {
            return null;
        }

        try {
            $credentials = json_decode(file_get_contents($this->credentialsJson), true);
            
            if (!isset($credentials['private_key']) || !isset($credentials['client_email'])) {
                Log::error('Invalid Firebase service account JSON');
                return null;
            }

            // Generate JWT for OAuth2
            $jwt = $this->generateJWT($credentials['client_email'], $credentials['private_key']);
            
            // Exchange JWT for access token
            $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $jwt,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $this->accessToken = $data['access_token'] ?? null;
                return $this->accessToken;
            }

            Log::error('Failed to get access token: ' . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error('Error getting access token: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Generate JWT for OAuth2
     * 
     * @param string $clientEmail
     * @param string $privateKey
     * @return string
     */
    protected function generateJWT(string $clientEmail, string $privateKey): string
    {
        $now = time();
        $header = [
            'alg' => 'RS256',
            'typ' => 'JWT',
        ];

        $payload = [
            'iss' => $clientEmail,
            'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
            'aud' => 'https://oauth2.googleapis.com/token',
            'exp' => $now + 3600,
            'iat' => $now,
        ];

        $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($header)));
        $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($payload)));

        $signature = '';
        openssl_sign(
            $base64UrlHeader . '.' . $base64UrlPayload,
            $signature,
            $privateKey,
            OPENSSL_ALGO_SHA256
        );

        $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

        return $base64UrlHeader . '.' . $base64UrlPayload . '.' . $base64UrlSignature;
    }
}

