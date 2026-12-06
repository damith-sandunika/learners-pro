import { usePage } from '@inertiajs/react';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount || 0);

const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-LK', { year: 'numeric', month: 'long', day: 'numeric' });
};

export function DigitalReceiptContent({ payment, student, layoutOverride = null, logoOverride = null }) {
    const { billLayout = {}, branding = {} } = usePage()?.props || {};
    const cfg = layoutOverride ? { ...billLayout, ...layoutOverride } : billLayout;
    const logoUrl = logoOverride || branding.logo_url;
    const accent = cfg.bill_accent_color || '#1e3a8a';
    const bodySize = cfg.bill_font_size || 13;
    const bodyWeight = cfg.bill_body_bold ? 'font-bold' : 'font-normal';
    const branch = student?.branch;

    return (
        <div className={`receipt-content bg-white p-7 ${bodyWeight}`} style={{ fontSize: `${bodySize}px` }}>
            <div className="text-center mb-5 border-b-2 pb-4" style={{ borderColor: accent }}>
                {cfg.bill_show_logo !== false && logoUrl && (
                    <img src={logoUrl} alt="Logo" style={{ width: `${cfg.bill_logo_width || 72}px` }} className="mx-auto mb-2 object-contain" />
                )}
                <h1
                    className={`uppercase tracking-wide ${cfg.bill_header_bold !== false ? 'font-black' : 'font-semibold'}`}
                    style={{ color: accent, fontSize: `${cfg.bill_header_size || 20}px` }}
                >
                    {cfg.bill_header_title || branding.name || 'Payment Receipt'}
                </h1>
                {cfg.bill_header_subtitle && (
                    <p
                        className={`text-slate-600 mt-0.5 ${cfg.bill_subtitle_bold ? 'font-bold' : 'font-medium'}`}
                        style={{ fontSize: `${cfg.bill_subtitle_size || 12}px` }}
                    >
                        {cfg.bill_header_subtitle}
                    </p>
                )}
                {cfg.bill_show_branch !== false && branch?.name && (
                    <p
                        className={`text-slate-700 mt-1 ${cfg.bill_branch_bold !== false ? 'font-bold' : 'font-normal'}`}
                        style={{ fontSize: `${cfg.bill_branch_size || 12}px` }}
                    >
                        {branch.name}
                    </p>
                )}
                {cfg.bill_show_address !== false && branch?.address && (
                    <p className="text-slate-500" style={{ fontSize: `${Math.max(10, (cfg.bill_branch_size || 12) - 1)}px` }}>{branch.address}</p>
                )}
                {cfg.bill_show_phone !== false && branch?.phone && (
                    <p className="text-slate-500" style={{ fontSize: `${Math.max(10, (cfg.bill_branch_size || 12) - 1)}px` }}>Tel: {branch.phone}</p>
                )}
            </div>

            <div className="space-y-2.5 mb-5">
                <div className="grid grid-cols-2 gap-4">
                    {cfg.bill_show_receipt_no !== false && (
                        <div>
                            <span className="text-slate-500 text-[11px] block">Receipt Number</span>
                            <span className="font-bold text-slate-900">#{payment?.id || 'N/A'}</span>
                        </div>
                    )}
                    {cfg.bill_show_date !== false && (
                        <div className="text-right">
                            <span className="text-slate-500 text-[11px] block">Date</span>
                            <span className="font-semibold text-slate-900">{formatDate(payment?.payment_date)}</span>
                        </div>
                    )}
                </div>

                {cfg.bill_show_student !== false && (
                    <div className="border-t border-slate-200 pt-2.5 flex justify-between">
                        <span className="text-slate-500">Student Name</span>
                        <span className="font-bold text-slate-900">{student?.full_name || '—'}</span>
                    </div>
                )}

                {cfg.bill_show_nic !== false && student?.nic && (
                    <div className="flex justify-between">
                        <span className="text-slate-500">NIC Number</span>
                        <span className="font-mono text-slate-900">{student.nic}</span>
                    </div>
                )}

                {cfg.bill_show_method !== false && (
                    <div className="border-t border-slate-200 pt-2.5 flex justify-between">
                        <span className="text-slate-500">Payment Method</span>
                        <span className="font-semibold text-slate-900 uppercase">{payment?.payment_method || 'Cash'}</span>
                    </div>
                )}

                {cfg.bill_show_remarks !== false && payment?.remarks && (
                    <div className="flex justify-between">
                        <span className="text-slate-500">Remarks</span>
                        <span className="text-slate-900 text-right">{payment.remarks}</span>
                    </div>
                )}
            </div>

            <div className="bg-slate-50 p-4 rounded-xl mb-5 flex justify-between items-center border border-slate-200">
                <span className="font-bold text-slate-900">Amount Paid</span>
                <span
                    className={cfg.bill_amount_bold !== false ? 'font-black' : 'font-semibold'}
                    style={{ color: accent, fontSize: `${cfg.bill_amount_size || 22}px` }}
                >
                    {formatCurrency(payment?.amount)}
                </span>
            </div>

            <div className="text-center text-slate-600 border-t border-slate-200 pt-4 space-y-1">
                {cfg.bill_footer_message && (
                    <p
                        className={cfg.bill_footer_bold !== false ? 'font-bold' : 'font-normal'}
                        style={{ fontSize: `${cfg.bill_footer_size || 12}px` }}
                    >
                        {cfg.bill_footer_message}
                    </p>
                )}
                {cfg.bill_terms && <p className="text-[11px] text-slate-500 whitespace-pre-line">{cfg.bill_terms}</p>}
                {cfg.bill_show_system_note !== false && <p className="text-[10px] text-slate-400">This is a computer-generated receipt.</p>}
            </div>
        </div>
    );
}

export default function DigitalReceipt({ payment, student, onClose }) {
    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm" onClick={onClose} />
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                    <DigitalReceiptContent payment={payment} student={student} />
                    <div className="no-print px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3 print:hidden">
                        <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100">Close</button>
                        <button type="button" onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Print Receipt</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
