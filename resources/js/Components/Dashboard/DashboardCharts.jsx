import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Loader2 } from 'lucide-react';

const RANGES = [
    { value: 'today', label: '1D' },
    { value: 'last_week', label: '7D' },
    { value: 'last_month', label: '1M' },
    { value: 'last_6_months', label: '6M' },
    { value: 'last_year', label: '1Y' },
];

const getXAxisKey = (range) => (['last_6_months', 'last_year'].includes(range) ? 'monthShort' : 'label');

export default function DashboardCharts({
    revenueChartData,
    displayEnrollmentData,
    revenueTimeRange,
    enrollmentTimeRange,
    isLoadingRevenue,
    isLoadingEnrollment,
    onRevenueRangeChange,
    onEnrollmentRangeChange,
    formatCurrency,
}) {
    const revAngled = revenueTimeRange === 'last_month' || revenueTimeRange === 'last_year';
    const enrAngled = enrollmentTimeRange === 'last_month' || enrollmentTimeRange === 'last_year';

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Revenue Chart</h2>
                    <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 shadow-inner min-w-max">
                        {RANGES.map((range) => (
                            <button
                                key={range.value}
                                onClick={() => onRevenueRangeChange({ target: { value: range.value } })}
                                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 ${
                                    revenueTimeRange === range.value ? 'bg-white text-indigo-600 shadow-md scale-105' : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                {range.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className={`relative transition-opacity duration-300 ${isLoadingRevenue ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                    {isLoadingRevenue && (
                        <div className="absolute inset-0 flex items-center justify-center z-10">
                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                        </div>
                    )}
                    <ResponsiveContainer width="100%" height={350}>
                        <AreaChart data={revenueChartData || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                                dataKey={getXAxisKey(revenueTimeRange)}
                                stroke="#64748b"
                                style={{ fontSize: '12px', fontWeight: 500 }}
                                tick={{ fill: '#64748b' }}
                                tickLine={false}
                                axisLine={false}
                                angle={revAngled ? -45 : 0}
                                textAnchor={revAngled ? 'end' : 'middle'}
                                height={revAngled ? 80 : 30}
                                dy={10}
                            />
                            <YAxis
                                stroke="#64748b"
                                style={{ fontSize: '12px', fontWeight: 500 }}
                                tick={{ fill: '#64748b' }}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : `${v}`)}
                                dx={-10}
                            />
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                            <Legend wrapperStyle={{ paddingTop: '20px', fontWeight: 600 }} iconType="circle" />
                            <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Student Enrollments</h2>
                    <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 shadow-inner min-w-max">
                        {RANGES.map((range) => (
                            <button
                                key={range.value}
                                onClick={() => onEnrollmentRangeChange({ target: { value: range.value } })}
                                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 ${
                                    enrollmentTimeRange === range.value ? 'bg-white text-emerald-600 shadow-md scale-105' : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                {range.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className={`relative transition-opacity duration-300 ${isLoadingEnrollment ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                    {isLoadingEnrollment && (
                        <div className="absolute inset-0 flex items-center justify-center z-10">
                            <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
                        </div>
                    )}
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={displayEnrollmentData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barSize={32}>
                            <defs>
                                <linearGradient id="colorEnrollments" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#10b981" />
                                    <stop offset="100%" stopColor="#059669" />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                                dataKey={getXAxisKey(enrollmentTimeRange)}
                                stroke="#64748b"
                                style={{ fontSize: '12px', fontWeight: 500 }}
                                tick={{ fill: '#64748b' }}
                                tickLine={false}
                                axisLine={false}
                                angle={enrAngled ? -45 : 0}
                                textAnchor={enrAngled ? 'end' : 'middle'}
                                height={enrAngled ? 80 : 30}
                                dy={10}
                            />
                            <YAxis stroke="#64748b" style={{ fontSize: '12px', fontWeight: 500 }} tick={{ fill: '#64748b' }} tickLine={false} axisLine={false} dx={-10} />
                            <Tooltip cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }} />
                            <Legend wrapperStyle={{ paddingTop: '20px', fontWeight: 600 }} iconType="circle" />
                            <Bar dataKey="enrollments" fill="url(#colorEnrollments)" radius={[6, 6, 0, 0]} name="Enrollments" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
