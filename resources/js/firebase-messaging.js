import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { getFirebaseConfig } from './firebase-config';
import {
    requestNotificationPermission,
    getFcmVapidKey,
    saveTokenToBackend,
    deleteFcmToken,
} from './fcm-helpers';

export { requestNotificationPermission, deleteFcmToken };

let messaging = null;
let firebaseApp = null;

async function registerServiceWorker(firebaseConfig) {
    try {
        if (!('serviceWorker' in navigator)) return null;
        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' });
        if (registration.active) {
            registration.active.postMessage({ type: 'FIREBASE_CONFIG', firebaseConfig });
        }
        registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        newWorker.postMessage({ type: 'FIREBASE_CONFIG', firebaseConfig });
                    }
                });
            }
        });
        return registration;
    } catch (error) {
        console.error('Service worker registration failed:', error);
        return null;
    }
}

export async function initializeFirebaseMessaging() {
    try {
        const supported = await isSupported();
        if (!supported) return null;
        const config = await getFirebaseConfig();
        if (!config.apiKey || !config.projectId) {
            if (import.meta.env?.DEV) {
                console.debug('Firebase configuration is missing – push uses Web Push API instead.');
            }
            return null;
        }
        const { initializeApp: initApp } = await import('firebase/app');
        firebaseApp = initApp(config);
        const { getMessaging: getMessagingService } = await import('firebase/messaging');
        messaging = getMessagingService(firebaseApp);
        await registerServiceWorker(config);
        return messaging;
    } catch (error) {
        console.error('Error initializing Firebase Messaging:', error);
        return null;
    }
}

export async function getAndSaveFcmToken(userId) {
    if (!messaging) return null;
    try {
        const hasPermission = await requestNotificationPermission();
        if (!hasPermission) return null;
        const vapidKey = await getFcmVapidKey();
        if (!vapidKey) return null;
        const currentToken = await getToken(messaging, {
            vapidKey,
            serviceWorkerRegistration: await navigator.serviceWorker.ready,
        });
        if (currentToken) {
            await saveTokenToBackend(currentToken, userId);
            return currentToken;
        }
    } catch (error) {
        console.error('An error occurred while retrieving token:', error);
    }
    return null;
}

export function onForegroundMessage(callback) {
    if (!messaging) return;
    onMessage(messaging, (payload) => {
        if (callback) callback(payload);
    });
}
