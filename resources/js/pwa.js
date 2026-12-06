import {
  requestNotificationPermission,
  subscribeWithRegistration,
  unsubscribeWithRegistration,
} from './pwa-push';

let deferredPrompt = null;
let serviceWorkerRegistration = null;

export { requestNotificationPermission };

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    serviceWorkerRegistration = registration;
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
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

export async function subscribeToPushNotifications() {
  return subscribeWithRegistration(serviceWorkerRegistration);
}

export async function unsubscribeFromPushNotifications() {
  return unsubscribeWithRegistration(serviceWorkerRegistration);
}

export function setupInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.dispatchEvent(new CustomEvent('pwa-install-available'));
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
  });
}

export async function showInstallPrompt() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null;
  return outcome === 'accepted';
}

export function isAppInstalled() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.includes('android-app://')
  );
}

export async function initializePWA(options = {}) {
  await registerServiceWorker();
  setupInstallPrompt();
  if (options.isAuthenticated && Notification.permission === 'granted') {
    setTimeout(() => subscribeToPushNotifications(), 2000);
  }
}

export default {
  registerServiceWorker,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  setupInstallPrompt,
  showInstallPrompt,
  isAppInstalled,
  initializePWA,
};
