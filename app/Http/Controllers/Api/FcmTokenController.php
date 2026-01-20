<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FcmToken;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class FcmTokenController extends Controller
{
    /**
     * Save FCM token to database
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $user = auth()->user();
        
        if (!$user) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 401);
        }

        $validator = Validator::make($request->all(), [
            'device_token' => 'required|string',
            'device_type' => 'sometimes|in:android,ios,web',
            'device_info' => 'sometimes|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        try {
            $fcmToken = FcmToken::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'device_token' => $request->device_token,
                ],
                [
                    'device_type' => $request->device_type ?? 'web',
                    'device_info' => $request->device_info ?? null,
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'FCM token saved successfully',
                'token' => $fcmToken
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to save FCM token: ' . $e->getMessage());
            
            return response()->json([
                'error' => 'Failed to save token'
            ], 500);
        }
    }

    /**
     * Delete FCM token
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function destroy(Request $request): JsonResponse
    {
        $user = auth()->user();
        
        if (!$user) {
            return response()->json([
                'error' => 'Unauthorized'
            ], 401);
        }

        $validator = Validator::make($request->all(), [
            'device_token' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $validator->errors()
            ], 422);
        }

        try {
            $deleted = FcmToken::where('user_id', $user->id)
                ->where('device_token', $request->device_token)
                ->delete();

            return response()->json([
                'success' => true,
                'message' => 'FCM token deleted successfully',
                'deleted' => $deleted > 0
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to delete FCM token: ' . $e->getMessage());
            
            return response()->json([
                'error' => 'Failed to delete token'
            ], 500);
        }
    }
}

