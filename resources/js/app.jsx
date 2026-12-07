import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import React from 'react';
import LoadingOverlay from './Components/LoadingOverlay';
import { initializePWA } from './pwa';
import { initializeFirebaseMessaging, getAndSaveFcmToken } from './firebase-messaging';
import Swal from 'sweetalert2';

const appName = (typeof window !== 'undefined' && window.__BRAND_NAME__) || import.meta.env.VITE_APP_NAME || 'Learners Pro';

// Global Loading State
let loadingState = { isLoading: false };
let loadingListeners = [];

const setLoading = (isLoading) => {
    loadingState.isLoading = isLoading;
    loadingListeners.forEach(listener => listener(isLoading));
};

const addLoadingListener = (listener) => {
    loadingListeners.push(listener);
    return () => {
        loadingListeners = loadingListeners.filter(l => l !== listener);
    };
};

// Global Loading Wrapper Component
function AppWithLoading({ App, props }) {
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Subscribe to loading state changes for manual loading
        const unsubscribe = addLoadingListener(setIsLoading);

        // Global File Upload Validator (Max 2MB, PNG/JPG/JPEG only)
        const handleFileInput = (e) => {
            const target = e.target;
            if (target && target.tagName === 'INPUT' && target.type === 'file') {
                const files = target.files;
                if (files && files.length > 0) {
                    const file = files[0];
                    const maxSize = 2 * 1024 * 1024; // 2MB
                    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
                    
                    // Basic check to see if we're enforcing for this file. 
                    // To be safe, if it's an image OR if the system requires all uploads to be these images:
                    if (!validTypes.includes(file.type)) {
                        Swal.fire({
                            icon: 'error',
                            title: 'Invalid Format / වැරදි ආකෘතියකි / தவறான வடிவம்',
                            html: `
                                <div class="text-left space-y-2 mt-2">
                                    <p class="font-medium text-slate-800">Please upload PNG, JPG, or JPEG.</p>
                                    <p class="text-sm text-slate-600">කරුණාකර PNG, JPG හෝ JPEG ඇතුළත් කරන්න.</p>
                                    <p class="text-sm text-slate-600">தயவுசெய்து PNG, JPG, அல்லது JPEG பதிவேற்றவும்.</p>
                                </div>
                            `,
                            confirmButtonColor: '#4F46E5',
                            confirmButtonText: 'OK / හරි'
                        });
                        target.value = ''; // clear input
                        return;
                    }
                    
                    if (file.size > maxSize) {
                        Swal.fire({
                            icon: 'error',
                            title: 'Too Large / ගොනුව විශාල වැඩියි / கோப்பு மிகப் பெரியது',
                            html: `
                                <div class="text-left space-y-2 mt-2">
                                    <p class="font-medium text-slate-800">Your image is too large! Maximum allowed size is 2MB.</p>
                                    <p class="text-sm text-slate-600">ඔබගේ රූපය විශාල වැඩියි! උපරිම ප්‍රමාණය 2MB වේ.</p>
                                    <p class="text-sm text-slate-600">உங்கள் படம் மிகவும் பெரியது! அதிகபட்ச அளவு 2MB.</p>
                                </div>
                            `,
                            confirmButtonColor: '#4F46E5',
                            confirmButtonText: 'OK / හරි'
                        });
                        target.value = ''; // clear input
                        return;
                    }
                }
            }
        };

        // Use capturing phase to intercept before React Synthetic Events
        document.addEventListener('change', handleFileInput, true);

        return () => {
            unsubscribe();
            document.removeEventListener('change', handleFileInput, true);
        };
    }, []);

    const isHome = props.initialPage?.component === 'Frontend/Home';
    const branding = props.initialPage?.props?.branding;

    return (
        <>
            <App {...props} />
            {!isHome && <LoadingOverlay isVisible={isLoading} message="Loading..." branding={branding} />}
        </>
    );
}

createInertiaApp({
    title: (title) => {
        const brand = (typeof window !== 'undefined' && window.__BRAND_NAME__) || appName;
        return title ? `${title} - ${brand}` : brand;
    },
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <AppWithLoading App={App} props={props} />
        );

        // Initialize PWA and Firebase after app is mounted
        if (typeof window !== 'undefined') {
            const isAuthenticated = !!(props.initialPage?.props?.auth?.user);
            initializePWA({ isAuthenticated });

            // Initialize Firebase Messaging
            initializeFirebaseMessaging().then(async (messaging) => {
                if (messaging && props.initialPage?.props?.auth?.user?.id) {
                    // Get and save FCM token for authenticated users
                    setTimeout(() => {
                        getAndSaveFcmToken(props.initialPage.props.auth.user.id);
                    }, 2000); // Wait 2 seconds after page load
                }
            });
        }
    },
    progress: {
        color: '#EF4444', // Red progress bar
        showSpinner: true,
    },
});
