<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        // Fetch all settings as key-value pairs
        $settings = Setting::pluck('value', 'key')->toArray();

        // Default settings in case they are empty
        $defaultSettings = [
            'phone' => '+94 77 123 4567',
            'email' => 'info@sisira.lk',
            'address' => 'No 123, Main Road, Colombo',
            'open_time' => '8:00 AM',
            'close_time' => '6:00 PM',
            'whatsapp' => '+94771234567',
            'facebook' => 'https://facebook.com',
            'instagram' => 'https://instagram.com',
            'tiktok' => 'https://tiktok.com',
            'google_site_verification' => '',
        ];

        // Merge defaults with existing settings
        $settings = array_merge($defaultSettings, $settings);

        return Inertia::render('Settings/Index', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'phone' => 'nullable|string',
            'email' => 'nullable|email',
            'address' => 'nullable|string',
            'open_time' => 'nullable|string',
            'close_time' => 'nullable|string',
            'whatsapp' => 'nullable|string',
            'facebook' => 'nullable|string',
            'instagram' => 'nullable|string',
            'tiktok' => 'nullable|string',
            'google_site_verification' => 'nullable|string',
        ]);

        foreach ($validated as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value]
            );
        }

        return redirect()->back()->with('success', 'Settings updated successfully.');
    }
}
