import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Building2, Calendar, Download, Search } from 'lucide-react';
import DsrPreviewTable from '@/Components/DSRReports/DsrPreviewTable';

const DSR_META = {
    'dsr-01': { title: 'DSR Report - 01', description: 'Student Registration & Training Report' },
    'dsr-02': { title: 'DSR Report - 02', description: 'Individual Training Log (Theory & Practical)' },
    'dsr-03': { title: 'DSR Report - 03', description: 'Training Attendance Report' },
    'dsr-04': { title: 'DSR Report - 04', description: 'Exam Performance Report' },
    'dsr-05': { title: 'DSR Report - 05', description: 'License Category Performance Report' },
};

export default function Index({ branches = null, filters: initialFilters = null, previewData = null }) {
    const user = usePage()?.props?.auth?.user || null;
    const safeFilters = initialFilters || { report_type: 'dsr-01', branch_id: null, date_from: '', date_to: '', exam_date: '', trial_date: '', index_number: '', nic: '' };
    const selectedReport = safeFilters.report_type || 'dsr-01';
    const meta = DSR_META[selectedReport] || DSR_META['dsr-01'];

    const [branchId, setBranchId] = useState(safeFilters.branch_id || '');
    const [dateFrom, setDateFrom] = useState(safeFilters.date_from || '');
    const [dateTo, setDateTo] = useState(safeFilters.date_to || '');
    const [examDate, setExamDate] = useState(safeFilters.exam_date || '');
    const [trialDate, setTrialDate] = useState(safeFilters.trial_date || '');
    const [indexNumber, setIndexNumber] = useState(safeFilters.index_number || '');
    const [nic, setNic] = useState(safeFilters.nic || '');
    const [loading, setLoading] = useState(false);
    const [previewDataState, setPreviewDataState] = useState(previewData);

    useEffect(() => {
        setPreviewDataState(previewData);
        setExamDate(safeFilters.exam_date || '');
        setTrialDate(safeFilters.trial_date || '');
        setDateFrom(safeFilters.date_from || '');
        setDateTo(safeFilters.date_to || '');
        setIndexNumber(safeFilters.index_number || '');
        setNic(safeFilters.nic || '');
    }, [selectedReport, previewData]);

    const isSaasAdmin = user?.is_saas_admin || false;
    const isDsr02 = selectedReport === 'dsr-02';
    const isDsr04 = selectedReport === 'dsr-04';
    const isDsr05 = selectedReport === 'dsr-05';

    const handlePreview = () => {
        const params = { branch_id: branchId || null };
        if (isDsr04) params.exam_date = examDate;
        else if (isDsr05) params.trial_date = trialDate;
        else if (isDsr02) {
            if (indexNumber) params.index_number = indexNumber;
            if (nic) params.nic = nic;
        } else {
            params.date_from = dateFrom;
            params.date_to = dateTo;
        }
        setLoading(true);
        router.get(route('dsr-reports.show', { type: selectedReport }), params, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setLoading(false),
            onSuccess: (page) => setPreviewDataState(page.props.previewData || null),
        });
    };

    const getPrintUrl = () => {
        const q = new URLSearchParams();
        if (branchId) q.append('branch_id', branchId);
        if (isDsr04) {
            if (!examDate) return null;
            q.append('exam_date', examDate);
        } else if (isDsr05) {
            if (!trialDate) return null;
            q.append('trial_date', trialDate);
        } else if (isDsr02) {
            if (!indexNumber && !nic) return null;
            if (indexNumber) q.append('index_number', indexNumber);
            if (nic) q.append('nic', nic);
        } else {
            if (!dateFrom && !dateTo) return null;
            if (dateFrom) q.append('date_from', dateFrom);
            if (dateTo) q.append('date_to', dateTo);
        }
        return `${route('dsr-reports.print', { type: selectedReport })}?${q.toString()}`;
    };

    const printUrl = getPrintUrl();
    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900';
    const labelCls = 'block text-[11px] font-bold text-slate-600 mb-1';

    const printAction = (
        <button
            type="button"
            onClick={() => printUrl && window.open(printUrl, '_blank')}
            disabled={!printUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs disabled:opacity-45"
        >
            <Download className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
        </button>
    );

    return (
        <AuthenticatedLayout pageTitle={meta.title} pageSubtitle={meta.description} headerActions={printAction}>
            <Head title={meta.title} />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-2.5 sm:p-4">
                    <div className={`grid grid-cols-6 gap-1.5 sm:gap-2.5 items-end ${isDsr04 || isDsr05 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}>
                        {(isSaasAdmin || user?.is_owner) && branches && (
                            <div className="col-span-2 sm:col-span-1">
                                <label className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1"><Building2 className="w-3.5 h-3.5 inline mr-1" />Branch</label>
                                <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={fieldCls}>
                                    <option value="">Branches</option>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                        )}
                        {isDsr04 ? (
                            <div>
                                <label className={labelCls}><Calendar className="w-3.5 h-3.5 inline mr-1" />Exam Date *</label>
                                <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className={fieldCls} />
                            </div>
                        ) : isDsr05 ? (
                            <div>
                                <label className={labelCls}><Calendar className="w-3.5 h-3.5 inline mr-1" />Trial Date *</label>
                                <input type="date" value={trialDate} onChange={(e) => setTrialDate(e.target.value)} className={fieldCls} />
                            </div>
                        ) : isDsr02 ? (
                            <>
                                <div>
                                    <label className={labelCls}>Index Number</label>
                                    <input type="text" value={indexNumber} onChange={(e) => setIndexNumber(e.target.value)} placeholder="Enter Index Number" className={fieldCls} />
                                </div>
                                <div>
                                    <label className={labelCls}>OR NIC Number</label>
                                    <input type="text" value={nic} onChange={(e) => setNic(e.target.value)} placeholder="Enter NIC Number" className={fieldCls} />
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <label className={labelCls}><Calendar className="w-3.5 h-3.5 inline mr-1" />From Date</label>
                                    <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={fieldCls} />
                                </div>
                                <div>
                                    <label className={labelCls}><Calendar className="w-3.5 h-3.5 inline mr-1" />To Date</label>
                                    <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={fieldCls} />
                                </div>
                            </>
                        )}

                        <div>
                            <button type="button" onClick={handlePreview} disabled={loading} className="w-full px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold disabled:opacity-50 inline-flex items-center justify-center gap-1.5">
                                <Search className="w-3.5 h-3.5" />
                                <span>{loading ? 'Loading...' : 'Preview Report'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-8 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-3" />
                        <p className="text-xs font-bold text-slate-700">Loading report data...</p>
                    </div>
                ) : (
                    <DsrPreviewTable selectedReport={selectedReport} previewDataState={previewDataState} previewData={previewData} />
                )}
            </div>
        </AuthenticatedLayout>
    );
}
