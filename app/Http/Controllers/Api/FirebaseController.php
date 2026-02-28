<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class FirebaseController extends Controller
{
    /**
     * Get Firebase configuration for frontend
     * 
     * @return JsonResponse
     */
    public function getConfig(): JsonResponse
    {
        return response()->json([
            'apiKey' => config('services.firebase.api_key'),
            'authDomain' => config('services.firebase.auth_domain'),
            'projectId' => config('services.firebase.project_id'),
            'storageBucket' => config('services.firebase.storage_bucket'),
            'messagingSenderId' => config('services.firebase.messaging_sender_id'),
            'appId' => config('services.firebase.app_id'),
            'measurementId' => config('services.firebase.measurement_id'),
        ]);
    }

    /**
     * Get VAPID key for FCM
     * 
     * @return JsonResponse
     */
    public function getVapidKey(): JsonResponse
    {
        $vapidKey = config('services.firebase.vapid_key');
        
        if (!$vapidKey) {
            return response()->json([
                'success' => false,
                'error' => 'VAPID key not configured'
            ]);
        }

        return response()->json([
            'vapidKey' => $vapidKey
        ]);
    }
}

