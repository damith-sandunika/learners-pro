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
    Sparkles,
    CheckCircle2,
} from 'lucide-react';

const FLOATING_VEHICLES_LEFT = [
    { Icon: Car, size: 34, top: '12%', left: '10%', duration: '18s', delay: '0s', opacity: 'opacity-[0.14]', anim: 'lp-drift-right' },
    { Icon: Bike, size: 28, top: '26%', left: '72%', duration: '22s', delay: '-4s', opacity: 'opacity-[0.12]', anim: 'lp-float-slow' },
    { Icon: Truck, size: 38, top: '44%', left: '18%', duration: '24s', delay: '-8s', opacity: 'opacity-[0.11]', anim: 'lp-drift-right' },
    { Icon: Bus, size: 32, top: '62%', left: '78%', duration: '20s', delay: '-2s', opacity: 'opacity-[0.13]', anim: 'lp-drift-left' },
    { Icon: Gauge, size: 26, top: '76%', left: '24%', duration: '16s', delay: '-6s', opacity: 'opacity-[0.12]', anim: 'lp-float-slow' },
    { Icon: Navigation, size: 24, top: '34%', left: '48%', duration: '19s', delay: '-10s', opacity: 'opacity-[0.10]', anim: 'lp-float-slow' },
    { Icon: Car, size: 30, top: '84%', left: '62%', duration: '21s', delay: '-12s', opacity: 'opacity-[0.14]', anim: 'lp-drift-left' },
    { Icon: Award, size: 24, top: '18%', left: '42%', duration: '17s', delay: '-3s', opacity: 'opacity-[0.10]', anim: 'lp-float-slow' },
];

const FLOATING_VEHICLES_RIGHT = [
    { Icon: Car, size: 32, top: '10%', left: '8%', duration: '22s', delay: '0s', anim: 'lp-float-slow' },
    { Icon: Bike, size: 28, top: '16%', left: '82%', duration: '19s', delay: '-5s', anim: 'lp-drift-left' },
    { Icon: Truck, size: 34, top: '78%', left: '10%', duration: '25s', delay: '-7s', anim: 'lp-drift-right' },
    { Icon: Bus, size: 30, top: '82%', left: '80%', duration: '21s', delay: '-3s', anim: 'lp-float-slow' },
    { Icon: ShieldCheck, size: 26, top: '48%', left: '88%', duration: '18s', delay: '-9s', anim: 'lp-float-slow' },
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
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans selection:bg-indigo-500 selection:text-white">
            <Head title="Log in">
                <link rel="manifest" href="/manifest.json" />
                <meta name="theme-color" content="#0B1754" />
            </Head>

            {/* Keyframe animations for smooth floating & cruising vehicle icons */}
            <style>{`
                @keyframes lp-float-slow {
                    0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); }
                    33% { transform: translateY(-14px) translateX(8px) rotate(3deg); }
                    66% { transform: translateY(8px) translateX(-6px) rotate(-2deg); }
                }
                @keyframes lp-drift-right {
                    0% { transform: translateX(-18px) translateY(0px); }
                    50% { transform: translateX(22px) translateY(-10px); }
                    100% { transform: translateX(-18px) translateY(0px); }
                }
                @keyframes lp-drift-left {
                    0% { transform: translateX(18px) translateY(0px); }
                    50% { transform: translateX(-22px) translateY(10px); }
                    100% { transform: translateX(18px) translateY(0px); }
                }
                @keyframes lp-lane-scroll {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes lp-pulse-glow {
                    0%, 100% { opacity: 0.25; transform: scale(1); }
                    50% { opacity: 0.42; transform: scale(1.06); }
                }
                .lp-float-slow { animation: lp-float-slow var(--lp-dur, 18s) ease-in-out infinite; animation-delay: var(--lp-del, 0s); }
                .lp-drift-right { animation: lp-drift-right var(--lp-dur, 20s) ease-in-out infinite; animation-delay: var(--lp-del, 0s); }
                .lp-drift-left { animation: lp-drift-left var(--lp-dur, 20s) ease-in-out infinite; animation-delay: var(--lp-del, 0s); }
                .lp-lane-scroll { animation: lp-lane-scroll 28s linear infinite; }
                .lp-pulse-glow { animation: lp-pulse-glow 10s ease-in-out infinite; }
            `}</style>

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

            {/* Left Side - Premium Animated Branding Panel */}
            <div className="hidden md:flex md:w-[46%] lg:w-[50%] bg-gradient-to-br from-[#050A24] via-[#0B1754] to-[#162DB0] relative overflow-hidden flex-col justify-between p-10 lg:p-14 text-white">
                {/* Ambient Mesh Glows */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="lp-pulse-glow absolute -top-24 -right-24 w-[460px] h-[460px] bg-blue-500/30 rounded-full blur-[110px]" />
                    <div className="lp-pulse-glow absolute -bottom-28 -left-24 w-[460px] h-[460px] bg-cyan-400/25 rounded-full blur-[110px]" style={{ animationDelay: '-5s' }} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[760px] border border-white/[0.06] rounded-full" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] border border-dashed border-white/[0.08] rounded-full" />
                    <div
                        className="absolute inset-0 opacity-[0.07]"
                        style={{
                            backgroundImage: 'radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)',
                            backgroundSize: '24px 24px',
                        }}
                    />
                </div>

                {/* Moving Vehicle Icons Layer */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {FLOATING_VEHICLES_LEFT.map(({ Icon, size, top, left, duration, delay, opacity, anim }, idx) => (
                        <div
                            key={idx}
                            className={`absolute ${anim} ${opacity} text-white`}
                            style={{ top, left, '--lp-dur': duration, '--lp-del': delay }}
                        >
                            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/[0.08] backdrop-blur-sm shadow-lg">
                                <Icon size={size} strokeWidth={1.6} />
                            </div>
                        </div>
                    ))}

                    {/* Subtle Moving Road / Highway Lane Lines */}
                    <div className="absolute bottom-24 left-0 right-0 h-10 overflow-hidden opacity-20">
                        <div className="lp-lane-scroll flex w-[200%] items-center gap-8">
                            {Array.from({ length: 24 }).map((_, i) => (
                                <div key={i} className="h-1 w-14 rounded-full bg-gradient-to-r from-cyan-300/80 to-blue-300/20 flex-shrink-0" />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Top Brand Header */}
                <div className="relative z-10 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/95 backdrop-blur flex items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.3)] p-2 ring-4 ring-white/10">
                        <img src={logoUrl} alt={centerName} onError={handleLogoError} className="w-full h-full object-contain rounded-xl" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight leading-none text-white">{centerName}</h1>
                        <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <p className="text-[11px] font-bold text-blue-200 uppercase tracking-[0.18em]">Management Platform</p>
                        </div>
                    </div>
                </div>

                {/* Center Hero Copy & Feature Highlights */}
                <div className="relative z-10 max-w-lg my-auto py-8">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-bold text-cyan-200 mb-6">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Next-Gen Driving School Suite</span>
                    </div>

                    <h2 className="text-4xl lg:text-[2.85rem] font-black mb-5 leading-[1.12] tracking-tight text-white">
                        Drive smarter.{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-200 to-indigo-200">
                            Manage effortlessly.
                        </span>
                    </h2>
                    <p className="text-blue-100/85 text-base lg:text-lg leading-relaxed font-medium mb-8">
                        Streamline student enrollments, practical vehicle sessions, exam tracking, and branch finances in one unified workspace.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                            { icon: Car, label: 'Fleet & Practical Sessions' },
                            { icon: ShieldCheck, label: 'Branch Cash Books & Shifts' },
                            { icon: Gauge, label: 'Exam & Trial Tracking' },
                            { icon: CheckCircle2, label: 'Real-Time Notifications' },
                        ].map(({ icon: ItemIcon, label }, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.07] border border-white/[0.1] backdrop-blur-md text-xs font-semibold text-blue-50"
                            >
                                <ItemIcon className="w-4 h-4 text-cyan-300 flex-shrink-0" />
                                <span className="truncate">{label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10">
                    <p className="text-[11px] font-bold text-blue-200/80 uppercase tracking-[0.2em]">
                        Powered by <span className="text-white font-black">DSRZone</span>
                    </p>
                    <div className="flex items-center gap-2 text-xs text-blue-200/75 font-medium">
                        <Car className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Secure Portal</span>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form with Subtle Moving Vehicle Background */}
            <div className="flex-1 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16 relative bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 overflow-hidden">
                {/* Light Mode Dot Pattern & Ambient Orbs */}
                <div
                    className="absolute inset-0 pointer-events-none opacity-60"
                    style={{
                        backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                        backgroundSize: '20px 20px',
                    }}
                />
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-indigo-400/15 rounded-full blur-[90px] pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-400/15 rounded-full blur-[90px] pointer-events-none" />

                {/* Subtle Floating Vehicle Watermarks on Right Side */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {FLOATING_VEHICLES_RIGHT.map(({ Icon, size, top, left, duration, delay, anim }, idx) => (
                        <div
                            key={idx}
                            className={`absolute ${anim} text-indigo-900/[0.06]`}
                            style={{ top, left, '--lp-dur': duration, '--lp-del': delay }}
                        >
                            <Icon size={size} strokeWidth={1.5} />
                        </div>
                    ))}
                </div>

                {/* Mobile Header */}
                <div className="md:hidden relative z-10 flex flex-col items-center mb-7 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center shadow-lg border border-slate-100 mb-4 p-2.5">
                        <img src={logoUrl} alt={centerName} onError={handleLogoError} className="w-full h-full object-contain rounded-xl" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{centerName}</h2>
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.18em] mt-2">Management System Login</p>
                </div>

                {/* Login Card */}
                <div className="mx-auto w-full max-w-[420px] relative z-10">
                    <div className="bg-white/90 backdrop-blur-xl py-8 px-6 sm:px-9 rounded-3xl shadow-[0_20px_60px_-15px_rgba(15,23,42,0.1)] border border-white ring-1 ring-slate-200/70">
                        <div className="mb-7">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold uppercase tracking-wider mb-3">
                                <Lock className="w-3 h-3" />
                                <span>Account Sign In</span>
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Welcome back</h2>
                            <p className="text-sm text-slate-500 mt-1.5 font-medium">
                                Enter your credentials to access your dashboard.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm font-semibold text-center shadow-sm">
                                {status}
                            </div>
                        )}

                        <form className="space-y-5" onSubmit={submit}>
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
                                        } rounded-xl bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:ring-4 text-sm font-semibold text-slate-900 transition-all duration-200 outline-none`}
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
                                        } rounded-xl bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:ring-4 text-sm font-semibold text-slate-900 transition-all duration-200 outline-none`}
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

                            <div className="pt-1">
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

                    <p className="md:hidden text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-6">
                        Powered by <span className="text-slate-600 font-black">DSRZone</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
