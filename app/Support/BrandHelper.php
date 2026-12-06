<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

class BrandHelper
{
    public const DEFAULT_LOGO = '/images/Learners%20pro.png';
    public const DEFAULT_DISK_LOGO = 'images/Learners pro.png';

    public static function defaultLogoUrl(): string
    {
        return self::DEFAULT_LOGO;
    }

    public static function logoUrl(): string
    {
        if (function_exists('tenancy') && tenancy()->initialized) {
            $tenantLogo = tenant()?->logo_path;
            if ($tenantLogo) {
                return self::normalizePublicUrl($tenantLogo);
            }
        }

        $settingLogo = self::cachedSetting('logo_path');
        if ($settingLogo) {
            return self::normalizePublicUrl($settingLogo);
        }

        return self::DEFAULT_LOGO;
    }

    public static function diskLogoPath(): string
    {
        if (function_exists('tenancy') && tenancy()->initialized) {
            $tenantLogo = tenant()?->logo_path;
            if ($tenantLogo) {
                $resolved = self::resolveDiskPath($tenantLogo);
                if ($resolved) {
                    return $resolved;
                }
            }
        }

        $settingLogo = self::cachedSetting('logo_path');
        if ($settingLogo) {
            $resolved = self::resolveDiskPath($settingLogo);
            if ($resolved) {
                return $resolved;
            }
        }

        return public_path(self::DEFAULT_DISK_LOGO);
    }

    public static function name(): string
    {
        if (function_exists('tenancy') && tenancy()->initialized && tenant()?->company) {
            return (string) tenant()->company;
        }

        return self::cachedSetting('site_name') ?: 'Learners Pro';
    }

    public static function layoutConfig(): array
    {
        $tenantId = (function_exists('tenancy') && tenancy()->initialized) ? (string) tenant('id') : 'central';
        try {
            return Cache::remember("layout_config:{$tenantId}", 60, fn () => [
                'sidebar_style' => Setting::getValue('layout_sidebar_style', 'light'),
                'accent_color' => Setting::getValue('layout_accent_color', 'blue'),
                'compact_mode' => Setting::getValue('layout_compact_mode') === '1',
                'show_banner_pattern' => Setting::getValue('layout_show_banner_pattern', '1') === '1',
            ]);
        } catch (\Throwable) {
            return [
                'sidebar_style' => 'light',
                'accent_color' => 'blue',
                'compact_mode' => false,
                'show_banner_pattern' => true,
            ];
        }
    }

    private static function cachedSetting(string $key): ?string
    {
        $tenantId = (function_exists('tenancy') && tenancy()->initialized) ? (string) tenant('id') : 'central';
        try {
            return Cache::remember("brand_setting:{$tenantId}:{$key}", 60, fn () => Setting::getValue($key));
        } catch (\Throwable) {
            return null;
        }
    }

    private static function normalizePublicUrl(string $path): string
    {
        $trimmed = ltrim($path, '/');
        if (str_starts_with($trimmed, 'uploads/') || str_starts_with($trimmed, 'images/') || str_starts_with($trimmed, 'storage/')) {
            return '/' . $trimmed;
        }

        return '/storage/' . $trimmed;
    }

    private static function resolveDiskPath(string $path): ?string
    {
        $trimmed = ltrim($path, '/');
        foreach ([public_path($trimmed), public_path('storage/' . $trimmed)] as $candidate) {
            if (file_exists($candidate)) {
                return $candidate;
            }
        }

        return null;
    }
}
