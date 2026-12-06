import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Printer, Save, Eye, Image as ImageIcon, Building2, FileText, Type, MessageSquare } from 'lucide-react';
import { DigitalReceiptContent } from '@/Components/Payments/DigitalReceipt';

export default function LayoutSettings({ billLayout, logoUrl, previewPayment, previewStudent }) {
    const { data, setData, post, processing } = useForm({ ...billLayout });

    const submit = (e) => {
        e.preventDefault();
        post(route('layout-settings.update'), { preserveScroll: true });
    };

    const showToggle = (key, label) => (
        <label key={key} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/70">
            <input type="checkbox" checked={!!data[key]} onChange={(e) => setData(key, e.target.checked)} className="rounded text-blue-600" />
            <span className="text-xs font-bold text-slate-700">{label}</span>
        </label>
    );

    const styleBar = (sizeKey, boldKey, min = 9, max = 32) => (
        <div className="flex items-center gap-2.5">
            <label className="flex items-center gap-1 text-xs text-slate-600">
                <span className="text-[11px] font-semibold">Size:</span>
                <input type="number" min={min} max={max} value={data[sizeKey]} onChange={(e) => setData(sizeKey, Number(e.target.value))} className="w-14 px-1.5 py-1 bg-white border border-slate-200 rounded-md text-xs font-bold text-center" />
            </label>
            <label className="flex items-center gap-1 cursor-pointer text-xs font-semibold text-slate-700 bg-white px-2 py-1 rounded-md border border-slate-200">
                <input type="checkbox" checked={!!data[boldKey]} onChange={(e) => setData(boldKey, e.target.checked)} className="rounded text-blue-600 h-3.5 w-3.5" />
                <span className="text-[11px]">Bold</span>
            </label>
        </div>
    );

    const fieldCls = 'w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:border-blue-500 outline-none';

    return (
        <AuthenticatedLayout pageTitle="Bill Layout Settings" pageSubtitle="Configure each receipt section independently with font size, bold styling, visibility toggles, and live preview">
            <Head title="Bill Layout Settings" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form onSubmit={submit} className="lg:col-span-7 space-y-4">
                    {/* 1. Logo Settings */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
                        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><ImageIcon className="w-4 h-4" /></div>
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">1. Logo Settings</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                            {showToggle('bill_show_logo', 'Show Company Logo')}
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                                <span className="text-xs font-bold text-slate-700">Logo Width (px)</span>
                                <input type="number" min="32" max="180" value={data.bill_logo_width} onChange={(e) => setData('bill_logo_width', Number(e.target.value))} className="w-20 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-center" />
                            </div>
                        </div>
                    </div>

                    {/* 2. Header & Branch Details */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3.5">
                        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><Building2 className="w-4 h-4" /></div>
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">2. Header &amp; Branch Details</h3>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-800">Company / Header Title *</span>
                                {styleBar('bill_header_size', 'bill_header_bold', 12, 32)}
                            </div>
                            <input required value={data.bill_header_title} onChange={(e) => setData('bill_header_title', e.target.value)} className={fieldCls} />
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-800">Tagline / Subtitle</span>
                                {styleBar('bill_subtitle_size', 'bill_subtitle_bold', 9, 20)}
                            </div>
                            <input value={data.bill_header_subtitle} onChange={(e) => setData('bill_header_subtitle', e.target.value)} className={fieldCls} />
                        </div>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-800">Branch Contact Lines</span>
                                {styleBar('bill_branch_size', 'bill_branch_bold', 9, 18)}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {showToggle('bill_show_branch', 'Branch Name')}
                                {showToggle('bill_show_address', 'Address')}
                                {showToggle('bill_show_phone', 'Phone')}
                            </div>
                        </div>
                    </div>

                    {/* 3. Receipt & Student Lines */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><FileText className="w-4 h-4" /></div>
                                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">3. Receipt &amp; Student Details</h3>
                            </div>
                            {styleBar('bill_font_size', 'bill_body_bold', 10, 18)}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {showToggle('bill_show_receipt_no', 'Receipt #')}
                            {showToggle('bill_show_date', 'Date & Time')}
                            {showToggle('bill_show_student', 'Student Name')}
                            {showToggle('bill_show_nic', 'NIC Number')}
                            {showToggle('bill_show_method', 'Payment Method')}
                            {showToggle('bill_show_remarks', 'Remarks')}
                        </div>
                    </div>

                    {/* 4. Amount Box & Accent Color */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center"><Type className="w-4 h-4" /></div>
                                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">4. Amount Highlight &amp; Theme Color</h3>
                            </div>
                            {styleBar('bill_amount_size', 'bill_amount_bold', 14, 32)}
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                            <span className="text-xs font-bold text-slate-700">Receipt Accent Color</span>
                            <input type="color" value={data.bill_accent_color} onChange={(e) => setData('bill_accent_color', e.target.value)} className="w-16 h-8 p-0.5 bg-white border border-slate-200 rounded-lg cursor-pointer" />
                        </div>
                    </div>

                    {/* 5. Footer & Terms */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center"><MessageSquare className="w-4 h-4" /></div>
                                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">5. Footer &amp; Terms</h3>
                            </div>
                            {styleBar('bill_footer_size', 'bill_footer_bold', 9, 18)}
                        </div>
                        <input placeholder="Footer Message" value={data.bill_footer_message} onChange={(e) => setData('bill_footer_message', e.target.value)} className={fieldCls} />
                        <textarea rows={2} placeholder="Terms & Conditions (Optional)" value={data.bill_terms} onChange={(e) => setData('bill_terms', e.target.value)} className={fieldCls} />
                        {showToggle('bill_show_system_note', 'Show "Computer-generated receipt" note')}
                        <div className="pt-2 flex justify-end">
                            <button type="submit" disabled={processing} className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs">
                                <Save className="w-4 h-4" /> Save Bill Layout
                            </button>
                        </div>
                    </div>
                </form>

                <div className="lg:col-span-5 sticky top-20">
                    <div className="bg-slate-900 text-white px-4 py-2.5 rounded-t-2xl flex items-center justify-between text-xs font-bold">
                        <span className="inline-flex items-center gap-1.5"><Eye className="w-4 h-4 text-sky-400" /> Live Receipt Preview</span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-300"><Printer className="w-3.5 h-3.5" /> Uses DigitalReceipt Component</span>
                    </div>
                    <div className="border border-t-0 border-slate-200 rounded-b-2xl overflow-hidden shadow-sm">
                        <DigitalReceiptContent payment={previewPayment} student={previewStudent} layoutOverride={data} logoOverride={logoUrl} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
