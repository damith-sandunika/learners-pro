/**
 * Vehicle Alert Detail Modal
 * 
 * Modal for displaying detailed vehicle maintenance alert information.
 * 
 * @package Resources\JS\Components
 */

import { X, Car, Calendar, AlertTriangle } from 'lucide-react';
import { Link } from '@inertiajs/react';

export default function VehicleAlertDetailModal({ isOpen, onClose, alert }) {
    if (!isOpen || !alert) return null;

    const vehicle = alert.vehicle;
    const expiry = alert.expiry_info?.[0]; // Show first expiry if multiple

    const getStatusColor = (days) => {
        if (days <= 1) return 'text-red-600 bg-red-100 border-red-300';
        if (days <= 3) return 'text-orange-600 bg-orange-100 border-orange-300';
        if (days <= 7) return 'text-yellow-600 bg-yellow-100 border-yellow-300';
        return 'text-blue-600 bg-blue-100 border-blue-300';
    };

    const getStatusText = (days) => {
        if (days <= 1) return 'Urgent';
        if (days <= 3) return 'Warning';
        if (days <= 7) return 'Notice';
        return 'Info';
    };

    const days = expiry?.days_until_expiry || 0;
    const statusColor = getStatusColor(days);
    const statusText = getStatusText(days);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-300 shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-300 bg-white/60 backdrop-blur-xl rounded-t-2xl">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-orange-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">Vehicle Maintenance Alert</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/50 transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-900" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Vehicle Photo */}
                    {vehicle?.vehicle_photo && (
                        <div className="mb-6">
                            <img
                                src={`/storage/${vehicle.vehicle_photo}`}
                                alt={vehicle.vehicle_number}
                                className="w-full h-64 object-cover rounded-lg border border-slate-300 shadow-lg"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                }}
                            />
                        </div>
                    )}

                    {/* Vehicle Details */}
                    <div className="space-y-4">
                        {/* Vehicle Number & Model */}
                        <div className="p-4 rounded-lg bg-white/60 backdrop-blur-xl border border-slate-300">
                            <div className="flex items-center space-x-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                                    <Car className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">{vehicle?.vehicle_number || 'N/A'}</h3>
                                    <p className="text-sm text-slate-700">{vehicle?.model || 'N/A'}</p>
                                </div>
                            </div>
                            {vehicle?.branch && (
                                <p className="text-sm text-slate-700 mt-2">
                                    <span className="font-semibold text-slate-900">Branch:</span> {vehicle.branch.name}
                                </p>
                            )}
                            <div className="mt-3">
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${statusColor}`}>
                                    Status: {statusText}
                                </span>
                            </div>
                        </div>

                        {/* Alert Details */}
                        {expiry && (
                            <div className="p-4 rounded-lg bg-white/60 backdrop-blur-xl border border-slate-300">
                                <div className="flex items-center space-x-2 mb-3">
                                    <Calendar className="w-5 h-5 text-slate-900" />
                                    <h3 className="text-lg font-bold text-slate-900">Alert Details</h3>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-slate-900">
                                        <span className="font-bold">Document Type:</span> {expiry.label || 'Unknown'}
                                    </p>
                                    <p className="text-sm text-slate-900">
                                        <span className="font-bold">Days Remaining:</span> {days} day{days !== 1 ? 's' : ''}
                                    </p>
                                    {expiry.expiry_date && (
                                        <p className="text-sm text-slate-900">
                                            <span className="font-bold">Expiry Date:</span> {new Date(expiry.expiry_date).toLocaleDateString()}
                                        </p>
                                    )}
                                    <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                                        <p className="text-sm font-bold text-slate-900">
                                            {days <= 1 
                                                ? `Urgent: Your ${expiry.label} expires in ${days} day! Please renew it immediately.`
                                                : days <= 3
                                                ? `Warning: Your ${expiry.label} expires in ${days} days. Please renew it soon.`
                                                : days <= 7
                                                ? `Notice: Your ${expiry.label} expires in ${days} days. Please plan for renewal.`
                                                : `Your ${expiry.label} expires in ${days} days.`
                                            }
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Action Button */}
                        <div className="flex items-center justify-end pt-4 border-t border-slate-300">
                            <Link
                                href={vehicle?.id ? route('vehicles.show', vehicle.id) : '#'}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-xl"
                            >
                                View Vehicle Details
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

