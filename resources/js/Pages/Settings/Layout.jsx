import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Palette, Save } from 'lucide-react';

const SIDEBAR_STYLES = [
    { id: 'light', label: 'Light Glass', desc: 'Clean white frosted glass sidebar' },
    { id: 'dark', label: 'Midnight Slate', desc: 'High-contrast dark navy sidebar' },
    { id: 'indigo', label: 'Royal Indigo', desc: 'Deep indigo gradient sidebar' },
];

const ACCENT_COLORS = [
    { id: 'blue', label: 'Ocean Blue', cls: 'bg-blue-600' },
    { id: 'indigo', label: 'Indigo', cls: 'bg-indigo-600' },
    { id: 'emerald', label: 'Emerald', cls: 'bg-emerald-600' },
    { id: 'violet', label: 'Violet', cls: 'bg-violet-600' },
];

export default function LayoutSettings({ layoutConfig }) {
    const { data, setData, post, processing } = useForm({
        sidebar_style: layoutConfig?.sidebar_style || 'light',
        accent_color: layoutConfig?.accent_color || 'blue',
        compact_mode: Boolean(layoutConfig?.compact_mode),
        show_banner_pattern: layoutConfig?.show_banner_pattern !== false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('layout-settings.update'), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout pageTitle="Layout & Theme Customization" pageSubtitle="Customize sidebar theme, accent colors & UI density for your workspace">
            <Head title="Layout Settings" />

            <form onSubmit={submit} className="max-w-3xl space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
                        <Palette className="w-4 h-4 text-indigo-600" /><span>Sidebar Appearance</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {SIDEBAR_STYLES.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => setData('sidebar_style', s.id)}
                                className={`p-3.5 rounded-xl border text-left transition-all ${
                                    data.sidebar_style === s.id ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600' : 'border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <div className="text-xs font-extrabold text-slate-900">{s.label}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">{s.desc}</div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">Accent Color &amp; Density</div>
                    <div className="flex flex-wrap gap-2.5">
                        {ACCENT_COLORS.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => setData('accent_color', c.id)}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold ${
                                    data.accent_color === c.id ? 'border-slate-900 bg-slate-100' : 'border-slate-200 bg-white'
                                }`}
                            >
                                <span className={`w-3.5 h-3.5 rounded-full ${c.cls}`} />
                                <span>{c.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer">
                            <input type="checkbox" checked={data.compact_mode} onChange={(e) => setData('compact_mode', e.target.checked)} className="rounded text-indigo-600" />
                            <div><div className="text-xs font-bold text-slate-900">Ultra-Compact Mode</div><div className="text-[11px] text-slate-500">Tighter spacing across tables &amp; cards</div></div>
                        </label>
                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 cursor-pointer">
                            <input type="checkbox" checked={data.show_banner_pattern} onChange={(e) => setData('show_banner_pattern', e.target.checked)} className="rounded text-indigo-600" />
                            <div><div className="text-xs font-bold text-slate-900">Title Banner Pattern</div><div className="text-[11px] text-slate-500">Show geometric accents in page headers</div></div>
                        </label>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={processing} className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs">
                        <Save className="w-3.5 h-3.5" /><span>{processing ? 'Saving...' : 'Save Layout Settings'}</span>
                    </button>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
