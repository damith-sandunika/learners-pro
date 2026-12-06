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
        $user = auth()->user();
        $branchId = $user->branch_id;
        
        // Fetch all settings as key-value pairs for the branch
        $settings = Setting::where('branch_id', $branchId)->pluck('value', 'key')->toArray();

        // Default settings in case they are empty
        $defaultSettings = [
            'phone' => '',
            'email' => '',
            'address' => '',
            'branch_name' => '',
            'branch_logo' => '',
            'branch_auto_close_time' => Setting::getValue('branch_auto_close_time', ''),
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
            'email' => 'nullable|string',
            'address' => 'nullable|string',
            'branch_name' => 'nullable|string',
            'branch_auto_close_time' => 'nullable|date_format:H:i',
            'branch_logo' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $user = auth()->user();
        $branchId = $user->branch_id;

        // Handle logo upload (SaaS Admin only)
        if ($user && $user->isSaasAdmin() && $request->hasFile('branch_logo')) {
            $file = $request->file('branch_logo');
            $filename = time() . '_logo_' . $branchId . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('branch_logos', $filename, 'public');
            $validated['branch_logo'] = '/storage/' . $path;
        } else {
            // Keep existing logo; Owner/Manager/Staff cannot upload logos
            unset($validated['branch_logo']);
        }

        if (array_key_exists('branch_auto_close_time', $validated)) {
            Setting::setValue('branch_auto_close_time', (string) ($validated['branch_auto_close_time'] ?? ''));
            unset($validated['branch_auto_close_time']);
        }

        foreach ($validated as $key => $value) {
            Setting::updateOrCreate(
                ['branch_id' => $branchId, 'key' => $key],
                ['value' => $value]
            );
        }

        return redirect()->back()->with('success', 'Settings updated successfully.');
    }
}
