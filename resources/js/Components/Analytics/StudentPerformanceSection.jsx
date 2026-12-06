import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, GraduationCap } from 'lucide-react';

export default function StudentPerformanceSection({ performance, exportUrl }) {
    const pieData = [
        { name: 'Passed', value: performance.passed || 0, color: '#10b981' },
        { name: 'Failed', value: performance.failed || 0, color: '#ef4444' },
    ];

    const stats = [
        { label: 'Total Exams', value: performance.total_exams, border: 'border-slate-300', text: 'text-slate-900' },
        { label: 'Passed', value: performance.passed, border: 'border-green-300', text: 'text-green-600' },
        { label: 'Failed', value: performance.failed, border: 'border-red-300', text: 'text-red-600' },
        { label: 'Pass Rate', value: `${performance.pass_rate}%`, border: 'border-blue-300', text: 'text-blue-600' },
    ];

    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                        <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Student Performance</h2>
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    {stats.map((s) => (
                        <div key={s.label} className={`p-4 rounded-lg bg-white border ${s.border}`}>
                            <p className="text-sm font-bold text-slate-700 mb-2">{s.label}</p>
                            <p className={`text-lg sm:text-2xl lg:text-3xl font-bold ${s.text}`}>{s.value}</p>
                        </div>
                    ))}
                </div>

                {pieData.some(item => item.value > 0) && (
                    <div>
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Exam Results Distribution</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                        border: '1px solid rgba(148, 163, 184, 0.3)',
                                        borderRadius: '8px',
                                        backdropFilter: 'blur(10px)',
                                        color: '#1e293b',
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {performance.by_instructor && performance.by_instructor.length > 0 && (
                    <div className="md:col-span-2">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Performance by Instructor</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-slate-200">
                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Instructor</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Total Exams</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Passed</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Failed</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Pass Rate</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {performance.by_instructor.map((inst) => (
                                        <tr key={inst.instructor_id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900">{inst.instructor_name}</td>
                                            <td className="px-4 py-3 text-sm text-slate-900 text-right">{inst.total_exams}</td>
                                            <td className="px-4 py-3 text-sm text-green-600 font-bold text-right">{inst.passed}</td>
                                            <td className="px-4 py-3 text-sm text-red-600 font-bold text-right">{inst.failed}</td>
                                            <td className="px-4 py-3 text-sm text-slate-900 font-bold text-right">{inst.pass_rate}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
