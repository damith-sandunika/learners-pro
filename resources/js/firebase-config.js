// Firebase Configuration
// This will be populated from environment variables or backend

export const getFirebaseConfig = async () => {
    try {
        const response = await fetch('/api/firebase/config');
        if (!response.ok) return fallbackConfig();
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) return fallbackConfig();
        const text = await response.text();
        if (!text || text.trim().startsWith('<')) return fallbackConfig();
        const config = JSON.parse(text);
        return config && (config.apiKey || config.projectId) ? config : fallbackConfig();
    } catch {
        return fallbackConfig();
    }
};

function fallbackConfig() {
    return {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
        measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
    };
};

