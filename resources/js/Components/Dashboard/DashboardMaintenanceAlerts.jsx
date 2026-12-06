import { AlertTriangle, Circle, Eye } from 'lucide-react';

export default function DashboardMaintenanceAlerts({ expiringVehicles, onSelectAlert }) {
    if (!expiringVehicles || expiringVehicles.length === 0) {
        return null;
    }

    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                        <AlertTriangle className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h2 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Maintenance Alerts</h2>
                        <p className="text-[10px] sm:text-xs text-slate-700">Expiring within 14 days</p>
                    </div>
                </div>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
                {expiringVehicles
                    .filter((item) => item?.expiry_info?.length > 0)
                    .map((item, index) => {
                        const expiry = item.expiry_info[0];
                        const days = expiry?.days_until_expiry || 0;
                        const statusColor =
                            days <= 1 ? 'text-red-600' : days <= 3 ? 'text-orange-600' : days <= 7 ? 'text-yellow-600' : 'text-blue-600';
                        const fillClass =
                            days <= 1 ? 'fill-red-600' : days <= 3 ? 'fill-orange-600' : days <= 7 ? 'fill-yellow-600' : 'fill-blue-600';

                        return (
                            <div
                                key={`${item.vehicle?.id || index}`}
                                className="flex items-center justify-between py-2 px-3 rounded-lg bg-white hover:bg-white/60 border border-slate-300 transition-all"
                            >
                                <div className="flex items-center space-x-2 flex-1 min-w-0">
                                    <div className={statusColor}>
                                        <Circle className={`w-2 h-2 ${fillClass}`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-slate-900 truncate">{item.vehicle?.vehicle_number || 'N/A'}</p>
                                        <p className="text-xs text-slate-700 truncate">{expiry?.label || 'Unknown'}</p>
                                    </div>
                                </div>
                                <div className="ml-2 flex items-center space-x-2">
                                    <span className={`text-xs font-bold ${statusColor}`}>{days}d</span>
                                    <button
                                        onClick={() => onSelectAlert(item)}
                                        className="p-1 rounded hover:bg-white/60 transition-all"
                                        title="View Details"
                                    >
                                        <Eye className="w-4 h-4 text-slate-900" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
            </div>
        </div>
    );
}
