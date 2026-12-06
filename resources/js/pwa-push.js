export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
}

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

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

function serializeSubscription(subscription) {
  const p256dh = subscription.getKey && subscription.getKey('p256dh');
  const auth = subscription.getKey && subscription.getKey('auth');
  return {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: p256dh ? btoa(String.fromCharCode.apply(null, new Uint8Array(p256dh))) : '',
      auth: auth ? btoa(String.fromCharCode.apply(null, new Uint8Array(auth))) : '',
    },
  };
}

async function saveSubscriptionToBackend(subscription) {
  try {
    const payload = { subscription: serializeSubscription(subscription) };
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const response = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-CSRF-TOKEN': csrfToken,
        'X-XSRF-TOKEN': csrfToken,
      },
      body: JSON.stringify(payload),
      credentials: 'same-origin',
    });
    if (!response.ok) {
      if (response.status === 401) return false;
      throw new Error('Failed to save subscription');
    }
    return true;
  } catch (error) {
    console.error('Failed to save subscription:', error);
    return false;
  }
}

export async function subscribeWithRegistration(registration) {
  if (!registration) return null;
  try {
    const permission = await requestNotificationPermission();
    if (!permission) return null;
    const vapidKey = await getVapidKey();
    if (!vapidKey) return null;
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidKey),
    });
    await saveSubscriptionToBackend(subscription);
    return subscription;
  } catch (error) {
    console.error('Push subscription failed:', error);
    return null;
  }
}

export async function unsubscribeWithRegistration(registration) {
  if (!registration) return false;
  try {
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return false;
    await subscription.unsubscribe();
    await fetch('/api/push/unsubscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
      },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
    return true;
  } catch (error) {
    console.error('Unsubscribe failed:', error);
    return false;
  }
}
