import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { MessageSquare, Plus, Edit3, Power } from 'lucide-react';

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

    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900';

    const headerActions = (
        <button type="button" onClick={() => { setEditing(null); form.reset(); setShowNew(!showNew); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs">
            <Plus className="w-3.5 h-3.5" /><span>New Template</span>
        </button>
    );

    return (
        <AuthenticatedLayout pageTitle="Notification Templates" pageSubtitle="Customize SMS, Email & Push message templates with dynamic placeholders" headerActions={headerActions}>
            <Head title="Notification Templates" />

            <div className="space-y-4">
                {(showNew || editing) && (
                    <form onSubmit={submit} className="bg-white rounded-xl border border-indigo-200 shadow-xs p-4 space-y-3">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                            {editing ? `Edit Template: ${editing.key}` : 'Create Notification Template'}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {!editing && (
                                <input required placeholder="Template Key (e.g. fee_due)" value={form.data.key} onChange={(e) => form.setData('key', e.target.value)} className={`${fieldCls} font-mono`} />
                            )}
                            <input required placeholder="Display Name *" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className={fieldCls} />
                            <select value={form.data.channel} onChange={(e) => form.setData('channel', e.target.value)} className={fieldCls}>
                                <option value="sms">SMS</option>
                                <option value="email">Email</option>
                                <option value="push">Push Notification</option>
                            </select>
                            <input placeholder="Email / Push Subject" value={form.data.subject} onChange={(e) => form.setData('subject', e.target.value)} className={fieldCls} />
                        </div>
                        <textarea required rows={3} placeholder="Message body... Placeholders: {student_name}, {amount}, {date}, {branch_name}, {balance}" value={form.data.body} onChange={(e) => form.setData('body', e.target.value)} className={fieldCls} />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => { setEditing(null); setShowNew(false); }} className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold">Cancel</button>
                            <button type="submit" disabled={form.processing} className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">Save Template</button>
                        </div>
                    </form>
                )}

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-indigo-600" /><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Configured Templates</h3></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Template', 'Channel', 'Message Preview', 'Status', 'Actions'].map((h) => <th key={h} className={`px-3.5 py-2.5 text-[11px] font-bold text-slate-600 uppercase ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(templates?.data || []).map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5"><div className="font-bold text-slate-900">{t.name}</div><div className="text-[11px] font-mono text-slate-400">{t.key}</div></td>
                                        <td className="px-3.5 py-2.5"><span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold uppercase text-[10px]">{t.channel}</span></td>
                                        <td className="px-3.5 py-2.5 max-w-md truncate text-slate-600">{t.body}</td>
                                        <td className="px-3.5 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${t.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{t.is_active ? 'Active' : 'Disabled'}</span></td>
                                        <td className="px-3.5 py-2.5 text-right space-x-1">
                                            <button type="button" onClick={() => startEdit(t)} className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100"><Edit3 className="w-3.5 h-3.5" /></button>
                                            <button type="button" onClick={() => router.post(route('notification-templates.toggle', t.id), {}, { preserveScroll: true })} className="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100"><Power className="w-3.5 h-3.5" /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
