import { Download } from 'lucide-react';

const downloadCsv = (filename, headers, rows) => {
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
};

export default function ReportsTabTable({ title, headers, rows, emptyText, csvFilename, summaryItems = [] }) {
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                    <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">{title}</h3>
                    {summaryItems.map(({ label, value, color = 'text-slate-900' }) => (
                        <div key={label} className="text-xs">
                            <span className="text-slate-500 font-medium">{label}: </span>
                            <span className={`font-black ${color}`}>{value}</span>
                        </div>
                    ))}
                </div>
                <button
                    type="button"
                    onClick={() => downloadCsv(csvFilename, headers, rows)}
                    disabled={rows.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-40"
                >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-xs">
                    <thead className="bg-slate-50">
                        <tr>
                            {headers.map((h) => (
                                <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={headers.length} className="px-4 py-10 text-center text-slate-400">
                                    {emptyText}
                                </td>
                            </tr>
                        ) : (
                            rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-slate-50/70 transition-colors">
                                    {row.map((cell, cIdx) => (
                                        <td key={cIdx} className="px-3.5 py-2.5 whitespace-nowrap text-slate-700 font-medium">
                                            {cell}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
