import axios from 'axios';

export async function requestNotificationPermission() {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }
    return false;
}

export async function getFcmVapidKey() {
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

function getDeviceType() {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    if (/android/i.test(userAgent)) return 'android';
    if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) return 'ios';
    return 'web';
}

function getDeviceInfo() {
    return JSON.stringify({
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
    });
}

export async function saveTokenToBackend(token) {
    try {
        await axios.post('/api/fcm/token', {
            device_token: token,
            device_type: getDeviceType(),
            device_info: getDeviceInfo(),
        }, {
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
            },
        });
    } catch (error) {
        console.error('Failed to save FCM token:', error);
    }
}

export async function deleteFcmToken(token) {
    try {
        await axios.delete('/api/fcm/token', {
            data: { device_token: token },
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
            },
        });
        return true;
    } catch (error) {
        console.error('Failed to delete FCM token:', error);
        return false;
    }
}
