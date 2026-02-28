// Firebase Cloud Messaging Integration
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { getFirebaseConfig } from './firebase-config';
import axios from 'axios';

let messaging = null;
let firebaseApp = null;

/**
 * Initialize Firebase Messaging
 */
export async function initializeFirebaseMessaging() {
    try {
        // Check if Firebase Messaging is supported
        const supported = await isSupported();
        if (!supported) {
            console.warn('Firebase Messaging is not supported in this browser');
            return null;
        }

        // Get Firebase configuration
        const config = await getFirebaseConfig();

        if (!config.apiKey || !config.projectId) {
            if (import.meta.env?.DEV) {
                console.debug('Firebase configuration is missing – push uses Web Push API instead.');
            }
            return null;
        }

        // Initialize Firebase App
        const { initializeApp: initApp } = await import('firebase/app');
        firebaseApp = initApp(config);

        // Initialize Firebase Messaging
        const { getMessaging: getMessagingService } = await import('firebase/messaging');
        messaging = getMessagingService(firebaseApp);

        // Register service worker and set up messaging
        await registerServiceWorker(config);

        return messaging;
    } catch (error) {
        console.error('Error initializing Firebase Messaging:', error);
        return null;
    }
}

/**
 * Register Firebase Messaging Service Worker
 */
async function registerServiceWorker(firebaseConfig) {
    try {
        if ('serviceWorker' in navigator) {
            // Register the service worker
            const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
                scope: '/'
            });

            // Pass Firebase config to service worker
            if (registration.active) {
                registration.active.postMessage({
                    type: 'FIREBASE_CONFIG',
                    firebaseConfig: firebaseConfig
                });
            }

            // Listen for service worker updates
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                if (newWorker) {
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            newWorker.postMessage({
                                type: 'FIREBASE_CONFIG',
                                firebaseConfig: firebaseConfig
                            });
                        }
                    });
                }
            });

            return registration;
        }
    } catch (error) {
        console.error('Service worker registration failed:', error);
    }
}

/**
 * Request notification permission
 */
export async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support notifications');
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }

    return false;
}

/**
 * Get FCM token and save to backend
 */
export async function getAndSaveFcmToken(userId) {
    if (!messaging) {
        console.warn('Firebase Messaging is not initialized');
        return null;
    }

    try {
        // Request notification permission
        const hasPermission = await requestNotificationPermission();
        if (!hasPermission) {
            console.log('Notification permission denied');
            return null;
        }

        // Get FCM VAPID key from backend
        const vapidKey = await getVapidKey();
        if (!vapidKey) {
            console.error('VAPID key not available');
            return null;
        }

        // Get FCM token
        const { getToken: getFcmToken } = await import('firebase/messaging');
        const currentToken = await getFcmToken(messaging, {
            vapidKey: vapidKey,
            serviceWorkerRegistration: await navigator.serviceWorker.ready
        });

        if (currentToken) {
            // Save token to backend
            await saveTokenToBackend(currentToken, userId);
            console.log('FCM Token obtained and saved:', currentToken);
            return currentToken;
        } else {
            console.log('No FCM token available. Request permission to generate one.');
        }
    } catch (error) {
        console.error('An error occurred while retrieving token:', error);
    }

    return null;
}

/**
 * Get VAPID key from backend
 */
async function getVapidKey() {
    try {
        const response = await fetch('/api/firebase/vapid-key');
        if (response.ok) {
            const data = await response.json();
            return data.vapidKey || null;
        }
    } catch (error) {
        console.error('Failed to get VAPID key:', error);
    }
    return null;
}

/**
 * Save FCM token to backend
 */
async function saveTokenToBackend(token, userId) {
    try {
        const deviceType = getDeviceType();
        const deviceInfo = getDeviceInfo();

        await axios.post('/api/fcm/token', {
            device_token: token,
            device_type: deviceType,
            device_info: deviceInfo,
        }, {
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
            }
        });

        console.log('FCM token saved to backend');
    } catch (error) {
        console.error('Failed to save FCM token:', error);
    }
}

/**
 * Get device type
 */
function getDeviceType() {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;

    if (/android/i.test(userAgent)) {
        return 'android';
    }

    if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
        return 'ios';
    }

    return 'web';
}

/**
 * Get device info
 */
function getDeviceInfo() {
    return JSON.stringify({
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
    });
}

/**
 * Handle foreground messages
 */
export function onForegroundMessage(callback) {
    if (!messaging) {
        console.warn('Firebase Messaging is not initialized');
        return;
    }

    const { onMessage: onFcmMessage } = require('firebase/messaging');
    onFcmMessage(messaging, (payload) => {
        console.log('Message received in foreground:', payload);
        if (callback) {
            callback(payload);
        }
    });
}

/**
 * Delete FCM token
 */
export async function deleteFcmToken(token) {
    try {
        await axios.delete('/api/fcm/token', {
            data: { device_token: token },
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
            }
        });
        console.log('FCM token deleted from backend');
        return true;
    } catch (error) {
        console.error('Failed to delete FCM token:', error);
        return false;
    }
}

