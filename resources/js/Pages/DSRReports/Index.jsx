/**
 * DSR Reports Hub Page
 * 
 * Provides access to DSR-01 through DSR-05 reports with filters and preview.
 * 
 * @package Resources\JS\Pages\DSRReports
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { FileText, Download, Search, Calendar, Building2 } from 'lucide-react';

export default function Index({ branches = null, filters: initialFilters = null, previewData = null }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;

    // Ensure safe defaults for filters
    const safeFilters = initialFilters || {
        report_type: 'dsr-01',
        branch_id: null,
        date_from: '',
        date_to: '',
        exam_date: '',
        trial_date: '',
        index_number: '',
        nic: '',
    };

    const [selectedReport, setSelectedReport] = useState(safeFilters.report_type || 'dsr-01');
    const [branchId, setBranchId] = useState(safeFilters.branch_id || '');
    const [dateFrom, setDateFrom] = useState(safeFilters.date_from || '');
    const [dateTo, setDateTo] = useState(safeFilters.date_to || '');
    const [examDate, setExamDate] = useState(safeFilters.exam_date || '');
    const [trialDate, setTrialDate] = useState(safeFilters.trial_date || '');
    const [indexNumber, setIndexNumber] = useState(safeFilters.index_number || '');
    const [nic, setNic] = useState(safeFilters.nic || '');
    const [loading, setLoading] = useState(false);
    const [previewDataState, setPreviewDataState] = useState(previewData);
    /** Params last sent with Search - use these for Print so print uses exact same filters as preview */
    const [lastSearchParams, setLastSearchParams] = useState(null);

    const isSuperAdmin = user?.is_super_admin || false;
    const isDsr03 = selectedReport === 'dsr-03';
    const isDsr04 = selectedReport === 'dsr-04';
    const isDsr05 = selectedReport === 'dsr-05';
    const isDsr02 = selectedReport === 'dsr-02';

    /**
     * Handle search/preview
     */
    const handlePreview = () => {
        // Validate required fields
        if (isDsr04 && !examDate) {
            alert('Please select an exam date for DSR-04 report.');
            return;
        }
        if (isDsr05 && !trialDate) {
            alert('Please select a trial date for DSR-05 report.');
            return;
        }
        if (isDsr02 && !indexNumber && !nic) {
            alert('Please enter either Index Number or NIC for DSR-02 report.');
            return;
        }
        if ((selectedReport === 'dsr-01' || isDsr03) && (!dateFrom || !dateTo)) {
            alert('Please select date range for this report.');
            return;
        }

        setLoading(true);
        const params = {
            report_type: selectedReport,
            branch_id: branchId || null,
        };

        if (isDsr04) {
            params.exam_date = examDate;
        } else if (isDsr05) {
            params.trial_date = trialDate;
        } else if (isDsr02) {
            if (indexNumber) params.index_number = indexNumber;
            if (nic) params.nic = nic;
        } else {
            params.date_from = dateFrom;
            params.date_to = dateTo;
        }

        setLastSearchParams(params);

        router.get(route('dsr-reports.index'), params, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
            onSuccess: (page) => {
                setPreviewDataState(page.props.previewData || null);
            },
        });
    };

    /**
     * Build query params for print/download. Use lastSearchParams when available (same filters as preview).
     * CRITICAL: Always include ALL active filters (branch_id, date_from, date_to, index_number, nic).
     */
    const buildPrintParams = (reportType) => {
        const useLast = lastSearchParams && lastSearchParams.report_type === reportType;
        const p = useLast ? lastSearchParams : {
            branch_id: branchId || null,
            date_from: dateFrom,
            date_to: dateTo,
            exam_date: examDate,
            trial_date: trialDate,
            index_number: indexNumber,
            nic,
        };
        const q = new URLSearchParams();
        // ALWAYS include branch_id if set (for all report types)
        if (p.branch_id) q.append('branch_id', String(p.branch_id));
        // Include report-specific filters
        if (reportType === 'dsr-04' && p.exam_date) q.append('exam_date', p.exam_date);
        else if (reportType === 'dsr-05' && p.trial_date) q.append('trial_date', p.trial_date);
        else if (reportType === 'dsr-02') {
            if (p.index_number) q.append('index_number', p.index_number);
            if (p.nic) q.append('nic', p.nic);
        } else {
            // DSR-01 and DSR-03: Always include date_from and date_to
            if (p.date_from) q.append('date_from', p.date_from);
            if (p.date_to) q.append('date_to', p.date_to);
            // Fix: Pass index_number and nic for DSR-01 too if provided
            if (reportType === 'dsr-01') {
                if (p.index_number) q.append('index_number', p.index_number);
                if (p.nic) q.append('nic', p.nic);
            }
        }
        return q;
    };

    const getPrintUrl = (reportType) => {
        if (reportType === 'dsr-04' && !examDate && !(lastSearchParams?.exam_date)) return null;
        if (reportType === 'dsr-05' && !trialDate && !(lastSearchParams?.trial_date)) return null;
        if (reportType === 'dsr-02' && !indexNumber && !nic && !(lastSearchParams?.index_number || lastSearchParams?.nic)) return null;
        if (reportType === 'dsr-03' && !dateFrom && !dateTo && !(lastSearchParams?.date_from && lastSearchParams?.date_to)) return null;
        if (reportType === 'dsr-01' && !dateFrom && !dateTo && !indexNumber && !nic && !(lastSearchParams?.date_from && lastSearchParams?.date_to || lastSearchParams?.index_number || lastSearchParams?.nic)) return null;

        const q = buildPrintParams(reportType);
        const base = route('dsr-reports.print', { type: reportType });
        const qs = q.toString();
        return qs ? `${base}?${qs}` : base;
    };

    /**
     * Open print view in new tab with current filters. Use window.open to ensure params are passed.
     */
    const handlePrint = (e) => {
        e?.preventDefault();
        const reportType = selectedReport;
        if (reportType === 'dsr-04' && !examDate && !(lastSearchParams?.exam_date)) {
            alert('Please select an exam date before printing DSR-04.');
            return;
        }
        if (reportType === 'dsr-05' && !trialDate && !(lastSearchParams?.trial_date)) {
            alert('Please select a trial date before printing DSR-05.');
            return;
        }
        if (reportType === 'dsr-02' && !indexNumber && !nic && !(lastSearchParams?.index_number || lastSearchParams?.nic)) {
            alert('Please enter either Index Number or NIC for DSR-02 report.');
            return;
        }
        if ((reportType === 'dsr-01' || reportType === 'dsr-03') && !(dateFrom && dateTo) && !(lastSearchParams?.date_from && lastSearchParams?.date_to)) {
            alert('Please select date range before printing.');
            return;
        }
        const url = getPrintUrl(reportType);
        if (!url) return;
        window.open(url, '_blank');
    };

    const dsrReports = [
        { id: 'dsr-01', label: 'DSR - 01', description: 'Student Registration & Training Report' },
        { id: 'dsr-02', label: 'DSR - 02: Individual Training Log', description: 'Individual Training Log' },
        { id: 'dsr-03', label: 'DSR - 03: Training Attendance Report', description: 'Training Attendance Report' },
        { id: 'dsr-04', label: 'DSR - 04', description: 'Exam Performance Report' },
        { id: 'dsr-05', label: 'DSR - 05', description: 'License Category Performance Report' },
    ];

    return (
        <AuthenticatedLayout
            
        >
            <Head title="DSR Reports" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">DSR Reports</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage DSR Reports</p>
                </div>
                </div>

            <div className="space-y-6">
                {/* DSR Report Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
                    {dsrReports.map((report) => (
                        <button
                            key={report.id}
                            onClick={() => {
                                setSelectedReport(report.id);
                                // Clear date fields when switching reports
                                if (report.id !== 'dsr-04') {
                                    setExamDate('');
                                }
                                if (report.id !== 'dsr-05') {
                                    setTrialDate('');
                                }
                                if (report.id !== 'dsr-02') {
                                    setIndexNumber('');
                                    setNic('');
                                }
                            }}
                            className={`p-6 rounded-2xl bg-white border border-slate-200 border-2 transition-all duration-200 shadow-sm hover:shadow-xl ${selectedReport === report.id
                                ? 'border-indigo-500 bg-indigo-50/60'
                                : 'border-white/40 hover:border-indigo-300'
                                }`}
                        >
                            <div className="flex flex-col items-center text-center space-y-2">
                                <FileText className={`w-10 h-10 ${selectedReport === report.id ? 'text-indigo-600' : 'text-slate-700'
                                    }`} />
                                <h3 className={`text-lg font-bold ${selectedReport === report.id ? 'text-indigo-900' : 'text-slate-900'
                                    }`}>
                                    {report.label}
                                </h3>
                                <p className="text-xs font-semibold text-slate-700">
                                    {report.description}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Filters Section */}
                {selectedReport && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Report Filters</h3>

                        <div className={`grid grid-cols-2 gap-2 sm:gap-4 mb-4 ${isDsr04 || isDsr05 ? 'md:grid-cols-3' : 'md:grid-cols-4'
                            }`}>
                            {/* Branch Filter (Super Admin Only) */}
                            {isSuperAdmin && branches && (
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <Building2 className="w-4 h-4 inline mr-1" />
                                        Branch
                                    </label>
                                    <select
                                        value={branchId}
                                        onChange={(e) => setBranchId(e.target.value)}
                                        className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="">All Branches</option>
                                        {branches && branches.map((branch) => (
                                            <option key={branch.id} value={branch.id}>
                                                {branch.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* DSR-04: Exam Date (Single Date) */}
                            {isDsr04 ? (
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <Calendar className="w-4 h-4 inline mr-1" />
                                        Exam Date <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={examDate}
                                        onChange={(e) => setExamDate(e.target.value)}
                                        required
                                        className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                            ) : isDsr05 ? (
                                /* DSR-05: Trial Date (Single Date) */
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <Calendar className="w-4 h-4 inline mr-1" />
                                        Trial Date <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={trialDate}
                                        onChange={(e) => setTrialDate(e.target.value)}
                                        required
                                        className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                            ) : isDsr02 ? (
                                /* DSR-02: Index Number or NIC */
                                <>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Index Number
                                        </label>
                                        <input
                                            type="text"
                                            value={indexNumber}
                                            onChange={(e) => setIndexNumber(e.target.value)}
                                            placeholder="Enter Index Number"
                                            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            OR NIC Number
                                        </label>
                                        <input
                                            type="text"
                                            value={nic}
                                            onChange={(e) => setNic(e.target.value)}
                                            placeholder="Enter NIC Number"
                                            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Date From */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            <Calendar className="w-4 h-4 inline mr-1" />
                                            From Date
                                        </label>
                                        <input
                                            type="date"
                                            value={dateFrom}
                                            onChange={(e) => setDateFrom(e.target.value)}
                                            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>

                                    {/* Date To */}
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            <Calendar className="w-4 h-4 inline mr-1" />
                                            To Date
                                        </label>
                                        <input
                                            type="date"
                                            value={dateTo}
                                            onChange={(e) => setDateTo(e.target.value)}
                                            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </div>
                                </>
                            )}

                            {/* Action Buttons */}
                            <div className="flex items-end space-x-2">
                                <button
                                    onClick={handlePreview}
                                    disabled={loading || (isDsr04 ? !examDate : isDsr05 ? !trialDate : isDsr02 ? (!indexNumber && !nic) : (!dateFrom || !dateTo))}
                                    className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                                >
                                    <Search className="w-4 h-4" />
                                    <span>{loading ? 'Loading...' : 'Preview'}</span>
                                </button>
                                {(() => {
                                    const canPrint = !!getPrintUrl(selectedReport);
                                    return (
                                        <button
                                            type="button"
                                            onClick={handlePrint}
                                            disabled={!canPrint}
                                            className={`flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-bold transition-all flex items-center justify-center space-x-2 ${!canPrint ? 'opacity-50 cursor-not-allowed' : 'hover:bg-green-700'}`}
                                        >
                                            <Download className="w-4 h-4" />
                                            <span>Print / PDF</span>
                                        </button>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Loading report data...</p>
                    </div>
                )}

                {/* DSR-03 Preview Data Table */}
                {!loading && isDsr03 && previewDataState && previewDataState.sessions && previewDataState.sessions.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-300">
                            <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Preview Data ({previewDataState?.total_count || previewDataState?.sessions?.length || 0} attendance records)</h3>
                            <p className="text-sm font-bold text-slate-900 mt-1">
                                Showing preview (max 20 records). Download PDF for full report.
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Index Number</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Student Name</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {previewDataState?.sessions?.map((session, index) => (
                                        <tr key={index} className="hover:bg-white/60 transition-colors">
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900">{session?.date ?? '-'}</td>
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900">{session?.index_number ?? '-'}</td>
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900">{session?.student_name ?? '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Preview Data Table */}
                {!loading && !isDsr03 && previewDataState && previewDataState.students && previewDataState.students.length > 0 && (
                    <>
                        {/* DSR-04 Summary Statistics */}
                        {isDsr04 && previewDataState?.summary && (
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Summary Statistics</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                                        <div className="text-sm font-semibold text-slate-700 mb-1">Passed Students</div>
                                        <div className="text-base sm:text-xl lg:text-2xl font-bold text-green-700">
                                            {previewDataState.summary?.pass_count ?? 0} ({previewDataState.summary?.pass_percentage?.toFixed(2) ?? '0.00'}%)
                                        </div>
                                    </div>
                                    <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                        <div className="text-sm font-semibold text-slate-700 mb-1">Failed Students</div>
                                        <div className="text-base sm:text-xl lg:text-2xl font-bold text-red-700">
                                            {previewDataState.summary?.fail_count ?? 0} ({previewDataState.summary?.fail_percentage?.toFixed(2) ?? '0.00'}%)
                                        </div>
                                    </div>
                                    <div className="p-4 bg-indigo-50 border-2 border-indigo-300 rounded-lg">
                                        <div className="text-sm font-semibold text-slate-700 mb-1">Total Candidates</div>
                                        <div className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">
                                            {previewDataState.summary?.total_candidates ?? 0}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* DSR-05 Summary Statistics by Category */}
                        {isDsr05 && previewDataState?.summary && Array.isArray(previewDataState.summary) && previewDataState.summary.length > 0 && (
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 mb-6">
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Summary Statistics by Category</h3>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Vehicle Category</th>
                                                <th colSpan="2" className="px-4 py-3 text-center text-xs font-bold text-white uppercase bg-green-600">Passed Students</th>
                                                <th colSpan="2" className="px-4 py-3 text-center text-xs font-bold text-white uppercase bg-red-600">Failed Students</th>
                                            </tr>
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Code</th>
                                                <th className="px-4 py-3 text-center text-xs font-bold text-slate-900 uppercase">Count</th>
                                                <th className="px-4 py-3 text-center text-xs font-bold text-slate-900 uppercase">%</th>
                                                <th className="px-4 py-3 text-center text-xs font-bold text-slate-900 uppercase">Count</th>
                                                <th className="px-4 py-3 text-center text-xs font-bold text-slate-900 uppercase">%</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-200">
                                            {previewDataState.summary.map((category, index) => (
                                                <tr key={index} className="hover:bg-white/60 transition-colors">
                                                    <td className="px-4 py-3 text-sm font-bold text-slate-900">{category?.category_code ?? '-'}</td>
                                                    <td className="px-4 py-3 text-sm font-bold text-green-700 text-center">{category?.pass_count ?? 0}</td>
                                                    <td className="px-4 py-3 text-sm font-bold text-green-700 text-center">{category?.pass_percentage?.toFixed(2) ?? '0.00'}%</td>
                                                    <td className="px-4 py-3 text-sm font-bold text-red-700 text-center">{category?.fail_count ?? 0}</td>
                                                    <td className="px-4 py-3 text-sm font-bold text-red-700 text-center">{category?.fail_percentage?.toFixed(2) ?? '0.00'}%</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Preview Table */}
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-white/40">
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Preview Data ({previewDataState?.students?.length ?? 0} records)</h3>
                                <p className="text-sm font-semibold text-slate-700 mt-1">
                                    {isDsr04 || isDsr05
                                        ? 'Showing preview (max 10 records). Download PDF for full report and summary statistics.'
                                        : 'Showing preview (max 10 records). Download PDF for full report.'
                                    }
                                </p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200">
                                    <thead className="bg-slate-200/50 backdrop-blur-sm">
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
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Passed Categories</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Failed Categories</th>
                                            </tr>
                                        ) : (
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Index #</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Student Info</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Birthday</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Category</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">BC #</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Exam Date</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Training Dates</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Trial Date</th>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Trial Result</th>
                                            </tr>
                                        )}
                                    </thead>
                                    <tbody className="bg-white divide-y divide-slate-200">
                                        {previewDataState?.students?.map((student, index) => (
                                            <tr key={index} className="hover:bg-white/60 transition-colors">
                                                {isDsr04 ? (
                                                    <>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student?.index_number ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student?.full_name ?? '-'}</td>
                                                        <td className="px-4 py-3">
                                                            {student?.result === 'Passed' ? (
                                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                                    Pass
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-800 border border-red-300">
                                                                    Fail
                                                                </span>
                                                            )}
                                                        </td>
                                                    </>
                                                ) : isDsr05 ? (
                                                    <>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.index_number}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.name}</td>
                                                        <td className="px-4 py-3">
                                                            {student.passed_categories ? (
                                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                                    {student.passed_categories}
                                                                </span>
                                                            ) : (
                                                                <span className="text-sm text-slate-500">-</span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            {student.failed_categories ? (
                                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-800 border border-red-300">
                                                                    {student.failed_categories}
                                                                </span>
                                                            ) : (
                                                                <span className="text-sm text-slate-500">-</span>
                                                            )}
                                                        </td>
                                                    </>
                                                ) : (
                                                    <>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.registration_date ?? student.date ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.index_number ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm text-slate-900">
                                                            <div>
                                                                <div className="font-bold">{student.full_name ?? student.student_info?.name ?? '-'}</div>
                                                                <div className="text-xs text-slate-700">{student.address ?? student.student_info?.address ?? '-'}</div>
                                                                <div className="text-xs text-slate-700">NIC: {student.id_number ?? student.student_info?.nic ?? '-'}</div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.birthday ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.vehicle_categories ?? student.vehicle_category ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.bc_number ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.exam_date ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.training_period ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.trial_date ?? '-'}</td>
                                                        <td className="px-4 py-3 text-sm font-bold text-slate-900">{student.final_status ?? student.trial_result ?? '-'}</td>
                                                    </>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {/* DSR-03 Empty State */}
                {isDsr03 && previewData && (!previewData.sessions || previewData.sessions.length === 0) && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 text-center">
                        <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">No attendance records found</p>
                        <p className="text-sm font-semibold text-slate-700 mt-2">
                            No sessions with attendance marked as Present found for the selected date range.
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!isDsr03 && previewData && (!previewData.students || previewData.students.length === 0) && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 text-center">
                        <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">No data found</p>
                        <p className="text-sm font-semibold text-slate-700 mt-2">
                            No students match the selected filters. Try adjusting your date range or branch selection.
                        </p>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

