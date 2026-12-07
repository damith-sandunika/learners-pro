import { Head, useForm, usePage, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import {
    Car,
    Bike,
    Truck,
    Bus,
    Gauge,
    ShieldCheck,
    Navigation,
    Award,
    Mail,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
} from 'lucide-react';

const FLOATING_VEHICLES = [
    { Icon: Car, size: 30, top: '10%', left: '8%', duration: '18s', delay: '0s', anim: 'lp-drift-right', badge: true },
    { Icon: Bike, size: 26, top: '16%', left: '82%', duration: '21s', delay: '-4s', anim: 'lp-float-slow', badge: true },
    { Icon: Truck, size: 32, top: '38%', left: '12%', duration: '24s', delay: '-8s', anim: 'lp-float-slow', badge: false },
    { Icon: Bus, size: 30, top: '42%', left: '86%', duration: '20s', delay: '-2s', anim: 'lp-drift-left', badge: true },
    { Icon: Gauge, size: 26, top: '68%', left: '10%', duration: '19s', delay: '-6s', anim: 'lp-drift-right', badge: true },
    { Icon: Navigation, size: 24, top: '76%', left: '82%', duration: '17s', delay: '-10s', anim: 'lp-float-slow', badge: false },
    { Icon: Car, size: 28, top: '84%', left: '24%', duration: '22s', delay: '-12s', anim: 'lp-drift-left', badge: false },
    { Icon: Award, size: 24, top: '24%', left: '24%', duration: '23s', delay: '-5s', anim: 'lp-float-slow', badge: false },
    { Icon: ShieldCheck, size: 24, top: '62%', left: '74%', duration: '20s', delay: '-9s', anim: 'lp-float-slow', badge: false },
    { Icon: Bike, size: 26, top: '86%', left: '68%', duration: '21s', delay: '-3s', anim: 'lp-drift-right', badge: true },
];

export default function Login({ status, canResetPassword }) {
    const branding = usePage()?.props?.branding;
    const centerName = branding?.name || 'Learners Pro';
    const defaultLogo = branding?.default_logo_url || '/images/Learners%20pro.png';
    const logoUrl = branding?.logo_url || defaultLogo;

    const [installPrompt, setInstallPrompt] = useState(null);
    const [showBanner, setShowBanner] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(() => {});
        }
        const handler = (e) => {
            e.preventDefault();
            setInstallPrompt(e);
            setShowBanner(true);
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstall = () => {
        if (!installPrompt) return;
        installPrompt.prompt();
        installPrompt.userChoice.then(() => {
            setInstallPrompt(null);
            setShowBanner(false);
        });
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

    const handleLogoError = (e) => {
        if (!e.target.src.endsWith('/images/Learners%20pro.png')) {
            e.target.src = defaultLogo;
        } else {
            e.target.style.display = 'none';
        }
    };

    return (
        <div className="relative min-h-screen flex flex-col justify-center items-center px-4 py-10 overflow-hidden bg-slate-50 font-sans selection:bg-indigo-500 selection:text-white">
            <Head title="Log in">
                <link rel="manifest" href="/manifest.json" />
                <meta name="theme-color" content="#1933C6" />
            </Head>

            {/* Keyframe animations for smooth floating & cruising vehicle icons */}
            <style>{`
                @keyframes lp-float-slow {
                    0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
                    33% { transform: translateY(-16px) translateX(10px) rotate(4deg); }
                    66% { transform: translateY(10px) translateX(-8px) rotate(-3deg); }
                }
                @keyframes lp-drift-right {
                    0% { transform: translateX(-20px) translateY(0px); }
                    50% { transform: translateX(24px) translateY(-12px); }
                    100% { transform: translateX(-20px) translateY(0px); }
                }
                @keyframes lp-drift-left {
                    0% { transform: translateX(20px) translateY(0px); }
                    50% { transform: translateX(-24px) translateY(12px); }
                    100% { transform: translateX(20px) translateY(0px); }
                }
                .lp-float-slow { animation: lp-float-slow var(--lp-dur, 18s) ease-in-out infinite; animation-delay: var(--lp-del, 0s); }
                .lp-drift-right { animation: lp-drift-right var(--lp-dur, 20s) ease-in-out infinite; animation-delay: var(--lp-del, 0s); }
                .lp-drift-left { animation: lp-drift-left var(--lp-dur, 20s) ease-in-out infinite; animation-delay: var(--lp-del, 0s); }
            `}</style>

            {/* Dot Pattern Background */}
            <div
                className="absolute inset-0 z-0 h-full w-full opacity-70 pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                }}
            />

            {/* Colorful Glowing Orbs */}
            <div className="absolute -top-[12%] -left-[10%] w-[45%] h-[45%] rounded-full bg-indigo-500/25 blur-[120px] pointer-events-none z-0" />
            <div className="absolute -bottom-[12%] -right-[10%] w-[45%] h-[45%] rounded-full bg-blue-500/25 blur-[120px] pointer-events-none z-0" />
            <div className="absolute top-[22%] right-[12%] w-[28%] h-[28%] rounded-full bg-cyan-400/20 blur-[100px] pointer-events-none z-0" />

            {/* Moving Vehicle Icons Background */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                {FLOATING_VEHICLES.map(({ Icon, size, top, left, duration, delay, anim, badge }, idx) => (
                    <div
                        key={idx}
                        className={`absolute ${anim}`}
                        style={{ top, left, '--lp-dur': duration, '--lp-del': delay }}
                    >
                        {badge ? (
                            <div className="p-3.5 rounded-2xl bg-white/55 backdrop-blur-md border border-white/80 shadow-[0_8px_24px_rgba(30,58,138,0.06)] text-indigo-600/35">
                                <Icon size={size} strokeWidth={1.6} />
                            </div>
                        ) : (
                            <div className="text-indigo-900/[0.08]">
                                <Icon size={size} strokeWidth={1.6} />
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* PWA Install Banner */}
            {showBanner && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm">
                    <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/80 p-3.5 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center flex-shrink-0 overflow-hidden p-1">
                            <img src={logoUrl} alt={centerName} onError={handleLogoError} className="w-full h-full object-contain rounded-lg" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">{centerName}</p>
                            <p className="text-xs text-slate-500">Install app for quick access</p>
                        </div>
                        <div className="flex gap-1.5 flex-shrink-0">
                            <button onClick={() => setShowBanner(false)} className="px-2 py-1 text-xs font-bold text-slate-400 hover:text-slate-600">✕</button>
                            <button onClick={handleInstall} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors">Install</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Centered Brand Logo & Title */}
            <div className="relative z-10 flex flex-col items-center mb-7">
                <div className="w-24 h-24 mb-4 rounded-[1.75rem] bg-white shadow-[0_12px_35px_rgb(0,0,0,0.08)] p-3.5 border border-white flex items-center justify-center relative overflow-hidden transition-transform duration-300 hover:scale-105">
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50/80 to-transparent" />
                    <img
                        src={logoUrl}
                        alt={centerName}
                        onError={handleLogoError}
                        className="w-full h-full object-contain relative z-10 drop-shadow-sm rounded-xl"
                    />
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight text-center drop-shadow-sm">
                    {centerName}
                </h1>
                <p className="mt-1.5 text-xs font-bold text-indigo-600 tracking-[0.2em] uppercase">
                    Management System
                </p>
            </div>

            {/* Centered Glassmorphism Login Card */}
            <div className="relative z-10 w-full max-w-[420px] px-7 py-8 sm:px-8 bg-white/85 backdrop-blur-2xl shadow-[0_20px_50px_rgba(8,112,184,0.08)] border border-white/70 ring-1 ring-slate-200/60 rounded-[2rem]">
                <div className="absolute inset-0 bg-gradient-to-b from-white/60 to-transparent rounded-[2rem] pointer-events-none" />

                <div className="relative z-10">
                    <div className="mb-6 text-center">
                        <h2 className="text-xl font-black text-slate-800 tracking-tight">Welcome back</h2>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                            Sign in to your account to continue
                        </p>
                    </div>

                    {status && (
                        <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm font-semibold text-center shadow-sm">
                            {status}
                        </div>
                    )}

                    <form className="space-y-4" onSubmit={submit}>
                        <div>
                            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                Email Address
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Mail className="w-4 h-4" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className={`block w-full pl-10 pr-4 py-3 border ${
                                        errors.email
                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                                            : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-600/15'
                                    } rounded-xl bg-white/80 hover:bg-white focus:bg-white focus:ring-4 text-sm font-semibold text-slate-900 transition-all duration-200 outline-none shadow-sm`}
                                    placeholder="you@example.com"
                                />
                            </div>
                            {errors.email && <p className="mt-1.5 text-xs text-red-600 font-bold">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                Password
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-600 transition-colors">
                                    <Lock className="w-4 h-4" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className={`block w-full pl-10 pr-11 py-3 border ${
                                        errors.password
                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                                            : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-600/15'
                                    } rounded-xl bg-white/80 hover:bg-white focus:bg-white focus:ring-4 text-sm font-semibold text-slate-900 transition-all duration-200 outline-none shadow-sm`}
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            {errors.password && <p className="mt-1.5 text-xs text-red-600 font-bold">{errors.password}</p>}
                        </div>

                        <div className="flex items-center justify-between pt-0.5">
                            <label htmlFor="remember_me" className="flex items-center cursor-pointer select-none group">
                                <input
                                    id="remember_me"
                                    name="remember"
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded cursor-pointer transition-colors"
                                />
                                <span className="ml-2 text-xs sm:text-sm font-semibold text-slate-500 group-hover:text-slate-700 transition-colors">
                                    Remember me
                                </span>
                            </label>
                            {canResetPassword && (
                                <Link
                                    href={route('password.request')}
                                    className="text-xs sm:text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full group flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl shadow-[0_8px_20px_-4px_rgba(37,99,235,0.45)] hover:shadow-[0_12px_24px_-4px_rgba(37,99,235,0.55)] text-sm font-bold text-white bg-gradient-to-r from-[#13299A] via-[#1933C6] to-indigo-600 hover:from-[#0B1754] hover:to-indigo-700 active:scale-[0.99] transition-all duration-200 disabled:opacity-50"
                            >
                                <span>{processing ? 'Signing in...' : 'Sign In'}</span>
                                {!processing && (
                                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <p className="relative z-10 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-7">
                Powered by <span className="text-slate-600 font-black">DSRZone</span>
            </p>
        </div>
    );
}
