import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, DollarSign } from 'lucide-react';

export default function FinancialSummarySection({ summary, formatCurrency, exportUrl }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                        <DollarSign className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Financial Summary</h2>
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-lg bg-white border border-slate-300">
                    <p className="text-sm font-bold text-slate-700 mb-1">Total Income</p>
                    <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-600">{formatCurrency(summary.total_income)}</p>
                </div>
                <div className="p-4 rounded-lg bg-white border border-slate-300">
                    <p className="text-sm font-bold text-slate-700 mb-1">Total Expenses</p>
                    <p className="text-base sm:text-xl lg:text-2xl font-bold text-red-600">{formatCurrency(summary.total_expenses)}</p>
                </div>
                <div className={`p-4 rounded-lg bg-white border ${(summary.net_profit || 0) >= 0 ? 'border-green-300' : 'border-red-300'}`}>
                    <p className="text-sm font-bold text-slate-700 mb-1">Net Profit</p>
                    <p className={`text-2xl font-bold ${(summary.net_profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(summary.net_profit)}
                    </p>
                </div>
            </div>

            {summary.daily_income && summary.daily_income.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Daily Income Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={summary.daily_income}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} />
                            <XAxis dataKey="date" stroke="#1e293b" style={{ fontSize: '12px', fontWeight: 500 }} tick={{ fill: '#1e293b' }} />
                            <YAxis
                                stroke="#1e293b"
                                style={{ fontSize: '12px', fontWeight: 500 }}
                                tick={{ fill: '#1e293b' }}
                                tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v.toString()}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    border: '1px solid rgba(148, 163, 184, 0.3)',
                                    borderRadius: '8px',
                                    backdropFilter: 'blur(10px)',
                                    color: '#1e293b',
                                }}
                                labelStyle={{ color: '#1e293b', fontWeight: 600 }}
                                formatter={(value) => formatCurrency(value)}
                            />
                            <Line type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}
