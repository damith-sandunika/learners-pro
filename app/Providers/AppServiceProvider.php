<?php

namespace App\Providers;

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     * 
     * Fixes MySQL key length issue and shares data with Inertia pages.
     */
    public function boot(): void
    {
        // Fix MySQL key length issue for older MySQL versions
        Schema::defaultStringLength(191);

        Vite::prefetch(concurrency: 3);
        
        // Note: Inertia data sharing is handled in HandleInertiaRequests middleware
    }
}
