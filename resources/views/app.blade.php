<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        @php
            $brandName = \App\Support\BrandHelper::name();
            $brandLogo = \App\Support\BrandHelper::logoUrl();
            $googleVerification = \App\Models\Setting::where('key', 'google_site_verification')->value('value');
        @endphp
        <title inertia>{{ $brandName }}</title>

        <!-- SEO Meta Tags -->
        <meta name="description" content="{{ $brandName }} Management System - Driving school student, fleet, exam, and branch finance management.">
        <meta name="author" content="{{ $brandName }}">
        
        @if($googleVerification)
            <meta name="google-site-verification" content="{{ $googleVerification }}" />
        @endif

        <link rel="canonical" href="{{ url()->current() }}" />
        
        <!-- Open Graph / Social Media Meta Tags -->
        <meta property="og:type" content="website">
        <meta property="og:url" content="{{ url('/') }}">
        <meta property="og:title" content="{{ $brandName }} | Driving School Management">
        <meta property="og:description" content="{{ $brandName }} Management System for driving lessons, practical sessions, exams, and branch operations.">
        <meta property="og:image" content="{{ $brandLogo }}">

        <!-- PWA Meta Tags -->
        <meta name="theme-color" content="#4F46E5">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="{{ $brandName }}">
        <link rel="manifest" href="/manifest.json">
        <link rel="icon" type="image/png" href="{{ $brandLogo }}">
        <link rel="apple-touch-icon" href="{{ $brandLogo }}">
        <script>window.__BRAND_NAME__ = @json($brandName);</script>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia

        <script>
            if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                    navigator.serviceWorker.register('/sw.js').then((registration) => {
                        console.log('ServiceWorker registration successful with scope: ', registration.scope);
                    }, (error) => {
                        console.log('ServiceWorker registration failed: ', error);
                    });
                });
            }
        </script>
    </body>
</html>
