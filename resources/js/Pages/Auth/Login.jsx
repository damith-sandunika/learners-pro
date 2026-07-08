import { Head, useForm, usePage, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Login({ status, canResetPassword }) {
    const centerName = 'Sisila Driving School';
    
    const [installPrompt, setInstallPrompt] = useState(null);
    const [showBanner, setShowBanner]       = useState(false);

    useEffect(() => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js');
        }
        const handler = (e) => { e.preventDefault(); setInstallPrompt(e); setShowBanner(true); };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstall = () => {
        if (!installPrompt) return;
        installPrompt.prompt();
        installPrompt.userChoice.then(() => { setInstallPrompt(null); setShowBanner(false); });
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-white flex flex-col md:flex-row font-sans">
            <Head title="Log in">
                <link rel="manifest" href="/manifest.json" />
                <meta name="theme-color" content="#1933C6" />
            </Head>

            {/* PWA Install Banner */}
            {showBanner && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm">
                    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z"/></svg>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-black text-gray-900 text-sm truncate">{centerName}</p>
                            <p className="text-xs text-gray-500">Install app for quick access</p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                            <button onClick={() => setShowBanner(false)} className="px-2 py-1 text-xs font-bold text-gray-400 hover:text-gray-600">✕</button>
                            <button onClick={handleInstall} className="px-3 py-1.5 bg-[#1933C6] hover:bg-[#090087] text-white text-xs font-bold rounded-lg transition-colors">Install</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Left Side - Branding / Welcome (Hidden on small screens) */}
            <div className="hidden md:flex md:w-[45%] lg:w-1/2 bg-[#090087] relative overflow-hidden flex-col justify-between p-12 lg:p-16 text-white">
                <div className="absolute inset-0 pointer-events-none opacity-20" style={{ mixBlendMode: 'overlay' }}>
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500 rounded-full blur-[100px] translate-x-1/3 -translate-y-1/3"></div>
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-400 rounded-full blur-[100px] -translate-x-1/3 translate-y-1/3"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border-[40px] border-white/5 rounded-full"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border-[20px] border-white/10 rounded-full"></div>
                </div>

                <div className="relative z-10 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-xl">
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z"/>
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight leading-none">{centerName}</h1>
                        <p className="text-xs font-bold text-blue-300 uppercase tracking-widest mt-1">Management System</p>
                    </div>
                </div>

                <div className="relative z-10 max-w-lg mt-12">
                    <h2 className="text-4xl lg:text-5xl font-black mb-6 leading-tight drop-shadow-sm">Streamline your driving school.</h2>
                    <p className="text-blue-100/90 text-lg leading-relaxed font-medium">Access student records, manage classes, track attendances, and monitor finances seamlessly in one secure platform.</p>
                </div>

                <div className="relative z-10 mt-12">
                    <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest">Powered by <span className="text-white font-black">DSRZone</span></p>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-20 relative bg-slate-50 md:bg-white overflow-hidden">
                <div className="md:hidden relative z-10 flex flex-col items-center mb-10 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1933C6] to-[#090087] flex items-center justify-center shadow-xl ring-4 ring-white mb-5">
                        <svg className="w-10 h-10 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z"/>
                        </svg>
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">{centerName}</h2>
                    <p className="text-[10px] font-bold text-[#1933C6] uppercase tracking-[0.15em] mt-2">Management System Login</p>
                </div>

                <div className="mx-auto w-full max-w-sm relative z-10">
                    <div className="hidden md:block mb-8">
                        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Welcome back</h2>
                        <p className="text-sm text-slate-500 mt-2 font-medium">Please enter your details to sign in to your account.</p>
                    </div>

                    {status && (
                        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm font-medium text-center shadow-sm">
                            {status}
                        </div>
                    )}

                    <div className="bg-white md:bg-transparent py-8 px-6 md:p-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] md:shadow-none sm:rounded-3xl border border-gray-100 md:border-none">
                        <form className="space-y-5" onSubmit={submit}>
                            <div>
                                <label htmlFor="email" className="block text-sm font-bold text-slate-700">Email Address</label>
                                <div className="mt-1.5 relative">
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`appearance-none block w-full px-4 py-3.5 border ${errors.email ? 'border-red-300 ring-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#1933C6] focus:ring-[#1933C6]'} rounded-xl bg-slate-50/50 hover:bg-slate-100/50 focus:bg-white text-sm font-semibold text-slate-900 transition-all duration-200 outline-none shadow-sm`}
                                        placeholder="admin@dsrzone.com"
                                    />
                                </div>
                                {errors.email && <p className="mt-1.5 text-xs text-red-600 font-bold">{errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-bold text-slate-700">Password</label>
                                <div className="mt-1.5 relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className={`appearance-none block w-full px-4 py-3.5 border ${errors.password ? 'border-red-300 ring-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#1933C6] focus:ring-[#1933C6]'} rounded-xl bg-slate-50/50 hover:bg-slate-100/50 focus:bg-white text-sm font-semibold text-slate-900 transition-all duration-200 outline-none shadow-sm`}
                                        placeholder="••••••••"
                                    />
                                </div>
                                {errors.password && <p className="mt-1.5 text-xs text-red-600 font-bold">{errors.password}</p>}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <div className="flex items-center">
                                    <input
                                        id="remember_me"
                                        name="remember"
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="h-4 w-4 text-[#1933C6] focus:ring-[#1933C6] border-slate-300 rounded cursor-pointer transition-colors"
                                    />
                                    <label htmlFor="remember_me" className="ml-2.5 block text-sm font-bold text-slate-500 cursor-pointer select-none hover:text-slate-700 transition-colors">
                                        Remember me
                                    </label>
                                </div>
                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-sm font-bold text-[#1933C6] hover:text-[#090087] transition-colors"
                                    >
                                        Forgot password?
                                    </Link>
                                )}
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-[0_4px_14px_0_rgba(25,51,198,0.39)] text-sm font-bold text-white bg-[#1933C6] hover:bg-[#090087] transition-all duration-200 disabled:opacity-50"
                                >
                                    {processing ? 'Signing in...' : 'Sign In'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
