import { FileText } from 'lucide-react';

export default function DsrPreviewTable({ selectedReport, previewDataState, previewData }) {
    const isDsr03 = selectedReport === 'dsr-03';
    const isDsr04 = selectedReport === 'dsr-04';
    const isDsr05 = selectedReport === 'dsr-05';

    if (isDsr03 && previewDataState?.sessions?.length > 0) {
        return (
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-300">
                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                        Preview Data ({previewDataState?.total_count || previewDataState.sessions.length} attendance records)
                    </h3>
                    <p className="text-sm font-bold text-slate-900 mt-1">Showing preview (max 15 records). Download PDF for full report.</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-200/50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Index Number</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Student Name</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {previewDataState.sessions.map((s, idx) => (
                                <tr key={idx}>
                                    <td className="px-4 py-3 text-sm font-bold text-slate-900">{s?.date ?? '-'}</td>
                                    <td className="px-4 py-3 text-sm font-bold text-slate-900">{s?.index_number ?? '-'}</td>
                                    <td className="px-4 py-3 text-sm font-bold text-slate-900">{s?.student_name ?? '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    if (!isDsr03 && previewDataState?.students?.length > 0) {
        return (
            <>
                {isDsr04 && previewDataState?.summary && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Summary Statistics</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                                <div className="text-sm font-semibold text-slate-700 mb-1">Passed Students</div>
                                <div className="text-xl font-bold text-green-700">
                                    {previewDataState.summary?.pass_count ?? 0} ({previewDataState.summary?.pass_percentage?.toFixed(2) ?? '0.00'}%)
                                </div>
                            </div>
                            <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                <div className="text-sm font-semibold text-slate-700 mb-1">Failed Students</div>
                                <div className="text-xl font-bold text-red-700">
                                    {previewDataState.summary?.fail_count ?? 0} ({previewDataState.summary?.fail_percentage?.toFixed(2) ?? '0.00'}%)
                                </div>
                            </div>
                            <div className="p-4 bg-indigo-50 border-2 border-indigo-300 rounded-lg">
                                <div className="text-sm font-semibold text-slate-700 mb-1">Total Candidates</div>
                                <div className="text-xl font-bold text-indigo-700">{previewDataState.summary?.total_candidates ?? 0}</div>
                            </div>
                        </div>
                    </div>
                )}

                {isDsr05 && Array.isArray(previewDataState?.summary) && previewDataState.summary.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 mb-6">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Summary Statistics by Category</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-200/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Code</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-green-700 uppercase">Pass Count</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-green-700 uppercase">Pass %</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-red-700 uppercase">Fail Count</th>
                                        <th className="px-4 py-3 text-center text-xs font-bold text-red-700 uppercase">Fail %</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {previewDataState.summary.map((cat, idx) => (
                                        <tr key={idx}>
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900">{cat?.category_code ?? '-'}</td>
                                            <td className="px-4 py-3 text-sm font-bold text-green-700 text-center">{cat?.pass_count ?? 0}</td>
                                            <td className="px-4 py-3 text-sm font-bold text-green-700 text-center">{cat?.pass_percentage?.toFixed(2) ?? '0.00'}%</td>
                                            <td className="px-4 py-3 text-sm font-bold text-red-700 text-center">{cat?.fail_count ?? 0}</td>
                                            <td className="px-4 py-3 text-sm font-bold text-red-700 text-center">{cat?.fail_percentage?.toFixed(2) ?? '0.00'}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                            Preview Data ({previewDataState.students.length} records)
                        </h3>
                        <p className="text-sm font-semibold text-slate-700 mt-1">Showing preview (max 15 records). Download PDF for full report.</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50">
                                {isDsr04 ? (
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Index #</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Full Name</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Result</th>
                                    </tr>
                                ) : isDsr05 ? (
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Index #</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Name</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Passed</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Failed</th>
                                    </tr>
                                ) : (
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Index #</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Student Info</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Category</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Exam Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Trial Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Result</th>
                                    </tr>
                                )}
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {previewDataState.students.map((st, idx) => (
                                    <tr key={idx}>
                                        {isDsr04 ? (
                                            <>
                                                <td className="px-4 py-3 text-sm font-bold">{st?.index_number ?? '-'}</td>
                                                <td className="px-4 py-3 text-sm font-bold">{st?.full_name ?? '-'}</td>
                                                <td className="px-4 py-3 text-sm font-bold">{st?.result ?? '-'}</td>
                                            </>
                                        ) : isDsr05 ? (
                                            <>
                                                <td className="px-4 py-3 text-sm font-bold">{st.index_number}</td>
                                                <td className="px-4 py-3 text-sm font-bold">{st.name}</td>
                                                <td className="px-4 py-3 text-sm font-bold text-green-700">{st.passed_categories || '-'}</td>
                                                <td className="px-4 py-3 text-sm font-bold text-red-700">{st.failed_categories || '-'}</td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="px-4 py-3 text-sm font-bold">{st.registration_date ?? st.date ?? '-'}</td>
                                                <td className="px-4 py-3 text-sm font-bold">{st.index_number ?? '-'}</td>
                                                <td className="px-4 py-3 text-sm">
                                                    <div className="font-bold">{st.full_name ?? '-'}</div>
                                                    <div className="text-xs text-slate-600">NIC: {st.nic ?? '-'}</div>
                                                </td>
                                                <td className="px-4 py-3 text-sm font-bold">{st.vehicle_categories ?? '-'}</td>
                                                <td className="px-4 py-3 text-sm font-bold">{st.exam_date ?? '-'}</td>
                                                <td className="px-4 py-3 text-sm font-bold">{st.trial_date ?? '-'}</td>
                                                <td className="px-4 py-3 text-sm font-bold">{st.final_status ?? '-'}</td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </>
        );
    }

    if (previewData && ((isDsr03 && !previewData.sessions?.length) || (!isDsr03 && !previewData.students?.length))) {
        return (
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 text-center">
                <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                <p className="text-lg font-bold text-slate-900">No data found</p>
                <p className="text-sm font-semibold text-slate-700 mt-2">Try adjusting your filters.</p>
            </div>
        );
    }

    return null;
}
