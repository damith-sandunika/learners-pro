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

const appName = import.meta.env.VITE_APP_NAME || 'Sisira Driving Training School';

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
        // Subscribe to loading state changes
        const unsubscribe = addLoadingListener(setIsLoading);

        // Handle Inertia navigation events
        const handleStart = () => {
            setLoading(true);
        };

        const handleFinish = () => {
            setLoading(false);
        };

        const handleError = () => {
            setLoading(false);
        };

        router.on('start', handleStart);
        router.on('finish', handleFinish);
        router.on('error', handleError);

        return () => {
            unsubscribe();
            router.off('start', handleStart);
            router.off('finish', handleFinish);
            router.off('error', handleError);
        };
    }, []);

    return (
        <>
            <App {...props} />
            <LoadingOverlay isVisible={isLoading} message="Loading..." />
        </>
    );
}

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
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
        color: '#4F46E5', // Indigo to match theme
        showSpinner: false, // Disable default spinner since we have custom overlay
    },
});
