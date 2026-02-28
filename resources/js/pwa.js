// PWA Service Worker Registration and Push Notification Setup
import { router } from '@inertiajs/react';

let deferredPrompt = null;
let serviceWorkerRegistration = null;

/**
 * Register Service Worker
 */
export async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });

      serviceWorkerRegistration = registration;
      console.log('Service Worker registered:', registration);

      // Check for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker available
              console.log('New service worker available');
            }
          });
        }
      });

      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return null;
    }
  }
  return null;
}

/**
 * Request Push Notification Permission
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
 * Get FCM VAPID Public Key from backend
 */
async function getVapidKey() {
  try {
    const response = await fetch('/api/push/vapid-key');
    if (!response.ok) return null;
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) return null;
    const text = await response.text();
    if (!text || text.trim().startsWith('<')) return null;
    const data = JSON.parse(text);
    return data.publicKey || data.vapidKey || null;
  } catch {
    return null;
  }
}

/**
 * Subscribe to Push Notifications
 */
export async function subscribeToPushNotifications() {
  if (!serviceWorkerRegistration) {
    console.log('Service Worker not registered');
    return null;
  }

  try {
    const permission = await requestNotificationPermission();
    if (!permission) {
      console.log('Notification permission denied');
      return null;
    }

    const vapidKey = await getVapidKey();
    if (!vapidKey) {
      console.log('VAPID key not available');
      return null;
    }

    const subscription = await serviceWorkerRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidKey)
    });

    // Send subscription to backend
    await saveSubscriptionToBackend(subscription);

    return subscription;
  } catch (error) {
    console.error('Push subscription failed:', error);
    return null;
  }
}

/**
 * Convert VAPID key from base64 URL to Uint8Array
 */
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Serialize PushSubscription for backend (keys must be base64 strings)
 */
function serializeSubscription(subscription) {
  const p256dh = subscription.getKey && subscription.getKey('p256dh');
  const auth = subscription.getKey && subscription.getKey('auth');
  return {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: p256dh ? btoa(String.fromCharCode.apply(null, new Uint8Array(p256dh))) : '',
      auth: auth ? btoa(String.fromCharCode.apply(null, new Uint8Array(auth))) : ''
    }
  };
}

/**
 * Save subscription to backend
 */
async function saveSubscriptionToBackend(subscription) {
  try {
    const payload = { subscription: serializeSubscription(subscription) };
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const response = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CSRF-TOKEN': csrfToken,
        'X-XSRF-TOKEN': csrfToken
      },
      body: JSON.stringify(payload),
      credentials: 'same-origin'
    });

    if (!response.ok) {
      if (response.status === 401) {
        return false; // Not logged in – skip silently
      }
      const errBody = await response.text();
      console.warn('Push subscribe failed:', response.status, errBody);
      throw new Error('Failed to save subscription');
    }

    console.log('Push subscription saved to backend');
    return true;
  } catch (error) {
    console.error('Failed to save subscription:', error);
    return false;
  }
}

/**
 * Unsubscribe from Push Notifications
 */
export async function unsubscribeFromPushNotifications() {
  if (!serviceWorkerRegistration) {
    return false;
  }

  try {
    const subscription = await serviceWorkerRegistration.pushManager.getSubscription();
    if (subscription) {
      await subscription.unsubscribe();

      // Remove from backend
      await fetch('/api/push/unsubscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
        },
        body: JSON.stringify({
          endpoint: subscription.endpoint
        })
      });

      return true;
    }
    return false;
  } catch (error) {
    console.error('Unsubscribe failed:', error);
    return false;
  }
}

/**
 * Handle Install Prompt
 */
export function setupInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install button/prompt
    const installEvent = new CustomEvent('pwa-install-available');
    window.dispatchEvent(installEvent);
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    console.log('PWA installed');
  });
}

/**
 * Show Install Prompt
 */
export async function showInstallPrompt() {
  if (!deferredPrompt) {
    return false;
  }

  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;

  if (outcome === 'accepted') {
    console.log('User accepted install prompt');
  } else {
    console.log('User dismissed install prompt');
  }

  deferredPrompt = null;
  return outcome === 'accepted';
}

/**
 * Check if app is installed
 */
export function isAppInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.includes('android-app://');
}

/**
 * Initialize PWA
 * @param {{ isAuthenticated?: boolean }} options - Pass { isAuthenticated: true } when user is logged in so push subscribe can run.
 */
export async function initializePWA(options = {}) {
  // Register service worker
  await registerServiceWorker();

  // Setup install prompt
  setupInstallPrompt();

  // Auto-subscribe to push only when user is authenticated and permission already granted
  if (options.isAuthenticated && Notification.permission === 'granted') {
    setTimeout(() => {
      subscribeToPushNotifications();
    }, 2000);
  }
}

// Export default
export default {
  registerServiceWorker,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  setupInstallPrompt,
  showInstallPrompt,
  isAppInstalled,
  initializePWA
};

