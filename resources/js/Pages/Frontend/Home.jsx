import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';

// භාෂා දත්ත
const content = {
    en: {
        schoolName: "Sisira Driving",
        heroTitle: "Master the Road with Sisira.",
        heroDesc: "Premier driving education in Monaragala. Join 35,000+ successful drivers who started their journey with us.",
        aboutTitle: "Why Choose Our School?",
        aboutDesc: "We provide modern vehicles, patient instructors, and a stress-free learning environment tailored to your needs.",
        btn: { register: "Start Journey", login: "Student Login" },
        menu: ["Home", "About", "Classes", "Branches", "Contact"],
        stats: ["Success Rate: 99%", "Experience: 20+ Yrs", "Instructors: 15+"]
    },
    si: {
        schoolName: "සිසිර රියදුරු",
        heroTitle: "විශ්වාසවන්තව පාරට බහින්න.",
        heroDesc: "මොනරාගල ප්‍රමුඛතම රියදුරු පාසල. අප සමඟ එක්වූ 35,000කට අධික සාර්ථක රියදුරන් අතරට ඔබත් එක්වන්න.",
        aboutTitle: "අපව තෝරාගත යුත්තේ ඇයි?",
        aboutDesc: "අලුත්ම වාහන, ඉවසිලිවන්ත ගුරුවරුන් සහ ඔබට ගැලපෙන පහසු පුහුණු කාලසටහන් අපි සපයන්නෙමු.",
        btn: { register: "දැන්ම පටන් ගන්න", login: "ඇතුල් වන්න" },
        menu: ["මුලට", "අප ගැන", "පන්ති", "ශාඛා", "සම්බන්ධ වන්න"],
        stats: ["සමත් වීමේ ප්‍රතිශතය: 99%", "පළපුරුද්ද: වසර 20+", "ගුරුවරුන්: 15+"]
    }
};

const IconSteering = () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 12L12 2"/><path d="M12 12L4.5 16.5"/><path d="M12 12L19.5 16.5"/></svg>;

export default function Home({ categories = [], branches = [] }) {
    const [lang, setLang] = useState(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (!lang) {
        return (
            <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1449960232330-79ba99d70d41?q=80&w=2000')] bg-cover bg-center opacity-20 scale-110"></div>
                <div className="relative z-10 bg-white/5 backdrop-blur-3xl p-10 md:p-16 rounded-[3rem] border border-white/10 shadow-2xl max-w-lg w-full scale-in-center">
                    <h1 className="text-4xl font-black text-white mb-10 tracking-tighter uppercase italic">Sisira Driving School</h1>
                    <div className="grid gap-5">
                        <button onClick={() => setLang('si')} className="py-5 bg-white/10 hover:bg-blue-600 text-white rounded-2xl border border-white/10 transition-all font-black tracking-widest uppercase italic">සිංහල</button>
                        <button onClick={() => setLang('en')} className="py-5 bg-white/10 hover:bg-blue-600 text-white rounded-2xl border border-white/10 transition-all font-black tracking-widest uppercase italic">English</button>
                    </div>
                </div>
            </div>
        );
    }

    const t = content[lang];

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 scroll-smooth">
            <Head title={t.heroTitle} />

            {/* --- Floating Navbar --- */}
            <nav className={`fixed top-0 w-full z-[100] transition-all duration-500 px-6 py-4`}>
                <div className={`max-w-7xl mx-auto flex justify-between items-center px-8 py-4 rounded-[2rem] border transition-all ${scrolled ? 'bg-white/80 backdrop-blur-xl border-slate-200 shadow-2xl' : 'bg-transparent border-transparent'}`}>
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg"><IconSteering /></div>
                        <span className="font-black text-2xl tracking-tighter uppercase">{t.schoolName}</span>
                    </div>
                    <div className="hidden lg:flex gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                        {t.menu.map(m => <a key={m} href={`#${m.toLowerCase()}`} className="hover:text-blue-600 transition-colors">{m}</a>)}
                    </div>
                    <Link href="/login" className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-600 transition-all text-[10px] uppercase tracking-widest shadow-xl">{t.btn.login}</Link>
                </div>
            </nav>

            {/* --- Hero Section with Background Image --- */}
            <header className="relative h-screen min-h-[700px] flex items-center px-6 overflow-hidden bg-slate-900">
                <img src="https://images.unsplash.com/photo-1517524206127-48bbd36250d7?q=80&w=2000" className="absolute inset-0 w-full h-full object-cover opacity-60" alt="Hero" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/60 to-transparent"></div>
                
                <div className="max-w-7xl mx-auto w-full relative z-10">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-3 px-5 py-2 bg-blue-600/20 text-blue-400 rounded-full text-[10px] font-black mb-8 tracking-[0.3em] uppercase border border-blue-500/30 backdrop-blur-md">
                            Certified Excellence
                        </div>
                        <h1 className="text-6xl md:text-[6.5rem] font-black mb-8 leading-[0.9] text-white tracking-tighter drop-shadow-2xl">
                            {t.heroTitle.split(' ').slice(0, -1).join(' ')} <br/>
                            <span className="text-blue-500 italic">{t.heroTitle.split(' ').pop()}</span>
                        </h1>
                        <p className="text-xl text-slate-300 mb-12 font-medium leading-relaxed max-w-xl">
                            {t.heroDesc}
                        </p>
                        <div className="flex flex-wrap gap-6 items-center">
                            <Link href="/register" className="bg-blue-600 text-white px-12 py-6 rounded-[2.5rem] text-lg font-black shadow-[0_20px_50px_rgba(37,99,235,0.4)] hover:bg-blue-700 hover:-translate-y-1 transition-all uppercase tracking-widest">{t.btn.register}</Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* --- Stats Banner --- */}
            <section className="bg-white py-12 border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                    {t.stats.map((s, i) => (
                        <div key={i} className="text-lg font-black uppercase tracking-widest text-slate-400">{s}</div>
                    ))}
                </div>
            </section>

            {/* --- About Section with Image --- */}
            <section id="about" className="py-32 px-6">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-blue-600 rounded-[4rem] rotate-3 group-hover:rotate-0 transition-transform duration-500"></div>
                        <img src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1000" className="relative z-10 rounded-[4rem] -rotate-3 group-hover:rotate-0 transition-transform duration-500 shadow-2xl h-[500px] w-full object-cover" alt="About" />
                    </div>
                    <div>
                        <h2 className="text-5xl font-black mb-8 tracking-tighter uppercase italic">{t.aboutTitle}</h2>
                        <p className="text-xl text-slate-500 mb-10 leading-relaxed font-medium">{t.aboutDesc}</p>
                        <ul className="space-y-4">
                            {['Qualified Instructors', 'Flexible Timings', 'Latest Model Vehicles'].map((item, i) => (
                                <li key={i} className="flex items-center gap-4 text-slate-900 font-bold">
                                    <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center">✓</div>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* --- Classes Section with Grid Images --- */}
            <section id="classes" className="py-32 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-[5rem] font-black text-center mb-24 tracking-tighter uppercase italic opacity-10">Training Classes</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {categories?.map((cat, i) => (
                            <div key={cat.id} className="bg-white rounded-[3.5rem] overflow-hidden shadow-2xl shadow-slate-200/50 group border border-white">
                                <div className="h-64 overflow-hidden relative">
                                    <img src={`https://images.unsplash.com/photo-1580273916550-e323be2ae537?q=80&w=1000&auto=format&fit=crop`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={cat.name} />
                                    <div className="absolute inset-0 bg-blue-600/20 group-hover:bg-transparent transition-colors"></div>
                                    <div className="absolute top-6 right-6 bg-white px-4 py-2 rounded-2xl font-black text-2xl shadow-lg">{cat.letter}</div>
                                </div>
                                <div className="p-10">
                                    <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">{cat.name}</h3>
                                    <p className="text-slate-400 font-medium text-sm leading-relaxed mb-8">Professional training module designed for mastery and safety on every road.</p>
                                    <Link href="/register" className="text-blue-600 font-black uppercase tracking-widest text-xs flex items-center gap-2 group-hover:gap-4 transition-all">Learn More <span>→</span></Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- Gallery Grid Section --- */}
            <section className="py-32 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-[600px]">
                        <div className="col-span-2 row-span-2 rounded-[3rem] overflow-hidden"><img src="https://images.unsplash.com/photo-1506015391300-4802dc74de2e?q=80&w=1000" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" /></div>
                        <div className="rounded-[2.5rem] overflow-hidden"><img src="https://images.unsplash.com/photo-1517524206127-48bbd36250d7?q=80&w=1000" className="w-full h-full object-cover" /></div>
                        <div className="rounded-[2.5rem] overflow-hidden"><img src="https://images.unsplash.com/photo-1449960232330-79ba99d70d41?q=80&w=1000" className="w-full h-full object-cover" /></div>
                        <div className="col-span-2 rounded-[3rem] overflow-hidden"><img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1000" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" /></div>
                    </div>
                </div>
            </section>

            {/* --- Branches Tab Section --- */}
            <section id="branches" className="py-32 px-6 bg-slate-950 text-white rounded-t-[5rem] md:rounded-t-[8rem]">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-6xl font-black mb-20 tracking-tighter uppercase italic text-blue-500">Our Network.</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {branches?.map(b => (
                            <div key={b.id} className="bg-white/5 border border-white/10 p-10 rounded-[3rem] backdrop-blur-xl hover:bg-white/10 transition-all">
                                <h3 className="text-2xl font-black mb-4 uppercase">{b.name}</h3>
                                <p className="text-slate-400 font-medium mb-8">📍 {b.address}</p>
                                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Main Office</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- Footer --- */}
            <footer className="bg-slate-950 text-white pt-20 pb-12 px-6 border-t border-white/5">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
                    <div className="flex items-center gap-3">
                        <IconSteering />
                        <span className="font-black text-2xl tracking-tighter uppercase italic">Sisira Driving School</span>
                    </div>
                    <div className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 italic">© 2026 Crafted with Excellence</div>
                </div>
            </footer>
        </div>
    );
}