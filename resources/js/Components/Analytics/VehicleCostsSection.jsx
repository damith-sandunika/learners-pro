import { Download, Car } from 'lucide-react';

export default function VehicleCostsSection({ vehicleCosts, formatCurrency, exportUrl }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                        <Car className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Vehicle Costs Breakdown</h2>
                </div>
                <a
                    href={exportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl"
                >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                </a>
            </div>

            {vehicleCosts && vehicleCosts.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-slate-200">
                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Vehicle Number</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Model</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Fuel Costs</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Maintenance Costs</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Total Costs</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {vehicleCosts.map((v) => (
                                <tr key={v.vehicle_id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-4 py-3 text-sm font-bold text-slate-900">{v.vehicle_number}</td>
                                    <td className="px-4 py-3 text-sm text-slate-900">{v.vehicle_model}</td>
                                    <td className="px-4 py-3 text-sm text-slate-900 text-right">{formatCurrency(v.fuel_costs)}</td>
                                    <td className="px-4 py-3 text-sm text-slate-900 text-right">{formatCurrency(v.maintenance_costs)}</td>
                                    <td className="px-4 py-3 text-sm font-bold text-slate-900 text-right">{formatCurrency(v.total_costs)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-8">
                    <Car className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-600">No vehicle costs data available for the selected period</p>
                </div>
            )}
        </div>
    );
}
