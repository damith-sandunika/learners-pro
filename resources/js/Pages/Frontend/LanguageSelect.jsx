/**
 * Language Selector – shown when user visits the root URL.
 * Three sentences (EN, SI, TA) and three buttons to go to the language-specific home.
 */
import React from 'react';
import { Head, router } from '@inertiajs/react';

const sentences = [
    { lang: 'en', text: 'Select your language' },
    { lang: 'si', text: 'ඔබේ භාෂාව තෝරන්න' },
    { lang: 'ta', text: 'உங்கள் மொழியைத் தேர்ந்தெடுங்கள்' },
];

const buttons = [
    { code: 'en', label: 'English', route: '/en' },
    { code: 'si', label: 'සිංහල', route: '/si' },
    { code: 'ta', label: 'தமிழ்', route: '/ta' },
];

export default function LanguageSelect() {
    const goTo = (route) => router.visit(route);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center p-6">
            <Head title="Sisira Driving Training School – Select Language" />
            <div className="w-full max-w-md">
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
                    <div className="bg-orange-500 px-8 py-6 text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white p-2 mb-4 shadow-lg">
                            <img src="/images/logo.png" alt="Sisira Driving" className="w-full h-full object-contain rounded-full" />
                        </div>
                        <h1 className="text-sm sm:text-lg lg:text-xl font-bold text-white uppercase tracking-wide">
                            Sisira Driving Training School
                        </h1>
                    </div>
                    <div className="p-8">
                        <p className="text-slate-600 text-center text-sm mb-6 font-medium">
                            Choose your preferred language to continue.
                        </p>
                        <div className="space-y-3 mb-8">
                            {sentences.map((s) => (
                                <p
                                    key={s.lang}
                                    className="text-center text-slate-800 font-semibold"
                                    lang={s.lang === 'si' ? 'si' : s.lang === 'ta' ? 'ta' : 'en'}
                                >
                                    {s.text}
                                </p>
                            ))}
                        </div>
                        <div className="space-y-3">
                            {buttons.map((b) => (
                                <button
                                    key={b.code}
                                    type="button"
                                    onClick={() => goTo(b.route)}
                                    className="w-full py-4 px-6 rounded-2xl font-bold text-slate-900 bg-slate-50 border-2 border-slate-200 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all duration-200 text-center"
                                >
                                    {b.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <p className="text-center text-slate-500 text-sm mt-6">
                    Monaragala District, Sri Lanka
                </p>
            </div>
        </div>
    );
}
