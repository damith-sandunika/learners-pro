<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PushNotificationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class PushNotificationController extends Controller
{
    protected PushNotificationService $pushService;

    public function __construct(PushNotificationService $pushService)
    {
        $this->pushService = $pushService;
    }

    /**
     * Get VAPID public key for push subscription
     * 
     * @return JsonResponse
     */
    public function getVapidKey(): JsonResponse
    {
        $publicKey = config('services.fcm.vapid_public_key');
        
        if (!$publicKey) {
            return response()->json([
                'success' => false,
                'error' => 'VAPID public key not configured'
            ]);
        }

        return response()->json([
            'publicKey' => $publicKey
        ]);
    }

    /**
     * Subscribe user to push notifications
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function subscribe(Request $request): JsonResponse
    {
        $user = auth()->user();
        
        if (!$user) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 401);
        }

        $validated = $request->validate([
            'subscription.endpoint' => 'required|url',
            'subscription.keys.p256dh' => 'required|string',
            'subscription.keys.auth' => 'required|string',
        ]);

        try {
            $this->pushService->saveSubscription(
                $user->id,
                $validated['subscription']
            );

            return response()->json([
                'success' => true,
                'message' => 'Successfully subscribed to push notifications'
            ]);
        } catch (\Exception $e) {
            Log::error('Push subscription error: ' . $e->getMessage());
            
            return response()->json([
                'error' => 'Failed to save subscription'
            ], 500);
        }
    }

    /**
     * Unsubscribe user from push notifications
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function unsubscribe(Request $request): JsonResponse
    {
        $user = auth()->user();
        
        if (!$user) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 401);
        }

        $validated = $request->validate([
            'endpoint' => 'required|url',
        ]);

        try {
            $this->pushService->removeSubscription($validated['endpoint']);

            return response()->json([
                'success' => true,
                'message' => 'Successfully unsubscribed from push notifications'
            ]);
        } catch (\Exception $e) {
            Log::error('Push unsubscription error: ' . $e->getMessage());
            
            return response()->json([
                'error' => 'Failed to remove subscription'
            ], 500);
        }
    }
}
