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

    public static function billLayoutConfig(): array
    {
        $tenantId = (function_exists('tenancy') && tenancy()->initialized) ? (string) tenant('id') : 'central';
        try {
            return Cache::remember("bill_layout_config:{$tenantId}", 60, fn () => [
                'bill_show_logo' => Setting::getValue('bill_show_logo', '1') === '1',
                'bill_logo_width' => (int) Setting::getValue('bill_logo_width', '72'),
                'bill_header_title' => (string) Setting::getValue('bill_header_title', self::name()),
                'bill_header_size' => (int) Setting::getValue('bill_header_size', '20'),
                'bill_header_bold' => Setting::getValue('bill_header_bold', '1') === '1',
                'bill_header_subtitle' => (string) Setting::getValue('bill_header_subtitle', 'Driving Training & Licensing Center'),
                'bill_subtitle_size' => (int) Setting::getValue('bill_subtitle_size', '12'),
                'bill_subtitle_bold' => Setting::getValue('bill_subtitle_bold', '0') === '1',
                'bill_show_branch' => Setting::getValue('bill_show_branch', '1') === '1',
                'bill_show_address' => Setting::getValue('bill_show_address', '1') === '1',
                'bill_show_phone' => Setting::getValue('bill_show_phone', '1') === '1',
                'bill_branch_size' => (int) Setting::getValue('bill_branch_size', '12'),
                'bill_branch_bold' => Setting::getValue('bill_branch_bold', '1') === '1',
                'bill_show_receipt_no' => Setting::getValue('bill_show_receipt_no', '1') === '1',
                'bill_show_date' => Setting::getValue('bill_show_date', '1') === '1',
                'bill_show_student' => Setting::getValue('bill_show_student', '1') === '1',
                'bill_show_nic' => Setting::getValue('bill_show_nic', '1') === '1',
                'bill_show_method' => Setting::getValue('bill_show_method', '1') === '1',
                'bill_show_remarks' => Setting::getValue('bill_show_remarks', '1') === '1',
                'bill_font_size' => (int) Setting::getValue('bill_font_size', '13'),
                'bill_body_bold' => Setting::getValue('bill_body_bold', '0') === '1',
                'bill_amount_size' => (int) Setting::getValue('bill_amount_size', '22'),
                'bill_amount_bold' => Setting::getValue('bill_amount_bold', '1') === '1',
                'bill_accent_color' => (string) Setting::getValue('bill_accent_color', '#1e3a8a'),
                'bill_footer_message' => (string) Setting::getValue('bill_footer_message', 'Thank you for your payment!'),
                'bill_footer_size' => (int) Setting::getValue('bill_footer_size', '12'),
                'bill_footer_bold' => Setting::getValue('bill_footer_bold', '1') === '1',
                'bill_terms' => (string) Setting::getValue('bill_terms', ''),
                'bill_show_system_note' => Setting::getValue('bill_show_system_note', '1') === '1',
            ]);
        } catch (\Throwable) {
            return [
                'bill_show_logo' => true, 'bill_logo_width' => 72,
                'bill_header_title' => self::name(), 'bill_header_size' => 20, 'bill_header_bold' => true,
                'bill_header_subtitle' => 'Driving Training & Licensing Center', 'bill_subtitle_size' => 12, 'bill_subtitle_bold' => false,
                'bill_show_branch' => true, 'bill_show_address' => true, 'bill_show_phone' => true, 'bill_branch_size' => 12, 'bill_branch_bold' => true,
                'bill_show_receipt_no' => true, 'bill_show_date' => true, 'bill_show_student' => true,
                'bill_show_nic' => true, 'bill_show_method' => true, 'bill_show_remarks' => true,
                'bill_font_size' => 13, 'bill_body_bold' => false,
                'bill_amount_size' => 22, 'bill_amount_bold' => true, 'bill_accent_color' => '#1e3a8a',
                'bill_footer_message' => 'Thank you for your payment!', 'bill_footer_size' => 12, 'bill_footer_bold' => true,
                'bill_terms' => '', 'bill_show_system_note' => true,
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
