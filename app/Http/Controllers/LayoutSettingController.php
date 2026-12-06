<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class LayoutSettingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Settings/Layout', [
            'layoutConfig' => [
                'sidebar_style' => Setting::getValue('layout_sidebar_style', 'light'),
                'accent_color' => Setting::getValue('layout_accent_color', 'blue'),
                'compact_mode' => Setting::getValue('layout_compact_mode') === '1',
                'show_banner_pattern' => Setting::getValue('layout_show_banner_pattern', '1') === '1',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'sidebar_style' => ['required', 'in:light,dark,indigo'],
            'accent_color' => ['required', 'in:blue,indigo,emerald,violet'],
            'compact_mode' => ['boolean'],
            'show_banner_pattern' => ['boolean'],
        ]);

        foreach ([
            'layout_sidebar_style' => $validated['sidebar_style'],
            'layout_accent_color' => $validated['accent_color'],
            'layout_compact_mode' => !empty($validated['compact_mode']) ? '1' : '0',
            'layout_show_banner_pattern' => !empty($validated['show_banner_pattern']) ? '1' : '0',
        ] as $key => $value) {
            Setting::setValue($key, $value);
        }

        $tenantId = (function_exists('tenancy') && tenancy()->initialized) ? (string) tenant('id') : 'central';
        Cache::forget("layout_config:{$tenantId}");

        return back()->with('success', 'Layout & theme preferences saved.');
    }
}
