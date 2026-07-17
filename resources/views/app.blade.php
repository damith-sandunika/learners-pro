<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'Sisira Driving Training School') }}</title>

        <!-- SEO Meta Tags -->
        <meta name="description" content="Sisira Driving Training School (Sisira Learners) provides professional driving lessons in Monaragala, Sri Lanka. Experienced instructors, modern vehicles, and government-approved courses to get your driving license safely.">
        <meta name="keywords" content="sisiradrivingtraining school, sisira learners, driving school, monaragala learners, driving school monaragala, driving school sri lanka, get driving license monaragala, best driving school in moneragala, driving instructors monaragala">
        <meta name="author" content="Sisira Driving Training School">
        
        @php
            $googleVerification = \App\Models\Setting::where('key', 'google_site_verification')->value('value');
        @endphp
        @if($googleVerification)
            <meta name="google-site-verification" content="{{ $googleVerification }}" />
        @endif

        <link rel="canonical" href="https://sisiradrivingtrainingschool.lk" />
        
        <!-- Open Graph / Social Media Meta Tags -->
        <meta property="og:type" content="website">
        <meta property="og:url" content="https://sisiradrivingtrainingschool.lk/">
        <meta property="og:title" content="Sisira Driving Training School | Professional Driving Education">
        <meta property="og:description" content="Join Sisira Driving Training School for government-approved driving lessons, professional instructors, and modern vehicles. Get your license safely.">
        <meta property="og:image" content="{{ asset('images/app%20logo.jpeg') }}">

        <!-- PWA Meta Tags -->
        <meta name="theme-color" content="#4F46E5">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="Sisila Driving School">
        <link rel="manifest" href="{{ asset('manifest.json') }}">
        <link rel="icon" type="image/jpeg" href="{{ asset('images/app%20logo.jpeg') }}">
        <link rel="apple-touch-icon" href="{{ asset('images/app%20logo.jpeg') }}">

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
