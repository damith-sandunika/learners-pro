// Firebase Configuration
// This will be populated from environment variables or backend

export const getFirebaseConfig = async () => {
    try {
        // Fetch Firebase config from backend
        const response = await fetch('/api/firebase/config');
        if (response.ok) {
            const config = await response.json();
            return config;
        }
    } catch (error) {
        console.error('Failed to fetch Firebase config:', error);
    }

    // Fallback to environment variables if backend endpoint doesn't exist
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

