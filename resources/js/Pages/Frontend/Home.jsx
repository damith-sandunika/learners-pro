import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import {
    Phone,
    ChevronRight,
    ChevronLeft,
    CheckCircle2,
    Play,
    Users,
    Shield,
    Award,
    ArrowRight,
    Menu,
    X,
    MapPin,
    Mail,
    Facebook,
    Twitter,
    Instagram,
    Youtube,
    Globe,
    Languages
} from 'lucide-react';

const NavLink = ({ href, children, scrolled }) => (
    <a
        href={href}
        className={`text-sm font-semibold transition-colors hover:text-brand-maroon ${scrolled ? 'text-brand-navy' : 'text-slate-700'}`}
    >
        {children}
    </a>
);

const PLACEHOLDER_AVATAR = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600';
const TEAM_SLIDER_AUTO_MS = 3000;

function chunkBy(arr, size) {
    if (!arr?.length) return [];
    return arr.reduce((acc, _, i) => (i % size ? acc : [...acc, arr.slice(i, i + size)]), []);
}

function TeamCard({ member, placeholderAvatar }) {
    return (
        <div className="group bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-[inset_0_0_24px_rgba(0,0,0,0.04)] hover:shadow-premium hover:border-brand-maroon transition-all duration-300 h-full flex flex-col text-center">
            <div className="aspect-[4/3] overflow-hidden bg-slate-100 shrink-0">
                <img
                    src={member.profile_photo_url || placeholderAvatar}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    alt={member.name}
                    onError={(e) => { e.target.src = placeholderAvatar; e.target.onerror = null; }}
                />
            </div>
            <div className="p-5 md:p-8 flex-1 flex flex-col items-center">
                <span className="inline-block px-4 py-1.5 rounded-full text-[10px] font-bold bg-brand-maroon-soft text-brand-maroon-light mb-3 tracking-widest uppercase">
                    {member.role_label}
                </span>
                <h4 className="text-xl font-black text-brand-navy mb-2 tracking-tight">{member.name}</h4>
                {member.branch_name && (
                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                        <MapPin size={14} className="text-brand-maroon" />
                        {member.branch_name}
                    </div>
                )}
            </div>
        </div>
    );
}

function TeamSlider({ members, placeholderAvatar }) {
    const [slide, setSlide] = useState(0);
    const [cardsPerView, setCardsPerView] = useState(2);
    const timerRef = useRef(null);

    useEffect(() => {
        const mq = (n) => window.matchMedia(n);
        const update = () => {
            if (mq('(min-width: 768px)').matches) setCardsPerView(2);
            else setCardsPerView(1); // mobile: 1 card per slide
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    const chunks = chunkBy(members, cardsPerView);
    const totalSlides = Math.max(1, chunks.length);

    const goNext = () => setSlide((s) => (s + 1) % totalSlides);
    const goPrev = () => setSlide((s) => (s - 1 + totalSlides) % totalSlides);

    const startTimer = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (totalSlides > 1) {
            timerRef.current = setInterval(() => setSlide((s) => (s + 1) % totalSlides), TEAM_SLIDER_AUTO_MS);
        }
    };

    useEffect(() => {
        setSlide((s) => (s >= totalSlides ? Math.max(0, totalSlides - 1) : s));
    }, [totalSlides]);

    useEffect(() => {
        startTimer();
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [totalSlides]);

    const handlePrev = () => { goPrev(); startTimer(); };
    const handleNext = () => { goNext(); startTimer(); };

    if (!members?.length) return null;

    const isSingleSlide = chunks.length <= 1;
    const lastChunk = chunks[chunks.length - 1];
    const lastChunkSmall = lastChunk && lastChunk.length < cardsPerView;

    return (
        <div className="relative mt-10 mb-10">
            {/* Card slider: 1 card mobile, 2 cards tablet/desktop */}
            <div className="overflow-hidden rounded-2xl w-full" style={{ minHeight: '320px' }}>
                <div
                    className="flex transition-[transform] duration-500 ease-out will-change-transform"
                    style={{ transform: `translateX(-${slide * 100}%)` }}
                >
                    {chunks.map((chunk, chunkIndex) => {
                        const isSmallChunk = isSingleSlide && chunk.length < cardsPerView;
                        return (
                            <div
                                key={chunkIndex}
                                className="w-full flex-shrink-0 px-1 flex justify-center"
                                style={{ minWidth: 0 }}
                            >
                                <div className="flex flex-wrap justify-center gap-4 md:gap-6 max-w-full">
                                    {chunk.map((member) => (
                                        <div key={member.id} className="w-[280px] flex-shrink-0">
                                            <TeamCard member={member} placeholderAvatar={placeholderAvatar} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Slider controls: arrows + dots (always show when more than one slide) */}
            {totalSlides > 1 && (
                <>
                    <button
                        type="button"
                        onClick={handlePrev}
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 md:-translate-x-3 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-white border-2 border-slate-200 shadow-xl flex items-center justify-center text-slate-700 hover:bg-brand-maroon hover:text-white hover:border-brand-maroon transition-all"
                        aria-label="Previous slide"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        type="button"
                        onClick={handleNext}
                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 md:translate-x-3 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-white border-2 border-slate-200 shadow-xl flex items-center justify-center text-slate-700 hover:bg-brand-maroon hover:text-white hover:border-brand-maroon transition-all"
                        aria-label="Next slide"
                    >
                        <ChevronRight size={24} />
                    </button>
                    <div className="flex justify-center gap-2 mt-8 flex-wrap">
                        {chunks.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => { setSlide(i); startTimer(); }}
                                className={`h-2.5 rounded-full transition-all flex-shrink-0 ${i === slide ? 'bg-brand-maroon w-8' : 'bg-slate-300 w-2.5 hover:bg-slate-400'}`}
                                aria-label={`Go to slide ${i + 1}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

// Normalize team array from props (backend may send array or object with numeric keys)
function toTeamArray(value) {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    return Object.values(value);
}

const TRANSLATIONS = {
    en: {
        home: 'Home', about: 'About', courses: 'Courses', branches: 'Branches', contact: 'Contact',
        heroBadge: 'Driving Safety Excellence',
        heroTitle1: 'Transform Your', heroTitle2: 'Driving Abilities', heroTitle3: 'With Experts.',
        heroSubtitle: 'Professional driving education with 20+ years of excellence. We stand for quality, safety, and credibility in every lesson we deliver.',
        discoverMore: 'Discover More', watchVideo: 'Watch Video',
        students: 'Students', instructors: 'Instructors', branchesLabel: 'Branches',
        whyChooseUs: 'Why Choose US', aboutTitle: 'The Perfect Driving School With Latest Models.',
        aboutText: 'We provide a wide range of luxury and standard vehicles for your training. Our instructors are patient, professional, and dedicated to your success on the road.',
        education: 'Education', coursesTitle: 'Educational Training Courses For All.',
        coursesSub: 'Pick the right class that fits your schedule and skill level. We offer everything from motorcycle to heavy truck training.',
        ourTeam: 'Our Team', teamTitle: 'Meet the people behind your training', teamSub: 'Experienced leadership and instructors dedicated to your success on the road.',
        companyCeo: 'Company CEO', branchManagers: 'Branch Managers', instructorsLabel: 'Instructors',
        accessUs: 'Access US', branchesTitle: 'Our Local Branches.', contactUs: 'Contact Us',
        getInTouch: 'Get In Touch', selectLanguage: 'Select your language',
        getStarted: 'Get Started', backToBranches: 'Back to Branches', backToStaff: 'Back to Staff',
        quickLinks: 'Quick Links', support: 'Support', newsletter: 'Newsletter',
        allRights: '© 2026 Sisira Driving. All rights Reserved',
    },
    si: {
        home: 'මුල් පිටුව', about: 'අපි ගැන', courses: 'පාඨමාලා', branches: 'ශාඛා', contact: 'අමතන්න',
        heroBadge: 'රිය ධාවන ආරක්ෂාව',
        heroTitle1: 'ඔබේ', heroTitle2: 'රිය ධාවන හැකියා', heroTitle3: 'විශේෂඥයින් සමඟ වැඩිදියුණු කරන්න.',
        heroSubtitle: 'වෘත්තීය රිය ධාවන අධ්‍යාපනය 20+ වසර. ගුණාත්මක භාවය, ආරක්ෂාව සහ විශ්වාසනීයත්වය.',
        discoverMore: 'තවත් දැනගන්න', watchVideo: 'වීඩියෝව බලන්න',
        students: 'ශිෂ්‍යයන්', instructors: 'උපදේශකයන්', branchesLabel: 'ශාඛා',
        whyChooseUs: 'අප තෝරා ගන්නේ ඇයි', aboutTitle: 'අලුත්ම රථ සහිත පරිපූර්ණ රිය ධාවන පාසල.',
        aboutText: 'ඔබේ පුහුණුව සඳහා විලාසිතා සහ සම්මත වාහන පරාසය. අපගේ උපදේශකයන් ඉවසිල්ලෙන් සහ වෘත්තීයව ක්‍රියා කරයි.',
        education: 'අධ්‍යාපනය', coursesTitle: 'සියල්ලන්ටම අධ්‍යාපන පාඨමාලා.',
        coursesSub: 'ඔබේ කාල සටහනට සහ හැකියාවට ගැලපෙන පන්තිය තෝරන්න. මෝටර් සයිකල් සිට බර රථ පුහුණුව දක්වා.',
        ourTeam: 'අපගේ කණ්ඩායම', teamTitle: 'ඔබේ පුහුණුව පිටුපස අය', teamSub: 'අත්දැකීම් සහිත නායකත්වය සහ උපදේශකයන්.',
        companyCeo: 'සමාගම් CEO', branchManagers: 'ශාඛා කළමනාකාරීන්', instructorsLabel: 'උපදේශකයන්',
        accessUs: 'අපව සොයන්න', branchesTitle: 'අපගේ ශාඛා.', contactUs: 'අමතන්න',
        getInTouch: 'අමතන්න', selectLanguage: 'ඔබේ භාෂාව තෝරන්න',
        getStarted: 'ආරම්භ කරන්න', backToBranches: 'ශාඛා වෙත', backToStaff: 'කාර්ය මණ්ඩලය',
        quickLinks: 'ඉක්මන් සබැඳි', support: 'උදව්', newsletter: 'පුවත් පත්',
        allRights: '© 2026 Sisira Driving. සියලු අයිතිවාසිකම් ඇත.',
    },
    ta: {
        home: 'முகப்பு', about: 'எங்களைப் பற்றி', courses: 'படிப்புகள்', branches: 'கிளைகள்', contact: 'தொடர்பு',
        heroBadge: 'ஓட்டுநர் பாதுகாப்பு சிறப்பு',
        heroTitle1: 'உங்கள்', heroTitle2: 'ஓட்டுநர் திறன்களை', heroTitle3: 'நிபுணர்களுடன் மேம்படுத்துங்கள்.',
        heroSubtitle: '20+ ஆண்டுகள் சிறப்பான வாகன ஓட்டுப் பயிற்சி. தரம், பாதுகாப்பு மற்றும் நம்பகத்தன்மை.',
        discoverMore: 'மேலும் அறியுங்கள்', watchVideo: 'வீடியோ பார்க்க',
        students: 'மாணவர்கள்', instructors: 'பயிற்சியாளர்கள்', branchesLabel: 'கிளைகள்',
        whyChooseUs: 'எங்களை ஏன் தேர்வு செய்யுங்கள்', aboutTitle: 'சமீபத்திய மாடல்களுடன் சரியான ஓட்டுநர் பள்ளி.',
        aboutText: 'உங்கள் பயிற்சிக்கு வாகனங்களின் வரம்பு. எங்கள் பயிற்சியாளர்கள் பொறுமையாகவும் திறமையாகவும் உள்ளனர்.',
        education: 'கல்வி', coursesTitle: 'அனைவருக்கும் பயிற்சி படிப்புகள்.',
        coursesSub: 'உங்கள் அட்டவணைக்கும் திறனுக்கும் ஏற்ற வகுப்பைத் தேர்ந்தெடுங்கள்.',
        ourTeam: 'எங்கள் குழு', teamTitle: 'உங்கள் பயிற்சி பின்னால் உள்ளவர்கள்', teamSub: 'அனுபவம் வாய்ந்த தலைமை மற்றும் பயிற்சியாளர்கள்.',
        companyCeo: 'நிறுவன CEO', branchManagers: 'கிளை மேலாளர்கள்', instructorsLabel: 'பயிற்சியாளர்கள்',
        accessUs: 'எங்களை அணுகுங்கள்', branchesTitle: 'எங்கள் கிளைகள்.', contactUs: 'தொடர்பு கொள்ளுங்கள்',
        getInTouch: 'தொடர்பு கொள்ளுங்கள்', selectLanguage: 'உங்கள் மொழியைத் தேர்ந்தெடுங்கள்',
        getStarted: 'தொடங்குங்கள்', backToBranches: 'கிளைகளுக்கு', backToStaff: 'ஊழியர்கள்',
        quickLinks: 'விரைவு இணைப்புகள்', support: 'ஆதரவு', newsletter: 'செய்திமடல்',
        allRights: '© 2026 Sisira Driving. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    },
};

const LanguageModal = ({ isOpen, onClose, currentLang }) => {
    if (!isOpen) return null;
    const langs = [
        { code: 'en', label: 'English', native: 'English', desc: 'Standard' },
        { code: 'si', label: 'Sinhala', native: 'සිංහල', desc: 'Native' },
        { code: 'ta', label: 'Tamil', native: 'தமிழ்', desc: 'Local' },
    ];
    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-brand-navy/60 backdrop-blur-2xl animate-in fade-in duration-500" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-xl rounded-[3rem] overflow-hidden shadow-2xl border-4 border-brand-maroon-soft animate-in zoom-in-95 slide-in-from-bottom-10 duration-500">
                <div className="bg-brand-navy p-10 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-maroon/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    <div className="relative z-10 inline-flex items-center justify-center w-20 h-20 bg-brand-maroon-soft rounded-[1.8rem] mb-6 shadow-2xl border-4 border-white/10 transform -rotate-12 group">
                        <Globe size={40} className="text-brand-maroon" />
                    </div>
                    <h2 className="relative z-10 text-3xl font-black text-white uppercase tracking-tighter leading-none mb-2">Select Language</h2>
                    <p className="relative z-10 text-brand-maroon-light text-[10px] font-black uppercase tracking-[0.4em]">Sisira Driving Academy</p>
                </div>
                <div className="p-8 grid gap-4">
                    {langs.map((l) => (
                        <Link
                            key={l.code}
                            href={`/${l.code}`}
                            className={`group flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all ${currentLang === l.code ? 'border-brand-maroon bg-brand-maroon-soft' : 'border-slate-50 bg-slate-50 hover:border-brand-navy hover:bg-white'}`}
                            onClick={onClose}
                        >
                            <div className="flex items-center gap-6">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl border-2 transition-all ${currentLang === l.code ? 'bg-brand-maroon text-white border-white/20' : 'bg-white text-brand-navy border-slate-100 group-hover:bg-brand-navy group-hover:text-white'}`}>
                                    {l.native.charAt(0)}
                                </div>
                                <div className="flex flex-col text-left">
                                    <span className={`text-2xl font-black tracking-tighter leading-none ${currentLang === l.code ? 'text-brand-maroon' : 'text-brand-navy'}`}>{l.native}</span>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">{l.label}</span>
                                </div>
                            </div>
                            <ChevronRight size={20} className={currentLang === l.code ? 'text-brand-maroon' : 'text-slate-300'} />
                        </Link>
                    ))}
                </div>
                <button onClick={onClose} className="absolute top-8 right-8 text-white/30 hover:text-white p-2"><X size={28} /></button>
            </div>
        </div>
    );
};

export default function Home(props) {
    const page = usePage();
    const pageProps = page?.props ?? props ?? {};
    const contentLang = pageProps.lang || 'en';
    const t = TRANSLATIONS[contentLang] || TRANSLATIONS.en;
    const categories = pageProps.categories ?? [];
    const branches = pageProps.branches ?? [];
    const teamCeos = toTeamArray(pageProps.teamCeos);
    const teamBranchManagers = toTeamArray(pageProps.teamBranchManagers);
    const teamInstructors = toTeamArray(pageProps.teamInstructors);
    const stats = pageProps.stats ?? {};

    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeHeroImg, setActiveHeroImg] = useState(0);
    const [isLangModalOpen, setIsLangModalOpen] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveHeroImg(prev => (prev + 1) % 5);
        }, 4000);
        return () => clearInterval(timer);
    }, []);

    const displayStats = {
        students: stats.students ?? 1000,
        instructors: stats.instructors ?? 20,
        branches: stats.branches ?? 4,
    };

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const teamReloadedRef = useRef(false);
    useEffect(() => {
        const hasTeam = teamCeos.length > 0 || teamBranchManagers.length > 0 || teamInstructors.length > 0;
        if (hasTeam || teamReloadedRef.current) return;
        teamReloadedRef.current = true;
        router.reload({ only: ['teamCeos', 'teamBranchManagers', 'teamInstructors', 'stats'] });
    }, [teamCeos.length, teamBranchManagers.length, teamInstructors.length]);

    const [isLoading, setIsLoading] = useState(true);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress(prev => (prev >= 100 ? 100 : prev + 1));
        }, 20); // Fast simulation
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2500);
        return () => {
            clearInterval(interval);
            clearTimeout(timer);
        };
    }, []);

    const LoadingScreen = () => (
        <div className={`fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center transition-all duration-1000 ${isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {/* Background Decorative Elements - High Contrast */}
            <div className="absolute top-[-5%] left-[-5%] w-[50%] h-[50%] bg-brand-navy/[0.08] rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-5%] right-[-5%] w-[50%] h-[50%] bg-brand-maroon/[0.08] rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-grid-white opacity-20"></div>

            <div className="relative flex flex-col items-center">
                {/* Floating Shield Icon */}
                <div className="mb-10 p-5 bg-brand-maroon-soft rounded-full animate-bounce shadow-xl">
                    <Shield size={36} className="text-brand-maroon" />
                </div>

                <div className="relative mb-12">
                    <div className="absolute inset-0 bg-brand-maroon/10 blur-3xl rounded-full animate-pulse"></div>
                    {/* Logo inside a Circle badge */}
                    <div className="relative z-10 w-32 h-32 md:w-44 md:h-44 bg-slate-50 rounded-full flex items-center justify-center border-4 border-brand-maroon-soft shadow-[0_20px_50px_rgba(3,43,86,0.1)] p-6 md:p-8 overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-brand-maroon/5 to-transparent"></div>
                        <img
                            src="/images/logo.png"
                            className="w-full h-auto relative z-10 animate-[pulse_3s_ease-in-out_infinite]"
                            alt="Loading..."
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center max-w-[240px] w-full px-6">
                    <div className="flex justify-between w-full mb-4">
                        <span className="text-[10px] md:text-xs font-black text-brand-navy uppercase tracking-[0.3em]">Accessing</span>
                        <span className="text-[10px] md:text-xs font-black text-brand-maroon">{progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative shadow-inner">
                        <div
                            className="absolute inset-y-0 left-0 bg-brand-maroon shadow-[0_0_10px_rgba(147,3,2,0.4)] transition-all duration-300 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                <div className="mt-16 text-brand-navy/60 text-[9px] md:text-[11px] uppercase tracking-[0.5em] font-black text-center w-max flex items-center gap-3">
                    Sisira Driving Academy
                    <span className="w-1.5 h-1.5 bg-brand-maroon rounded-full animate-pulse"></span>
                    Premium Training
                </div>
            </div>
        </div>
    );

    // Scroll reveal logic
    useEffect(() => {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-visible');
                    // Once revealed, no need to keep observing if you want it to stay
                    // observer.unobserve(entry.target); 
                }
            });
        }, observerOptions);

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, [isLoading]);

    return (
        <div className="min-h-screen bg-white font-sans selection:bg-brand-maroon-soft selection:text-brand-maroon-dark scroll-smooth overflow-x-hidden">
            <style>
                {`
                    @keyframes loading {
                        0% { transform: scaleX(0); }
                        50% { transform: scaleX(0.7); }
                        100% { transform: scaleX(1); }
                    }
                    @keyframes moveTexture {
                        0% { background-position: 0 0; }
                        100% { background-position: 50px 50px; }
                    }
                    .reveal {
                        opacity: 0;
                        transform: translateY(30px);
                        transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);
                    }
                    .reveal-visible {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    .bg-dot-pattern {
                        background-image: radial-gradient(#032b5618 1.5px, transparent 1.5px);
                        background-size: 40px 40px;
                        animation: moveTexture 30s linear infinite;
                    }
                    .bg-grid-white {
                        background-image: linear-gradient(to right, #032b5608 1.5px, transparent 1.5px),
                                          linear-gradient(to bottom, #032b5608 1.5px, transparent 1.5px);
                        background-size: 80px 80px;
                        animation: moveTexture 40s linear infinite reverse;
                    }
                `}
            </style>

            <LoadingScreen />

            <Head>
                <title>Sisira Driving Training School | Professional Driving Lessons in Monaragala, Sri Lanka</title>
                <meta name="description" content="Sisira Driving Training School offers professional driving lessons, license training, and road safety education in Monaragala District, Sri Lanka. Expert instructors, multiple branches. Enroll today." />
                <meta name="keywords" content="driving school Monaragala, driving lessons Sri Lanka, license training, driving instructor, Sisira Driving, Monaragala driving school, learn to drive" />
                <meta name="robots" content="index, follow" />
                <meta property="og:title" content="Sisira Driving Training School | Monaragala, Sri Lanka" />
                <meta property="og:description" content="Professional driving lessons and license training in Monaragala District. Expert instructors, flexible schedules. Contact us for enrollment." />
                <meta property="og:type" content="website" />
            </Head>

            {/* --- TOP BAR --- */}
            <div className="bg-brand-navy text-white py-2 px-6 hidden md:block">
                <div className="max-w-7xl mx-auto flex justify-between items-center text-xs font-medium">
                    <div className="flex items-center gap-6">
                        <span className="flex items-center gap-2 text-slate-300"><MapPin size={14} className="text-brand-maroon-light" /> Monaragala District, Sri Lanka</span>
                        <span className="flex items-center gap-2 text-slate-300"><Mail size={14} className="text-brand-maroon-light" /> info@sisiradriving.lk</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsLangModalOpen(true)}
                            className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-brand-navy/50 border border-slate-700 hover:border-brand-maroon transition-all group"
                        >
                            <Languages size={14} className="text-brand-maroon" />
                            <span className="uppercase tracking-[0.2em] text-[10px] font-black">{contentLang}</span>
                            <ChevronRight size={12} className="text-slate-500 group-hover:translate-x-1 transition-transform" />
                        </button>
                        <Facebook size={14} className="hover:text-brand-maroon-light cursor-pointer transition-colors text-slate-300" />
                        <Twitter size={14} className="hover:text-brand-maroon-light cursor-pointer transition-colors text-slate-300" />
                        <Instagram size={14} className="hover:text-brand-maroon-light cursor-pointer transition-colors text-slate-300" />
                        <Youtube size={14} className="hover:text-brand-maroon-light cursor-pointer transition-colors text-slate-300" />
                    </div>
                </div>
            </div>

            {/* --- NAVBAR --- */}
            <nav className={`sticky top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-xl py-4' : 'bg-white/90 backdrop-blur-md py-6'}`}>
                <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
                    <Link href={contentLang === 'en' ? '/en' : contentLang === 'si' ? '/si' : '/ta'} className="flex items-center gap-3 group cursor-pointer">
                        <img
                            src="/images/logo.png"
                            className="h-12 w-auto group-hover:scale-110 transition-transform"
                            alt="Sisira Driving School Logo"
                        />
                        <div className="flex flex-col">
                            <span className="font-extrabold text-xl tracking-tight leading-none text-brand-navy uppercase">Sisira Driving</span>
                            <span className="text-[10px] font-bold text-brand-maroon tracking-[0.2em] uppercase leading-none mt-1">Academy</span>
                        </div>
                    </Link>

                    <div className="hidden lg:flex items-center gap-10">
                        <NavLink href="#home" scrolled={scrolled}>{t.home}</NavLink>
                        <NavLink href="#about" scrolled={scrolled}>{t.about}</NavLink>
                        <NavLink href="#courses" scrolled={scrolled}>{t.courses}</NavLink>
                        <NavLink href="#branches" scrolled={scrolled}>{t.branches}</NavLink>
                        <NavLink href="#contact" scrolled={scrolled}>{t.contact}</NavLink>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden xl:flex items-center gap-3">
                            <div className="bg-brand-maroon-soft p-2.5 rounded-full text-brand-maroon-light">
                                <Phone size={18} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Call Experts</span>
                                <span className="text-sm font-bold text-brand-navy">+94 76 699 4965</span>
                            </div>
                        </div>
                        <Link
                            href="/register"
                            className="hidden md:inline-flex bg-brand-maroon text-white px-7 py-3 rounded-full font-bold text-sm hover:bg-brand-maroon-light transition-all shadow-lg shadow-brand-maroon-soft uppercase tracking-wider items-center justify-center"
                        >
                            {t.getStarted}
                        </Link>
                        <button className="lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* --- MOBILE MENU PANEL --- */}
            <div className={`fixed inset-0 z-[60] lg:hidden transition-all duration-500 ${mobileMenuOpen ? 'visible' : 'invisible'}`}>
                <div
                    className={`absolute inset-0 bg-brand-navy/60 backdrop-blur-sm transition-opacity duration-500 ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setMobileMenuOpen(false)}
                ></div>
                <div className={`absolute right-0 top-0 bottom-0 w-[80%] max-w-sm bg-white shadow-2xl transition-transform duration-500 ease-out p-8 flex flex-col ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="flex justify-between items-center mb-12">
                        <div className="flex items-center gap-2">
                            <img src="/images/logo.png" className="h-8 w-auto" alt="Sisira Driving Training School" />
                            <span className="font-bold text-brand-navy uppercase tracking-tighter">Sisira Academy</span>
                        </div>
                        <button onClick={() => setMobileMenuOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-500">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="flex flex-col gap-6 mb-auto">
                        {[
                            { href: '#home', label: t.home },
                            { href: '#about', label: t.about },
                            { href: '#courses', label: t.courses },
                            { href: '#branches', label: t.branches },
                            { href: '#contact', label: t.contact },
                        ].map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="text-sm sm:text-lg lg:text-xl font-bold text-brand-navy capitalize hover:text-brand-maroon transition-colors flex items-center justify-between group"
                            >
                                {item.label}
                                <ChevronRight size={20} className="text-slate-300 group-hover:text-brand-maroon" />
                            </a>
                        ))}
                    </div>

                    <div className="pt-8 border-t border-slate-100 space-y-4">
                        <button
                            onClick={() => { setMobileMenuOpen(false); setIsLangModalOpen(true); }}
                            className="w-full flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100"
                        >
                            <div className="flex items-center gap-3">
                                <Languages className="text-brand-maroon" size={20} />
                                <span className="font-bold text-brand-navy">Change Language</span>
                            </div>
                            <span className="text-[10px] font-black text-brand-maroon uppercase bg-brand-maroon-soft px-3 py-1.5 rounded-lg border border-brand-maroon/10">{contentLang}</span>
                        </button>
                        <Link
                            href="/register"
                            className="w-full bg-brand-maroon text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-brand-maroon-soft"
                        >
                            {t.getStarted} <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* --- HERO SECTION --- */}
            <section id="home" className="relative pt-2 md:pt-4 pb-20 md:pb-32 px-6 overflow-hidden bg-white bg-dot-pattern relative">
                {/* Floating Shapes for Hero */}
                <div className="absolute top-[10%] left-[5%] w-24 h-24 bg-brand-maroon/5 rounded-full blur-xl animate-bounce -z-10"></div>
                <div className="absolute bottom-[20%] right-[10%] w-32 h-32 bg-brand-navy/5 rounded-full blur-2xl animate-pulse -z-10"></div>

                {/* Glow Orbs - Balanced */}
                <div className="absolute top-[10%] right-[-20%] w-[70%] h-[70%] bg-brand-navy/[0.08] rounded-full blur-[180px] -z-10"></div>
                <div className="absolute bottom-[-10%] left-[-20%] w-[70%] h-[70%] bg-brand-maroon/[0.08] rounded-full blur-[180px] -z-10 animate-pulse"></div>

                <div className="absolute top-0 right-0 w-1/2 h-full bg-slate-50 skew-x-12 translate-x-32 -z-10 rounded-l-[10rem] hidden lg:block border-l-4 border-brand-maroon/20 shadow-[-20px_0_50px_rgba(147,3,2,0.1)]"></div>
                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-brand-maroon-soft text-brand-maroon-light rounded-full text-xs font-bold mb-8 border border-brand-maroon-soft uppercase tracking-widest">
                            <span className="w-2 h-2 bg-brand-maroon rounded-full animate-ping"></span> {t.heroBadge}
                        </div>
                        <h1 className={`font-extrabold text-brand-navy leading-[1.1] mb-6 md:mb-8 tracking-tight ${contentLang === 'ta' ? 'text-3xl md:text-5xl' : 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl'}`}>
                            {t.heroTitle1} <br className="hidden md:block" />
                            <span className="text-brand-maroon">{t.heroTitle2}</span> <br className="hidden md:block" />
                            {t.heroTitle3}
                        </h1>
                        <p className="text-lg text-slate-600 mb-10 leading-relaxed max-w-lg font-medium">
                            {t.heroSubtitle}
                        </p>
                        <div className="flex flex-row flex-wrap gap-3 md:gap-5">
                            <button className="bg-brand-maroon text-white flex-1 sm:flex-none px-3 py-3 md:px-9 md:py-5 text-[10px] sm:text-sm md:text-base rounded-full font-bold shadow-2xl shadow-brand-maroon-soft hover:bg-brand-maroon-light transition-all uppercase tracking-wider md:tracking-widest flex items-center justify-center gap-2 md:gap-3 group">
                                {t.discoverMore} <ArrowRight className="w-4 h-4 md:w-5 md:h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button className="bg-white text-brand-navy flex-1 sm:flex-none px-3 py-3 md:px-9 md:py-5 text-[10px] sm:text-sm md:text-base rounded-full font-bold shadow-xl hover:shadow-2xl transition-all uppercase tracking-wider md:tracking-widest border border-slate-100 flex items-center justify-center gap-2 md:gap-3">
                                <Play className="w-4 h-4 md:w-5 md:h-5 fill-brand-maroon text-brand-maroon" /> {t.watchVideo}
                            </button>
                        </div>
                    </div>
                    <div className="relative lg:h-[520px] flex items-center justify-center">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-brand-maroon-soft blur-[120px] rounded-full"></div>

                        <div className="relative z-10 w-full h-auto aspect-video md:aspect-auto md:h-[420px] lg:h-full overflow-hidden rounded-[3rem] shadow-2xl border-[12px] border-white bg-slate-100">
                            {[
                                "/images/new.jpg",
                                "/images/img.png",
                                "/images/img copy.png",
                                "/images/img copy 2.png",
                                "/images/img copy 3.png"
                            ].map((src, i) => (
                                <div
                                    key={src}
                                    className={`absolute inset-0 transition-opacity duration-1000 ${i === activeHeroImg ? 'opacity-100' : 'opacity-0'}`}
                                >
                                    <img
                                        src={src}
                                        className="w-full h-full object-cover"
                                        alt="Sisira Driving Training School"
                                    />
                                </div>
                            ))}

                            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2 z-20">
                                {[0, 1, 2, 3, 4].map((dot) => (
                                    <div key={dot} className={`w-2 h-2 rounded-full transition-all ${dot === activeHeroImg ? 'bg-white w-6' : 'bg-white/50'}`} />
                                ))}
                            </div>
                        </div>

                        <div className="absolute -bottom-6 md:-bottom-10 right-4 md:right-auto md:left-6 lg:-left-10 mt-0 bg-white p-3 pr-6 md:p-8 rounded-full md:rounded-[2.5rem] shadow-2xl z-20 flex items-center gap-3 md:gap-6 border border-slate-50">
                            <div className="bg-brand-maroon w-10 h-10 md:w-16 md:h-16 rounded-full md:rounded-2xl flex items-center justify-center text-white shrink-0">
                                <Award className="w-5 h-5 md:w-8 md:h-8" />
                            </div>
                            <div>
                                <div className="text-xl md:text-3xl font-extrabold text-brand-navy tracking-tighter">25+</div>
                                <div className="text-[8px] md:text-xs font-bold text-slate-500 uppercase tracking-widest leading-none mt-0.5 md:mt-0">Years Exp.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="relative h-12 md:h-32 -mt-1 -z-10 bg-slate-50">
                <svg className="absolute bottom-0 w-full h-full fill-white drop-shadow-[-20px_0_30px_rgba(147,3,2,0.1)]" viewBox="0 0 1440 100" preserveAspectRatio="none">
                    <path d="M0,32L60,42.7C120,53,240,75,360,74.7C480,75,600,53,720,42.7C840,32,960,32,1080,42.7C1200,53,1320,75,1380,85.3L1440,96L1440,100L1380,100C1320,100,1200,100,1080,100C960,100,840,100,720,100C600,100,480,100,360,100C240,100,120,100,60,100L0,100Z"></path>
                </svg>
            </div>

            {/* --- STATS CARDS (Students, Instructors, Branches) — centered --- */}
            <div className="py-4 md:py-16 px-4 md:px-6 bg-gradient-to-b from-white to-slate-50/50 reveal">
                <div className="max-w-4xl mx-auto">
                    <div className="grid grid-cols-3 gap-2 sm:gap-6 md:gap-8 justify-items-center">
                        <div className="w-full bg-white rounded-xl md:rounded-2xl border border-slate-100 p-3 py-6 md:p-8 shadow-lg hover:shadow-xl hover:border-brand-maroon-soft transition-all duration-300 text-center">
                            <div className="text-xl md:text-5xl font-extrabold text-brand-maroon leading-none">{displayStats.students}+</div>
                            <div className="text-[7px] md:text-xs font-bold text-slate-500 uppercase tracking-[0.1em] md:tracking-widest mt-2 md:mt-3 line-clamp-1">{t.students}</div>
                        </div>
                        <div className="w-full bg-white rounded-xl md:rounded-2xl border border-slate-100 p-3 py-6 md:p-8 shadow-lg hover:shadow-xl hover:border-brand-maroon-soft transition-all duration-300 text-center">
                            <div className="text-xl md:text-5xl font-extrabold text-brand-navy leading-none">{displayStats.instructors}+</div>
                            <div className="text-[7px] md:text-xs font-bold text-slate-500 uppercase tracking-[0.1em] md:tracking-widest mt-2 md:mt-3 line-clamp-1">{t.instructors}</div>
                        </div>
                        <div className="w-full bg-white rounded-xl md:rounded-2xl border border-slate-100 p-3 py-6 md:p-8 shadow-lg hover:shadow-xl hover:border-brand-maroon-soft transition-all duration-300 text-center">
                            <div className="text-xl md:text-5xl font-extrabold text-brand-navy leading-none">{displayStats.branches}+</div>
                            <div className="text-[7px] md:text-xs font-bold text-slate-500 uppercase tracking-[0.1em] md:tracking-widest mt-2 md:mt-3 line-clamp-1">{t.branchesLabel}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- ABOUT (Why Choose Us) --- */}
            <section id="about" className="py-20 md:py-32 bg-brand-navy text-white rounded-3xl md:rounded-[4rem] mx-4 md:mx-6 overflow-hidden reveal relative">
                <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-brand-maroon/[0.1] blur-[150px] -z-10"></div>
                <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-white/[0.05] blur-[150px] -z-10"></div>
                <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-10 lg:gap-24 items-center">
                    <div className="relative order-2 lg:order-1">
                        <div className="relative rounded-[3rem] overflow-hidden aspect-[4/3] max-h-[480px]">
                            <img src="https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?q=80&w=800" className="w-full h-full object-cover" alt="Why choose Sisira Driving School - professional driving training and modern vehicles" />
                            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/60 via-transparent to-transparent" />
                            <div className="absolute bottom-6 left-6 right-6 flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                                <div className="bg-brand-maroon p-4 rounded-xl">
                                    <Play size={28} className="fill-white text-white" />
                                </div>
                                <span className="font-bold text-white">Watch Our Story</span>
                            </div>
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-brand-maroon-soft/20 rounded-3xl blur-2xl -z-10" />
                    </div>
                    <div className="order-1 lg:order-2">
                        <span className="text-brand-maroon-light font-bold text-sm uppercase tracking-[0.3em] mb-6 block">{t.whyChooseUs}</span>
                        <h2 className="text-3xl md:text-5xl font-extrabold leading-tight mb-6 md:mb-8">
                            {t.aboutTitle}
                        </h2>
                        <p className="text-slate-400 text-sm md:text-lg leading-relaxed mb-8 md:mb-10">
                            {t.aboutText}
                        </p>
                        <ul className="space-y-4 md:space-y-6 mb-8 md:mb-12">
                            {[
                                "Smart Training Modules",
                                "Expert & Certified Instructors",
                                "Flexible Scheduling for Busy People",
                                "High Success Rate in All Exams"
                            ].map((item, i) => (
                                <li key={i} className="flex items-center gap-3 md:gap-4 group">
                                    <div className="bg-brand-maroon/30 text-white p-1 md:p-1.5 rounded-full group-hover:bg-brand-maroon-light group-hover:text-white transition-colors shrink-0">
                                        <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
                                    </div>
                                    <span className="font-semibold text-slate-200 text-sm md:text-base leading-tight">{item}</span>
                                </li>
                            ))}
                        </ul>
                        <button className="bg-brand-maroon text-white px-8 py-4 md:px-10 md:py-5 text-sm md:text-base rounded-full font-bold shadow-xl hover:bg-brand-maroon-light transition-all uppercase tracking-widest w-full sm:w-auto">
                            Learn More
                        </button>
                    </div>
                </div>
            </section>

            {/* --- COURSES --- */}
            <section id="courses" className="pt-16 pb-10 md:py-32 px-6 reveal relative overflow-hidden bg-white bg-dot-pattern">
                {/* Background Steering Wheel Watermark */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 opacity-[0.03] rotate-12 scale-[3]">
                    <Shield size={400} className="text-brand-navy" />
                </div>

                {/* Glow Orbs for Courses - Soft Vivid */}
                <div className="absolute top-[5%] left-[-30%] w-[80%] h-[80%] bg-brand-maroon/[0.06] rounded-full blur-[200px] -z-10 animate-pulse"></div>
                <div className="absolute bottom-[5%] right-[-30%] w-[80%] h-[80%] bg-brand-navy/[0.06] rounded-full blur-[200px] -z-10"></div>

                <div className="max-w-7xl mx-auto relative z-10">
                    <div className="text-center max-w-2xl mx-auto mb-20">
                        <span className="text-brand-maroon font-bold text-sm uppercase tracking-[0.3em] mb-4 block">{t.education}</span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy mb-4 md:mb-6">{t.coursesTitle}</h2>
                        <p className="text-slate-500 text-sm md:text-base px-4 md:px-0">{t.coursesSub}</p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3 md:gap-8">
                        {(categories.length > 0 ? categories : [
                            { name: "Motorcycle", letter: "A", vehicle_list: "Motor Bike, Scooter, Electric Bike", description: "Full training for light and heavy motor cycles." },
                            { name: "Light Vehicle", letter: "B", vehicle_list: "Manual Car, Van, Dual Purpose", description: "Master the art of manual transmission with experts." },
                            { name: "Heavy Vehicle", letter: "G", vehicle_list: "Prime Mover, Heavy Truck", description: "Specialized training for commercial heavy trucks." },
                            { name: "Public Transport", letter: "D", vehicle_list: "Public Bus, Private Coach", description: "Professional public transport vehicle training." },
                            { name: "Mini Heavy", letter: "B1", vehicle_list: "Mini Truck, Light Van", description: "Get licensed for both private and dual purpose vehicles." },
                            { name: "Private Sessions", letter: "P", vehicle_list: "One-on-One, Mock Trials", description: "Personalized one-on-one sessions for faster learning." }
                        ]).map((c, i) => {
                            // Parse vehicle_list from backend (expected comma-separated)
                            const vehicles = c.vehicle_list
                                ? c.vehicle_list.split(',').map(v => v.trim()).filter(Boolean)
                                : [];

                            return (
                                <div key={c.id ?? i} className="group overflow-hidden w-[calc(50%-0.375rem)] md:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.5rem)] rounded-[2rem] md:rounded-[3rem] bg-white border border-slate-100 shadow-sm hover:shadow-premium transition-all duration-500 flex flex-col items-center p-4 md:p-10 cursor-pointer relative">
                                    <div className="absolute top-0 left-0 w-1 md:w-2 h-full bg-brand-maroon-soft group-hover:bg-brand-maroon transition-colors" />

                                    <div className="w-16 h-16 md:w-32 md:h-32 rounded-full bg-brand-maroon-soft border-[3px] md:border-4 border-white shadow-lg md:shadow-xl flex items-center justify-center mb-4 md:mb-8 group-hover:bg-brand-maroon transition-all duration-500 transform group-hover:rotate-[360deg]">
                                        <span className="text-2xl md:text-5xl font-black text-brand-maroon group-hover:text-white transition-colors tracking-tighter">{c.letter}</span>
                                    </div>

                                    <div className="text-center w-full">
                                        <h3 className="text-[10px] md:text-lg font-black text-brand-navy mb-4 md:mb-6 group-hover:text-brand-maroon transition-colors uppercase tracking-tighter leading-none">{c.name}</h3>

                                        <div className="space-y-1.5 md:space-y-2 mb-4 md:mb-8 min-h-[40px] md:min-h-[60px]">
                                            {vehicles.length > 0 ? vehicles.map((v, vid) => (
                                                <div key={vid} className="flex items-center justify-center gap-1.5 md:gap-2 text-[7px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-slate-600">
                                                    <div className="w-1 h-1 rounded-full bg-brand-maroon-soft/30 group-hover:bg-brand-maroon" />
                                                    {v}
                                                </div>
                                            )) : (
                                                <div className="text-[7px] md:text-[10px] font-bold text-slate-300 uppercase tracking-widest italic pt-2">Training Available</div>
                                            )}
                                        </div>

                                        <div className="w-6 md:w-8 h-[1px] md:h-[2px] bg-slate-100 mx-auto group-hover:w-16 group-hover:bg-brand-maroon-soft/20 transition-all duration-500 mb-4 md:mb-8" />

                                        <button className="w-full py-2.5 md:py-4 bg-brand-navy group-hover:bg-brand-maroon text-white rounded-xl md:rounded-2xl text-[8px] md:text-xs font-bold uppercase tracking-widest transition-all duration-300 transform group-hover:shadow-xl flex items-center justify-center gap-2">
                                            <span className="hidden sm:inline">{t.getStarted}</span>
                                            <span className="sm:hidden">Enroll</span>
                                            <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* --- TECHNOLOGY --- */}
            <section className="py-10 md:py-32 px-6 bg-brand-maroon-soft/30 overflow-hidden reveal">
                <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 md:gap-20">
                    <div className="lg:w-1/2 flex justify-center order-2 lg:order-1 pt-4 md:pt-0">
                        <div className="relative w-full max-w-md">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-brand-maroon-light/20 blur-[80px] rounded-full" />
                            <div className="relative z-10 grid grid-cols-2 gap-4">
                                <div className="rounded-2xl overflow-hidden shadow-xl border-4 border-white aspect-square mt-8">
                                    <img src="https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=400" className="w-full h-full object-cover" alt="Sisira Driving School student app and digital learning" />
                                </div>
                                <div className="rounded-2xl overflow-hidden shadow-xl border-4 border-white aspect-square">
                                    <img src="https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=400" className="w-full h-full object-cover" alt="Driving school management and progress dashboard" />
                                </div>
                            </div>
                            <div className="absolute -top-4 md:-top-6 -left-2 md:-left-6 z-20 bg-white rounded-2xl shadow-2xl p-3 md:p-4 border border-brand-maroon-soft flex items-center gap-3">
                                <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-maroon rounded-xl flex items-center justify-center text-white"><Shield className="w-5 h-5 md:w-6 md:h-6" /></div>
                                <div>
                                    <div className="font-bold text-brand-navy text-[11px] md:text-sm">Secure & Modern</div>
                                    <div className="text-[10px] md:text-xs text-slate-500">Digital-first learning</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="lg:w-1/2 order-1 lg:order-2">
                        <span className="text-brand-maroon font-bold text-sm uppercase tracking-[0.3em] mb-6 block">Our Technology</span>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy leading-tight mb-6 md:mb-8">
                            Digital Technology Boost Modern Driving.
                        </h2>
                        <div className="space-y-5 md:space-y-8">
                            {[
                                { title: "Student Portal", desc: "Access your lessons, progress and payments in one place.", icon: <Users /> },
                                { title: "Online Exams", desc: "Practice with our massive database of questions.", icon: <Shield /> },
                                { title: "Instructor Tracking", desc: "Know exactly who and where your instructor is.", icon: <MapPin /> }
                            ].map((tech, i) => (
                                <div key={i} className="flex gap-4 md:gap-6 group">
                                    <div className="bg-white p-3 md:p-4 rounded-xl md:rounded-2xl shadow-xl text-brand-maroon group-hover:bg-brand-maroon group-hover:text-white transition-all h-fit shrink-0">
                                        {React.cloneElement(tech.icon, { className: "w-5 h-5 md:w-6 md:h-6" })}
                                    </div>
                                    <div>
                                        <h3 className="text-lg md:text-xl font-bold text-brand-navy mb-1 leading-tight">{tech.title}</h3>
                                        <p className="text-slate-500 text-xs md:text-sm leading-relaxed">{tech.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* --- OUR TEAM: 3 sections (Company CEO, Branch Managers, Instructors) --- */}
            <section id="team" className="py-24 md:py-32 px-6 bg-gradient-to-b from-slate-50 to-white reveal">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-14 md:mb-20">
                        <span className="text-brand-maroon font-bold text-sm uppercase tracking-[0.2em] mb-3 block">{t.ourTeam}</span>
                        <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy tracking-tight">{t.teamTitle}</h2>
                        <p className="mt-4 text-slate-600 max-w-2xl mx-auto">{t.teamSub}</p>
                    </div>

                    {/* Section 1: Company CEO */}
                    <div className="mt-12 mb-16 md:mt-16 md:mb-20 text-center">
                        <h3 className="text-xl md:text-2xl font-bold text-brand-navy mb-6 md:mb-8 pb-3 border-b-2 border-brand-maroon inline-block mx-auto">{t.companyCeo}</h3>
                        {teamCeos.length > 0 ? (
                            <TeamSlider members={teamCeos} placeholderAvatar={PLACEHOLDER_AVATAR} />
                        ) : (
                            <p className="text-slate-500 text-center py-10 bg-white rounded-2xl border border-slate-100">No CEO added yet. Add a user with role <strong>Super Admin</strong> in the admin panel.</p>
                        )}
                    </div>

                    {/* Section 2: Branch Managers */}
                    <div className="mt-12 mb-16 md:mt-16 md:mb-20 text-center">
                        <h3 className="text-xl md:text-2xl font-bold text-brand-navy mb-6 md:mb-8 pb-3 border-b-2 border-brand-maroon inline-block mx-auto">{t.branchManagers}</h3>
                        {teamBranchManagers.length > 0 ? (
                            <TeamSlider members={teamBranchManagers} placeholderAvatar={PLACEHOLDER_AVATAR} />
                        ) : (
                            <p className="text-slate-500 text-center py-10 bg-white rounded-2xl border border-slate-100">No branch managers yet. Add users with role <strong>Branch Manager</strong> in the admin panel.</p>
                        )}
                    </div>

                    {/* Section 3: Instructors */}
                    <div className="mt-12 mb-8 md:mt-16 md:mb-12 text-center">
                        <h3 className="text-xl md:text-2xl font-bold text-brand-navy mb-6 md:mb-8 pb-3 border-b-2 border-brand-maroon inline-block mx-auto">{t.instructorsLabel}</h3>
                        {teamInstructors.length > 0 ? (
                            <TeamSlider members={teamInstructors} placeholderAvatar={PLACEHOLDER_AVATAR} />
                        ) : (
                            <p className="text-slate-500 text-center py-10 bg-white rounded-2xl border border-slate-100">No instructors yet. Add users with role <strong>Instructor</strong> in the admin panel.</p>
                        )}
                    </div>
                </div>
            </section>

            {/* --- OUR LOCAL BRANCHES (image, Get direction, Contact tel) --- */}
            <section id="branches" className="pt-16 pb-10 md:py-32 px-6 reveal">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between mb-20 gap-8">
                        <div>
                            <span className="text-brand-maroon font-bold text-sm uppercase tracking-[0.3em] mb-4 block">{t.accessUs}</span>
                            <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy tracking-tight leading-tight">{t.branchesTitle}</h2>
                        </div>
                        <p className="text-slate-500 max-w-sm text-sm md:text-base">We are conveniently located across the region. Find your nearest training center and get directions or contact us directly.</p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3 md:gap-8">
                        {(branches.length > 0 ? branches : [
                            { name: "Monaragala Head Office", address: "Main Street, Monaragala", phone: "+94766994965", email: "monaragala@sisiradriving.lk", image: null, map_url: null },
                            { name: "Buttala Branch", address: "Library Road, Buttala", phone: "+94761234567", email: "buttala@sisiradriving.lk", image: null, map_url: null },
                            { name: "Wellawaya Branch", address: "Highroad, Wellawaya", phone: "+94769876543", email: "wellawaya@sisiradriving.lk", image: null, map_url: null }
                        ]).map((b, i) => (
                            <div key={b.id ?? i} className="bg-white w-[calc(50%-0.375rem)] md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.33rem)] rounded-2xl md:rounded-[2.5rem] border border-slate-100 overflow-hidden flex flex-col hover:border-orange-200 hover:shadow-2xl transition-all duration-500 group">
                                <div className="h-24 md:h-48 bg-slate-100 overflow-hidden shrink-0">
                                    <img
                                        src={b.image || 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=600'}
                                        alt={b.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=600'; e.target.onerror = null; }}
                                    />
                                </div>
                                <div className="p-3 md:p-8 flex flex-col flex-1">
                                    <h3 className="text-[12px] md:text-2xl font-bold text-brand-navy mb-2 md:mb-6 leading-tight">{b.name}</h3>
                                    <div className="space-y-1.5 md:space-y-4 mb-4 md:mb-8">
                                        <div className="flex items-start gap-1.5 md:gap-3">
                                            <div className="mt-0.5 md:mt-1 text-brand-maroon shrink-0"><MapPin className="w-3 h-3 md:w-4 md:h-4" /></div>
                                            <span className="text-slate-500 text-[9px] md:text-sm leading-tight">{b.address}</span>
                                        </div>
                                        {b.phone && (
                                            <div className="flex items-center gap-1.5 md:gap-3">
                                                <div className="text-brand-maroon shrink-0"><Phone className="w-3 h-3 md:w-4 md:h-4" /></div>
                                                <span className="text-slate-500 text-[9px] md:text-sm">{b.phone}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-1.5 md:gap-3 mt-auto">
                                        {b.map_url && (
                                            <a href={b.map_url} target="_blank" rel="noopener noreferrer" className="flex-1 py-1.5 md:py-3 rounded-lg md:rounded-2xl bg-slate-50 text-brand-navy group-hover:bg-brand-maroon group-hover:text-white transition-all font-bold text-[8px] md:text-sm border border-slate-100 group-hover:border-brand-maroon text-center flex items-center justify-center border-none">
                                                Direction
                                            </a>
                                        )}
                                        {b.phone && (
                                            <a href={`tel:${b.phone.replace(/\s/g, '')}`} className="flex-1 py-1.5 md:py-3 rounded-lg md:rounded-2xl bg-brand-maroon text-white hover:bg-brand-maroon-light transition-all font-bold text-[8px] md:text-sm text-center flex items-center justify-center">
                                                Call
                                            </a>
                                        )}
                                        {!b.map_url && !b.phone && (
                                            <span className="py-1.5 md:py-3 text-slate-400 text-[8px] md:text-sm text-center">—</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- CONTACT US --- */}
            <section id="contact" className="py-10 md:py-32 px-6 bg-white reveal relative overflow-hidden bg-grid-white">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-brand-maroon/[0.01] blur-[100px] -z-10"></div>
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <span className="text-brand-maroon font-bold text-sm uppercase tracking-[0.3em] mb-4 block">{t.getInTouch}</span>
                    <h2 id="contact-heading" className="text-4xl md:text-5xl font-extrabold text-brand-navy mb-6">{t.contactUs}</h2>
                    <p className="text-slate-500 mb-8 font-medium">Monday – Saturday, 8:00 AM – 6:00 PM</p>
                    <div className="flex flex-wrap justify-center items-stretch gap-3 md:gap-4">
                        {(branches.length > 0 ? branches : [
                            { name: "Monaragala Head Office", phone: "+94766994965" },
                            { name: "Buttala Branch", phone: "+94761234567" },
                            { name: "Wellawaya Branch", phone: "+94769876543" }
                        ])
                            .filter((b) => b.phone)
                            .map((b, i) => (
                                <a key={b.id ?? i} href={`tel:${String(b.phone).replace(/\s/g, '')}`} className="w-[calc(50%-0.375rem)] md:w-auto flex flex-col md:flex-row items-center justify-center md:justify-start text-center md:text-left gap-1 md:gap-3 bg-slate-50 p-3 md:px-6 md:py-4 rounded-xl md:rounded-2xl font-bold text-brand-navy hover:bg-brand-maroon hover:text-white transition-all shrink-0">
                                    <Phone className="w-5 h-5 md:w-6 md:h-6 text-brand-maroon shrink-0" aria-hidden />
                                    <span>
                                        <span className="block text-[9px] md:text-sm font-semibold text-slate-600 mb-0.5 md:mb-0.5 leading-tight">{b.name}</span>
                                        <span className="text-xs md:text-base leading-none">{b.phone}</span>
                                    </span>
                                </a>
                            ))}
                    </div>
                </div>
            </section>

            {/* --- FOOTER --- */}
            <footer className="bg-brand-navy text-white pt-16 md:pt-32 pb-8 md:pb-12 px-6 rounded-t-3xl md:rounded-t-[5rem]">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-16 mb-12 md:mb-24">
                    <div className="lg:col-span-1">
                        <div className="flex items-center gap-3 mb-6 md:mb-10">
                            <img src="/images/logo.png" className="h-10 w-auto md:h-14" alt="Sisira Driving Training School Logo" />
                            <div className="flex flex-col">
                                <span className="font-extrabold text-xl md:text-2xl tracking-tight leading-none text-white uppercase">Sisira Driving</span>
                                <span className="text-[10px] md:text-xs font-bold text-brand-maroon tracking-[0.2em] uppercase">Academy</span>
                            </div>
                        </div>
                        <div className="text-slate-400 text-[11px] md:text-sm leading-relaxed space-y-3 mb-8 md:mb-10">
                            <p className="flex items-start gap-2">
                                <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 mt-0.5 text-brand-maroon-light" />
                                Monaragala District, Sri Lanka
                            </p>
                            <p className="flex items-center gap-2">
                                <Phone className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 text-brand-maroon-light" />
                                <a href="tel:+94766994965" className="hover:text-brand-maroon-light transition-colors">+94 76 699 4965</a>
                            </p>
                            <p className="flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 text-brand-maroon-light" />
                                <a href="mailto:info@sisiradriving.lk" className="hover:text-brand-maroon-light transition-colors">info@sisiradriving.lk</a>
                            </p>
                            <p className="text-slate-500 text-[10px] md:text-xs pt-1">Monday – Saturday, 8:00 AM – 6:00 PM</p>
                        </div>
                        <div className="flex gap-3 md:gap-4">
                            <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-slate-800 flex items-center justify-center hover:bg-brand-maroon hover:border-brand-maroon-soft0 transition-all" aria-label="Facebook"><Facebook className="w-4 h-4 md:w-5 md:h-5" /></a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-slate-800 flex items-center justify-center hover:bg-brand-maroon hover:border-brand-maroon-soft0 transition-all" aria-label="Twitter"><Twitter className="w-4 h-4 md:w-5 md:h-5" /></a>
                            <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-slate-800 flex items-center justify-center hover:bg-brand-maroon hover:border-brand-maroon-soft0 transition-all" aria-label="Instagram"><Instagram className="w-4 h-4 md:w-5 md:h-5" /></a>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:col-span-2 gap-8 md:gap-16">
                        <div>
                            <h4 className="font-bold text-base md:text-lg mb-6 md:mb-10">{t.quickLinks}</h4>
                            <ul className="space-y-3 md:space-y-4 text-sm md:text-base">
                                <li><a href="#about" className="text-slate-500 hover:text-brand-maroon transition-colors">{t.about}</a></li>
                                <li><a href="#courses" className="text-slate-500 hover:text-brand-maroon transition-colors">{t.courses}</a></li>
                                <li><a href="#branches" className="text-slate-500 hover:text-brand-maroon transition-colors">{t.branches}</a></li>
                                <li><a href="#contact" className="text-slate-500 hover:text-brand-maroon transition-colors">{t.contactUs}</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-base md:text-lg mb-6 md:mb-10">{t.support}</h4>
                            <ul className="space-y-3 md:space-y-4 text-sm md:text-base">
                                <li><a href="#contact" className="text-slate-500 hover:text-brand-maroon transition-colors">{t.contactUs}</a></li>
                                <li><a href="/register" className="text-slate-500 hover:text-brand-maroon transition-colors">{t.getStarted}</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="lg:col-span-1">
                        <h4 className="font-bold text-base md:text-lg mb-6 md:mb-10">{t.newsletter}</h4>
                        <p className="text-slate-500 mb-6 md:mb-8 text-xs md:text-sm">Subscribe for updates and offers.</p>
                        <div className="flex bg-brand-navy border border-brand-maroon-soft/20 rounded-full overflow-hidden p-1 focus-within:border-brand-maroon-light/50 transition-colors">
                            <input type="email" placeholder="Email" className="bg-transparent border-none focus:ring-0 text-sm px-4 md:px-6 w-full text-white placeholder-slate-600 outline-none" />
                            <button type="button" className="bg-brand-maroon text-white p-2 md:p-3 rounded-full hover:bg-brand-maroon-light transition-colors shrink-0">
                                <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                            </button>
                        </div>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto pt-12 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-slate-600 text-xs uppercase tracking-widest font-bold">{t.allRights}</p>
                    <div className="flex gap-8 text-xs font-bold uppercase tracking-widest text-slate-600">
                        <a href="#contact" className="hover:text-orange-500">{t.contactUs}</a>
                        <a href="/register" className="hover:text-orange-500">{t.getStarted}</a>
                    </div>
                </div>
            </footer>
            <LanguageModal isOpen={isLangModalOpen} onClose={() => setIsLangModalOpen(false)} currentLang={contentLang} />
        </div>
    );
}
