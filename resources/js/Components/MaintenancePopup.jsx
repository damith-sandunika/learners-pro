import React, { useState, useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';

export default function MaintenancePopup({ alerts = [] }) {
    const [currentAlertIndex, setCurrentAlertIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (!alerts || alerts.length === 0) {
            setIsVisible(false);
            return;
        }

        // Check localStorage to see if alerts were dismissed today
        const dismissedKey = 'maintenance_alerts_dismissed';
        const dismissedData = localStorage.getItem(dismissedKey);
        
        if (dismissedData) {
            try {
                const parsed = JSON.parse(dismissedData);
                const today = new Date().toDateString();
                
                // Check if dismissed today
                if (parsed.date === today && Array.isArray(parsed.vehicleIds)) {
                    // Filter out dismissed alerts
                    const remainingAlerts = alerts.filter(
                        alert => !parsed.vehicleIds.includes(alert.vehicle_id) || 
                                 !parsed.documentTypes?.includes(alert.document_type_key)
                    );
                    
                    if (remainingAlerts.length === 0) {
                        setIsVisible(false);
                        return;
                    }
                }
            } catch (e) {
                // Invalid data in localStorage, continue to show alerts
            }
        }

        setIsVisible(true);
        setCurrentAlertIndex(0);
    }, [alerts]);

    const handleDismiss = () => {
        if (!alerts || alerts.length === 0) return;

        // Get current alert
        const currentAlert = alerts[currentAlertIndex];
        
        // Store dismissal in localStorage
        const dismissedKey = 'maintenance_alerts_dismissed';
        const today = new Date().toDateString();
        
        let dismissedData = {
            date: today,
            vehicleIds: [],
            documentTypes: [],
        };
        
        try {
            const existing = localStorage.getItem(dismissedKey);
            if (existing) {
                const parsed = JSON.parse(existing);
                if (parsed.date === today) {
                    dismissedData = parsed;
                }
            }
        } catch (e) {
            // Ignore parse errors
        }

        // Add current alert to dismissed list
        if (!dismissedData.vehicleIds.includes(currentAlert.vehicle_id)) {
            dismissedData.vehicleIds.push(currentAlert.vehicle_id);
        }
        if (!dismissedData.documentTypes.includes(currentAlert.document_type_key)) {
            dismissedData.documentTypes.push(currentAlert.document_type_key);
        }

        localStorage.setItem(dismissedKey, JSON.stringify(dismissedData));

        // Move to next alert or hide
        if (currentAlertIndex < alerts.length - 1) {
            setCurrentAlertIndex(currentAlertIndex + 1);
        } else {
            setIsVisible(false);
        }
    };

    if (!isVisible || !alerts || alerts.length === 0 || !alerts[currentAlertIndex]) {
        return null;
    }

    const alert = alerts[currentAlertIndex];
    const vehiclePhotoUrl = alert.vehicle_photo 
        ? `/storage/${alert.vehicle_photo}` 
        : null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <div className="relative bg-white/70 backdrop-blur-2xl border-2 border-white/40 rounded-[2rem] shadow-2xl max-w-lg w-full p-8 transform transition-all duration-300 scale-100">
                {/* Close Button */}
                <button
                    onClick={handleDismiss}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/60 transition-colors"
                    aria-label="Close"
                >
                    <X className="w-5 h-5 text-slate-900" />
                </button>

                {/* Alert Icon */}
                <div className="flex justify-center mb-4">
                    <div className="p-4 bg-yellow-100 rounded-full">
                        <AlertTriangle className="w-12 h-12 text-yellow-700" />
                    </div>
                </div>

                {/* Heading */}
                <h2 className="text-2xl font-bold text-slate-900 text-center mb-6">
                    ⚠️ Urgent Maintenance Alert
                </h2>

                {/* Vehicle Photo */}
                {vehiclePhotoUrl && (
                    <div className="mb-6 flex justify-center">
                        <img
                            src={vehiclePhotoUrl}
                            alt={`${alert.vehicle_number}`}
                            className="w-48 h-32 object-cover rounded-xl border-4 border-slate-300 shadow-lg"
                            onError={(e) => {
                                e.target.style.display = 'none';
                            }}
                        />
                    </div>
                )}

                {/* Vehicle Info */}
                <div className="mb-6 text-center">
                    <p className="text-xl font-bold text-slate-900 mb-2">
                        {alert.vehicle_number}
                    </p>
                    {alert.model && (
                        <p className="text-lg font-semibold text-slate-700">
                            {alert.model}
                        </p>
                    )}
                </div>

                {/* Alert Message */}
                <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-xl">
                    <p className="text-base font-bold text-slate-900 text-center">
                        The <span className="text-yellow-700">{alert.document_type}</span> for this vehicle expires in{' '}
                        <span className="text-red-600 font-extrabold text-lg">
                            {alert.days_until_expiry} {alert.days_until_expiry === 1 ? 'day' : 'days'}
                        </span>.
                    </p>
                    <p className="text-sm font-semibold text-slate-700 text-center mt-2">
                        Expiry Date: {new Date(alert.expiry_date).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })}
                    </p>
                    <p className="text-base font-bold text-red-700 text-center mt-3">
                        Please take action immediately.
                    </p>
                </div>

                {/* Alert Counter (if multiple alerts) */}
                {alerts.length > 1 && (
                    <div className="mb-4 text-center">
                        <p className="text-sm font-semibold text-slate-700">
                            Alert {currentAlertIndex + 1} of {alerts.length}
                        </p>
                    </div>
                )}

                {/* Got it Button */}
                <div className="flex justify-center">
                    <button
                        onClick={handleDismiss}
                        className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                        Got it
                    </button>
                </div>
            </div>
        </div>
    );
}

