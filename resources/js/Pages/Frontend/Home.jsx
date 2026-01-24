import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';

// --- භාෂා දත්ත ---
const content = {
    en: {
        schoolName: "Sisira Driving",
        heroTitle: "Transform Your Driving Abilities with Experts.",
        heroDesc: "Professional driving education with 20+ years of excellence. We stand for quality, safety, and credibility.",
        btn: { start: "Get Started", learn: "Learn More", login: "Login" },
        sections: {
            services: "High-Impact Service For Better Driving.",
            about: "The perfect driving school with latest & pure vehicles.",
            process: "Transform the driving with smart process.",
            courses: "Educational Driving Courses For All.",
            team: "Our Expert Drivers Ready For Driving.",
        }
    },
    si: {
        schoolName: "සිසිර රියදුරු",
        heroTitle: "ප්‍රවීණයන් සමඟ ඔබේ රිය පැදවීමේ හැකියාව ඔප්නංවා ගන්න.",
        heroDesc: "වසර 20ක විශ්වාසනීය සහ විශිෂ්ටතම රියදුරු පුහුණුව. ගුණාත්මකභාවය සහ ආරක්ෂාව අපේ අරමුණයි.",
        btn: { start: "දැන්ම පටන් ගන්න", learn: "වැඩි විස්තර", login: "ඇතුල් වන්න" },
        sections: {
            services: "විශිෂ්ටතම රියදුරු පුහුණු සේවාවන්.",
            about: "නවීනතම වාහන සහිත පරිපූර්ණ රියදුරු පාසල.",
            process: "අපේ ක්‍රමානුකූල පුහුණු වැඩපිළිවෙළ.",
            courses: "සැමට ගැලපෙන රියදුරු පාඨමාලා.",
            team: "අපේ ප්‍රවීණ රියදුරු උපදේශකවරු.",
        }
    }
};

// SVG Icons (No external library needed to prevent white screen)
const IconSteering = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 12L12 2"/><path d="M12 12L4.5 16.5"/><path d="M12 12L19.5 16.5"/></svg>;

export default function Home({ categories = [], branches = [] }) {
    const [lang, setLang] = useState('si');
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const t = content[lang];

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-orange-100 scroll-smooth">
            <Head title="Sisira Driving Training School" />

            {/* --- 1. NAVBAR --- */}
            <nav className={`fixed top-0 w-full z-[100] transition-all duration-500 px-6 py-4`}>
                <div className={`max-w-7xl mx-auto flex justify-between items-center px-8 py-4 rounded-[2rem] border transition-all ${scrolled ? 'bg-white/80 backdrop-blur-xl border-slate-200 shadow-2xl' : 'bg-transparent border-transparent'}`}>
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg"><IconSteering /></div>
                        <span className="font-black text-2xl tracking-tighter uppercase tracking-widest">{t.schoolName}</span>
                    </div>
                    <div className="hidden lg:flex gap-8 text-[11px] font-black uppercase tracking-widest text-slate-500">
                        <a href="#home" className="hover:text-blue-600 transition-colors">Home</a>
                        <a href="#services" className="hover:text-blue-600 transition-colors">Services</a>
                        <a href="#about" className="hover:text-blue-600 transition-colors">About</a>
                        <a href="#courses" className="hover:text-blue-600 transition-colors">Classes</a>
                        <a href="#contact" className="hover:text-blue-600 transition-colors">Contact</a>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={() => setLang(lang === 'si' ? 'en' : 'si')} className="text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest">{lang === 'si' ? 'English' : 'සිංහල'}</button>
                        <Link href="/login" className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-blue-600 transition-all text-[10px] uppercase tracking-widest">{t.btn.login}</Link>
                    </div>
                </div>
            </nav>

            {/* --- 2. HERO SECTION --- */}
            <section id="home" className="relative pt-48 pb-20 px-6 min-h-screen flex items-center bg-white overflow-hidden">
                <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-16 items-center">
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-50 text-orange-600 rounded-full text-[10px] font-black mb-8 tracking-[0.2em] uppercase border border-orange-100 shadow-sm">
                            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></span> Professional Driving Training
                        </div>
                        <h1 className="text-6xl md:text-[5.5rem] font-black mb-8 leading-[1] text-slate-900 tracking-tighter">
                            {t.heroTitle}
                        </h1>
                        <p className="text-xl text-slate-500 mb-12 font-medium leading-relaxed max-w-lg">
                            {t.heroDesc}
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/register" className="bg-orange-500 text-white px-12 py-6 rounded-2xl text-sm font-black shadow-2xl shadow-orange-200 hover:bg-orange-600 transition-all uppercase tracking-widest">{t.btn.start}</Link>
                            <button className="bg-slate-100 text-slate-900 px-12 py-6 rounded-2xl text-sm font-black hover:bg-slate-200 transition-all uppercase tracking-widest">{t.btn.learn}</button>
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 bg-blue-600/5 blur-[100px] rounded-full translate-x-10"></div>
                        <img src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2000" className="rounded-[4rem] shadow-2xl w-full h-[600px] object-cover relative z-10 border-8 border-white" alt="Car" />
                    </div>
                </div>
            </section>

            {/* --- 3. SERVICES SECTION --- */}
            <section id="services" className="py-32 px-6 bg-slate-50">
                <div className="max-w-7xl mx-auto text-center mb-24">
                    <span className="text-orange-500 font-black text-xs uppercase tracking-widest">Our Expertise</span>
                    <h2 className="text-5xl font-black mt-4 uppercase tracking-tighter italic leading-tight">
                        {t.sections.services}
                    </h2>
                </div>
                <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-10">
                    {[
                        { title: "Motorcycle Training", icon: "🏍️" },
                        { title: "Heavy Vehicle", icon: "🚛" },
                        { title: "Theory Classes", icon: "📚" }
                    ].map((s, i) => (
                        <div key={i} className="group bg-white p-12 rounded-[3.5rem] shadow-xl hover:shadow-2xl transition-all duration-500 border border-slate-100 hover:bg-blue-600">
                            <div className="text-5xl mb-8 group-hover:scale-110 transition-transform">{s.icon}</div>
                            <h3 className="text-2xl font-black mb-4 uppercase group-hover:text-white">{s.title}</h3>
                            <p className="text-slate-400 group-hover:text-blue-100 text-sm font-medium mb-8">Professional training with patients and experts.</p>
                            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-blue-600 group-hover:bg-white transition-all">→</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* --- 4. ABOUT US SECTION --- */}
            <section id="about" className="py-32 px-6 bg-white overflow-hidden relative">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-24 items-center">
                    <div className="relative">
                        <img src="https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=2000" className="rounded-[4rem] h-[500px] w-full object-cover shadow-2xl" alt="Driving" />
                        <div className="absolute top-10 right-10 w-24 h-24 bg-blue-600 rounded-full border-[8px] border-white flex items-center justify-center text-white font-black italic shadow-2xl">Sisira</div>
                    </div>
                    <div>
                        <span className="text-orange-500 font-black text-xs uppercase tracking-widest underline decoration-4 underline-offset-8">Perfect Driving School</span>
                        <h2 className="text-5xl font-black mt-8 leading-tight uppercase tracking-tighter mb-8">
                            {t.sections.about}
                        </h2>
                        <p className="text-lg text-slate-500 mb-10 leading-relaxed font-medium">We stand for quality, safety, and patient instructors. Our mission is to transform you into a skilled and responsible driver.</p>
                        <ul className="grid grid-cols-2 gap-y-4 gap-x-8 mb-12">
                            {['Modern Vehicles', 'Qualified Staff', 'Flexible Hours', 'Official Records'].map(item => (
                                <li key={item} className="flex items-center gap-3 font-black text-[11px] uppercase tracking-widest text-slate-400">
                                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span> {item}
                                </li>
                            ))}
                        </ul>
                        <button className="bg-slate-900 text-white px-12 py-5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all">Discover More</button>
                    </div>
                </div>
            </section>

            {/* --- 5. SMART PROCESS SECTION --- */}
            <section id="process" className="py-32 px-6 bg-slate-900 text-white rounded-[5rem] mx-6">
                <div className="max-w-7xl mx-auto text-center mb-24">
                    <span className="text-blue-400 font-black text-xs uppercase tracking-widest">Training Flow</span>
                    <h2 className="text-5xl font-black mt-4 uppercase tracking-tighter leading-tight italic">
                        {t.sections.process}
                    </h2>
                </div>
                <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-16 relative">
                    {[
                        { title: "Select Your Plan", desc: "Choose the vehicle categories." },
                        { title: "Official Enrollment", desc: "Register with NIC and Medicals." },
                        { title: "Start Training", desc: "Get on the road with experts." }
                    ].map((step, i) => (
                        <div key={i} className="relative z-10 text-center">
                            <div className="text-9xl font-black text-white/[0.03] absolute -top-16 left-1/2 -translate-x-1/2 italic">{i+1}</div>
                            <div className="w-14 h-14 bg-white rounded-full mx-auto mb-8 border-[6px] border-slate-700 shadow-2xl"></div>
                            <h3 className="text-xl font-black uppercase mb-4 tracking-tight italic">{step.title}</h3>
                            <p className="text-slate-500 text-sm font-medium px-10 italic">{step.desc}</p>
                        </div>
                    ))}
                    <div className="hidden lg:block absolute top-[28px] left-0 w-full h-[1px] bg-white/5"></div>
                </div>
            </section>

            {/* --- 6. BRANCHES SECTION --- */}
            <section className="py-32 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:row justify-between items-end mb-20 gap-8">
                        <h2 className="text-6xl font-black tracking-tighter uppercase italic leading-none">Find Our <br/> <span className="text-blue-600 underline decoration-8 underline-offset-8">Branches.</span></h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {branches?.length > 0 ? branches.map(b => (
                            <div key={b.id} className="bg-slate-50 p-10 rounded-[3.5rem] border border-slate-100 hover:bg-white hover:shadow-2xl transition-all group">
                                <div className="text-3xl mb-6">📍</div>
                                <h3 className="text-2xl font-black mb-4 uppercase tracking-tighter">{b.name}</h3>
                                <p className="text-slate-400 font-medium text-xs mb-8 uppercase tracking-widest">{b.address || 'Monaragala District'}</p>
                                <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center group-hover:bg-blue-600 transition-all">→</div>
                            </div>
                        )) : (
                            <div className="col-span-4 py-20 text-center text-slate-300 font-black uppercase italic tracking-widest">Locations Loading...</div>
                        )}
                    </div>
                </div>
            </section>

            {/* --- 7. FOOTER SECTION --- */}
            <footer id="contact" className="bg-slate-950 text-white pt-32 pb-12 px-6 rounded-t-[5rem] md:rounded-t-[8rem]">
                <div className="max-w-7xl mx-auto grid lg:grid-cols-4 gap-16 mb-24">
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-3 mb-10">
                            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-xl shadow-blue-500/20"><IconSteering /></div>
                            <span className="font-black text-3xl tracking-tighter uppercase italic">{t.schoolName}</span>
                        </div>
                        <h2 className="text-7xl font-black tracking-tighter leading-[0.9] uppercase italic text-white/90">Master the <br/> <span className="text-orange-500 underline decoration-4 underline-offset-8 italic">Roads.</span></h2>
                    </div>
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-10 text-slate-600 italic">Quick Access</h3>
                        <ul className="space-y-4 text-slate-400 font-black uppercase italic text-xs tracking-widest">
                            <li><a href="#" className="hover:text-blue-500">About Our Academy</a></li>
                            <li><a href="#" className="hover:text-blue-500">License Categories</a></li>
                            <li><a href="#" className="hover:text-blue-500">Privacy Policy</a></li>
                            <li><a href="#" className="hover:text-blue-500">Contact Us</a></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-10 text-slate-600 italic">Connect</h3>
                        <div className="space-y-6 text-xl font-black italic">
                            <div>+94 76 699 4965</div>
                            <div className="text-sm text-slate-500">No. 123, Main Road, <br/> Monaragala, Sri Lanka.</div>
                        </div>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto pt-12 border-t border-white/5 flex flex-col md:row justify-between items-center gap-6 opacity-30">
                    <span className="text-[10px] font-black uppercase tracking-[0.5em] italic">© 2026 Sisira Driving Training School</span>
                    <span className="text-[10px] font-black uppercase tracking-[0.5em] italic">Crafted with Excellence</span>
                </div>
            </footer>
        </div>
    );
}