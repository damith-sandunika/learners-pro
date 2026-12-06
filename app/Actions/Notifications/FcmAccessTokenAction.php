<?php

namespace App\Actions\Notifications;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FcmAccessTokenAction
{
    private ?string $accessToken = null;

    public function getToken(?string $credentialsJson): ?string
    {
        if ($this->accessToken) {
            return $this->accessToken;
        }

        if (!$credentialsJson || !file_exists($credentialsJson)) {
            return null;
        }

        try {
            $credentials = json_decode(file_get_contents($credentialsJson), true);
            if (!isset($credentials['private_key'], $credentials['client_email'])) {
                Log::error('Invalid Firebase service account JSON');
                return null;
            }

            $jwt = $this->generateJwt($credentials['client_email'], $credentials['private_key']);
            $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
                'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                'assertion' => $jwt,
            ]);

            if ($response->successful()) {
                return $this->accessToken = $response->json()['access_token'] ?? null;
            }

            Log::error('Failed to get FCM access token: ' . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error('Error getting FCM access token: ' . $e->getMessage());
            return null;
        }
    }

    private function generateJwt(string $clientEmail, string $privateKey): string
    {
        $now = time();
        $encode = fn (array|string $val) => str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(is_array($val) ? json_encode($val) : $val));

        $header = $encode(['alg' => 'RS256', 'typ' => 'JWT']);
        $payload = $encode([
            'iss' => $clientEmail,
            'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
            'aud' => 'https://oauth2.googleapis.com/token',
            'exp' => $now + 3600,
            'iat' => $now,
        ]);

        $signature = '';
        openssl_sign("{$header}.{$payload}", $signature, $privateKey, OPENSSL_ALGO_SHA256);

        return "{$header}.{$payload}." . $encode($signature);
    }
}
