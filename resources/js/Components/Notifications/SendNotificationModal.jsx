import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import { Mail, MessageSquare, Send, X } from 'lucide-react';

export default function SendNotificationModal({ payload, onClose }) {
    const form = useForm({
        student_id: payload?.student_id || '',
        event_key: payload?.event_key || '',
        send_sms: Boolean(payload?.phone),
        send_email: Boolean(payload?.email),
        phone: payload?.phone || '',
        email: payload?.email || '',
        sms_text: payload?.sms_text || '',
        email_subject: payload?.email_subject || '',
        email_body: payload?.email_body || '',
    });

    useEffect(() => {
        if (payload) {
            form.setData({
                student_id: payload.student_id || '',
                event_key: payload.event_key || '',
                send_sms: Boolean(payload.phone),
                send_email: Boolean(payload.email),
                phone: payload.phone || '',
                email: payload.email || '',
                sms_text: (payload.sms_text || '').slice(0, 160),
                email_subject: payload.email_subject || '',
                email_body: payload.email_body || '',
            });
        }
    }, [payload]);

    if (!payload) return null;

    const smsLen = (form.data.sms_text || '').length;

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route('notifications.send-manual'), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <div className="fixed inset-0 z-[70] overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 py-6">
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onClose} />
                <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
                    <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-extrabold">{payload.title || 'Send Notification'}</h3>
                            <p className="text-xs text-indigo-100">Confirm before sending to {payload.student_name}</p>
                        </div>
                        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/15">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="flex flex-wrap gap-3">
                            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.data.send_sms}
                                    onChange={(e) => form.setData('send_sms', e.target.checked)}
                                    className="rounded text-indigo-600"
                                />
                                <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                                <span>Send SMS ({form.data.phone || 'No Phone'})</span>
                            </label>
                            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.data.send_email}
                                    onChange={(e) => form.setData('send_email', e.target.checked)}
                                    className="rounded text-indigo-600"
                                />
                                <Mail className="w-3.5 h-3.5 text-violet-600" />
                                <span>Send Email ({form.data.email || 'No Email'})</span>
                            </label>
                        </div>

                        {form.data.send_sms && (
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-bold text-slate-700">SMS Message (Max 160 chars)</label>
                                    <span className={`text-[11px] font-bold ${smsLen >= 160 ? 'text-rose-600' : 'text-slate-400'}`}>
                                        {smsLen} / 160
                                    </span>
                                </div>
                                <textarea
                                    rows={3}
                                    maxLength={160}
                                    value={form.data.sms_text}
                                    onChange={(e) => form.setData('sms_text', e.target.value.slice(0, 160))}
                                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                                />
                            </div>
                        )}

                        {form.data.send_email && (
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Subject</label>
                                    <input
                                        type="text"
                                        value={form.data.email_subject}
                                        onChange={(e) => form.setData('email_subject', e.target.value)}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Body</label>
                                    <textarea
                                        rows={3}
                                        value={form.data.email_body}
                                        onChange={(e) => form.setData('email_body', e.target.value)}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 resize-none"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50">
                                Skip
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing || (!form.data.send_sms && !form.data.send_email)}
                                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
                            >
                                <Send className="w-3.5 h-3.5" />
                                <span>{form.processing ? 'Sending...' : 'Send Notification'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
