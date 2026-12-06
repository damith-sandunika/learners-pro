import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { MessageSquare, Mail, Bell, Plus, Edit3, Power, X } from 'lucide-react';

const channelBadge = (ch) => {
    if (ch === 'email') return { cls: 'bg-violet-50 text-violet-700 border-violet-200', Icon: Mail };
    if (ch === 'push') return { cls: 'bg-amber-50 text-amber-700 border-amber-200', Icon: Bell };
    return { cls: 'bg-blue-50 text-blue-700 border-blue-200', Icon: MessageSquare };
};

export default function NotificationTemplates({ templates }) {
    const [editing, setEditing] = useState(null);
    const [showNew, setShowNew] = useState(false);

    const form = useForm({ key: '', name: '', channel: 'sms', subject: '', body: '', is_active: true });

    const startEdit = (tpl) => {
        setShowNew(false);
        setEditing(tpl);
        form.setData({ key: tpl.key, name: tpl.name, channel: tpl.channel, subject: tpl.subject || '', body: tpl.body, is_active: tpl.is_active });
    };

    const submit = (e) => {
        e.preventDefault();
        if (editing) {
            form.put(route('notification-templates.update', editing.id), {
                preserveScroll: true,
                onSuccess: () => { setEditing(null); form.reset(); },
            });
        } else {
            form.post(route('notification-templates.store'), {
                preserveScroll: true,
                onSuccess: () => { setShowNew(false); form.reset(); },
            });
        }
    };

    const fieldCls = 'w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-500 outline-none';

    const headerActions = (
        <button type="button" onClick={() => { setEditing(null); form.reset(); setShowNew(true); }} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs">
            <Plus className="w-4 h-4" /><span>New Template</span>
        </button>
    );

    return (
        <AuthenticatedLayout pageTitle="Notification Templates" pageSubtitle="Customize SMS, Email & Push message templates with dynamic placeholders" headerActions={headerActions}>
            <Head title="Notification Templates" />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(templates?.data || []).map((t) => {
                    const { cls, Icon } = channelBadge(t.channel);
                    return (
                        <div key={t.id} className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between transition ${t.is_active ? 'border-slate-200' : 'border-slate-200 opacity-65'}`}>
                            <div className="space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <span className={`w-9 h-9 rounded-xl border flex items-center justify-center ${cls}`}>
                                            <Icon className="w-4 h-4" />
                                        </span>
                                        <div>
                                            <h3 className="text-sm font-black text-slate-900 leading-tight">{t.name}</h3>
                                            <span className="text-[10px] font-mono text-slate-400">{t.key}</span>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                        {t.is_active ? 'Active' : 'Disabled'}
                                    </span>
                                </div>

                                {t.subject && (
                                    <div className="text-[11px] font-bold text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                                        Subject: {t.subject}
                                    </div>
                                )}

                                <p className="text-xs text-slate-700 bg-slate-50/80 p-3 rounded-xl border border-slate-100 leading-relaxed min-h-[72px]">
                                    {t.body}
                                </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${cls}`}>{t.channel}</span>
                                <div className="flex items-center gap-1.5">
                                    <button type="button" onClick={() => startEdit(t)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold hover:bg-indigo-100">
                                        <Edit3 className="w-3.5 h-3.5" /> Edit
                                    </button>
                                    <button type="button" onClick={() => router.post(route('notification-templates.toggle', t.id), {}, { preserveScroll: true })} className={`p-1.5 rounded-lg ${t.is_active ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`} title={t.is_active ? 'Disable' : 'Enable'}>
                                        <Power className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {(showNew || editing) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-black text-slate-900">{editing ? `Edit Template: ${editing.key}` : 'Create Notification Template'}</h3>
                            <button type="button" onClick={() => { setEditing(null); setShowNew(false); }} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={submit} className="space-y-3.5">
                            {!editing && (
                                <div><label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Template Key *</label><input required placeholder="e.g. fee_due" value={form.data.key} onChange={(e) => form.setData('key', e.target.value)} className={`${fieldCls} font-mono`} /></div>
                            )}
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Display Name *</label><input required value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className={fieldCls} /></div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Channel *</label>
                                    <select value={form.data.channel} onChange={(e) => form.setData('channel', e.target.value)} className={fieldCls}>
                                        <option value="sms">SMS</option><option value="email">Email</option><option value="push">Push Notification</option>
                                    </select>
                                </div>
                            </div>
                            <div><label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Subject (Email / Push)</label><input value={form.data.subject} onChange={(e) => form.setData('subject', e.target.value)} className={fieldCls} /></div>
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-[11px] font-bold text-slate-600 uppercase">Message Body *</label>
                                    {form.data.channel === 'sms' && (
                                        <span className={`text-[11px] font-bold ${(form.data.body || '').length >= 160 ? 'text-rose-600' : 'text-slate-400'}`}>
                                            {(form.data.body || '').length} / 160 chars
                                        </span>
                                    )}
                                </div>
                                <textarea
                                    required
                                    rows={4}
                                    maxLength={form.data.channel === 'sms' ? 160 : 1000}
                                    value={form.data.body}
                                    onChange={(e) => form.setData('body', form.data.channel === 'sms' ? e.target.value.slice(0, 160) : e.target.value)}
                                    className={fieldCls}
                                />
                                {form.errors.body && <p className="text-[11px] text-rose-600 mt-1">{form.errors.body}</p>}
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                    {['{student_name}', '{index_number}', '{school_name}', '{branch_name}', '{amount}', '{balance}', '{date}', '{license_number}'].map((ph) => (
                                        <button
                                            key={ph}
                                            type="button"
                                            onClick={() => {
                                                const next = `${form.data.body || ''}${ph}`;
                                                form.setData('body', form.data.channel === 'sms' ? next.slice(0, 160) : next);
                                            }}
                                            className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-50 text-[10px] font-mono font-bold text-slate-700 hover:text-indigo-700"
                                        >
                                            {ph}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => { setEditing(null); setShowNew(false); }} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold">Cancel</button>
                                <button type="submit" disabled={form.processing} className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Save Template</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
