import React, { useState, useEffect, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Phone, Mail, Clock, Facebook, Twitter, Instagram, MapPin, 
    CheckCircle2, ChevronDown, Menu, X, Star, Users, Car,
    ShieldCheck, BookOpen, ChevronLeft, ChevronRight, Building
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const FitBoundsController = ({ coordsList }) => {
    const map = useMap();
    useEffect(() => {
        if (coordsList && coordsList.length === 1) {
            map.setView(coordsList[0], 12);
        } else if (coordsList && coordsList.length > 1) {
            const bounds = L.latLngBounds(coordsList);
            map.fitBounds(bounds, { padding: [80, 80], maxZoom: 10 });
        }
    }, [JSON.stringify(coordsList), map]);
    return null;
};

const BranchMarker = ({ branch, coords, isActive, onClick, viewMapText }) => {
    const markerRef = useRef(null);
    useEffect(() => {
        if (markerRef.current) {
            if (isActive) markerRef.current.openPopup();
            else markerRef.current.closePopup();
        }
    }, [isActive]);
    
    return (
        <Marker 
            position={coords} 
            icon={createCustomIcon(isActive)}
            eventHandlers={{ click: onClick }}
            ref={markerRef}
        >
            <Popup autoPan={false} closeButton={false} className="custom-branch-popup" offset={[0, -20]}>
                <div className="w-56 p-1">
                    <h4 className="font-black text-[#0b1f5c] text-lg mb-2 leading-tight m-0">{branch.name}</h4>
                    <p className="text-xs text-slate-500 font-medium mb-3 mt-1 flex items-start gap-1.5 m-0 leading-tight">
                        {branch.address}
                    </p>
                    <a href={branch.map_url || '#'} target="_blank" rel="noreferrer" className="flex items-center justify-center w-full py-2 bg-[#0b1f5c] text-white text-xs font-bold rounded-lg hover:bg-blue-900 transition-colors shadow-md no-underline">
                        {viewMapText || 'Get Directions'}
                    </a>
                </div>
            </Popup>
        </Marker>
    );
};

const createCustomIcon = (isActive) => {
    return L.divIcon({
        className: 'custom-map-icon',
        html: `
            <div style="position:relative; display:flex; flex-direction:column; align-items:center;">
                ${isActive ? '<div style="position:absolute; width:48px; height:48px; background-color:#ef4444; border-radius:50%; animation:ping 1s cubic-bezier(0, 0, 0.2, 1) infinite; opacity:0.6; bottom:0; margin-bottom:8px;"></div>' : ''}
                <div style="color:#be1212; filter:drop-shadow(0 10px 8px rgb(0 0 0 / 0.04)); transform: ${isActive ? 'scale(1.2)' : 'scale(1)'}; transition: transform 0.3s; transform-origin: bottom;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="currentColor" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="white"/></svg>
                </div>
            </div>
        `,
        iconSize: [48, 48],
        iconAnchor: [24, 48],
        popupAnchor: [0, -50]
    });
};

export default function Home({ categories, branches, teamInstructors, stats, settings }) {
    const [isLoading, setIsLoading] = useState(true);
    const [loadProgress, setLoadProgress] = useState(0);
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeFaq, setActiveFaq] = useState(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [lang, setLang] = useState('en');
    const [activeMapPin, setActiveMapPin] = useState(0);

    // Map pin animation loop - only cycle through branches that have coordinates
    const mappableBranches = branches ? branches.filter(b => b.latitude && b.longitude) : [];
    useEffect(() => {
        if (!mappableBranches.length) return;
        const timer = setInterval(() => {
            setActiveMapPin(prev => (prev + 1) % mappableBranches.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [mappableBranches.length]);

    const translations = {
        en: {
            tagline: 'SAFE DRIVING FOR A BETTER TOMORROW',
            nav: { home:'Home', about:'About Us', packages:'Packages', branches:'Branches', instructors:'Instructors', gallery:'Gallery', contact:'Contact', enroll:'Enroll Now' },
            hero: [
                { title: 'Your Journey to a Driving License Starts Here.', highlight: 'Starts Here.' },
                { title: 'Learn from the Best Instructors in Town.' },
                { title: 'Modern Vehicles for Safe Training.' },
                { title: 'Get Your License Quickly & Safely.' }
            ],
            heroBtn: 'Enroll Now',
            stats: { exp:'Years Experience', students:'Students Passed', branches:'Branches', rating:'Average Rating' },
            whyTitle: 'WHY CHOOSE SISIRA?', whyHead: 'We Make You a Safe Driver for Life',
            features: ['Government Approved','Flexible Lesson Schedules','Professional Instructors','High Pass Rate','Modern Training Vehicles','Support Until You Get License'],
            pkgTitle: 'OUR PACKAGES', pkgHead: 'Choose the Best Package for You', pkgBtn: 'Enroll Now',
            branchTitle: 'OUR BRANCHES', branchHead: 'We are Near to You', viewMap: 'View on Map',
            instTitle: 'OUR INSTRUCTORS', instHead: 'Learn from the Best', bookBtn: 'Book Session',
            stepsTitle: 'LEARNING PROCESS', stepsHead: 'Simple Steps to Get Your License',
            steps: ['Register','Medical','Theory Classes','Practical Lessons','Trial Test','License Test'],
            galleryTitle: 'SUCCESS GALLERY', galleryHead: 'Moments of Achievement', galleryBtn: 'View More Photos',
            testiTitle: 'TESTIMONIALS', testiHead: 'What Our Students Say',
            faqTitle: 'FREQUENTLY ASKED QUESTIONS', faqHead: 'Have Questions? We Have Answers.',
            faqs: [
                { q:'How long does the training take?', a:'Training duration varies based on the package and your learning speed, usually taking 2-4 weeks.' },
                { q:'What documents are required?', a:'You need a valid National Identity Card (NIC) and a medical certificate from a registered doctor.' },
                { q:'How much does it cost?', a:'Our packages range from LKR 25,000 to LKR 75,000 depending on the vehicle classes.' },
                { q:'Can I choose my instructor?', a:'Yes, you can request a specific instructor based on their availability.' },
                { q:'Can I reschedule my lessons?', a:'Yes, you can reschedule lessons by notifying us at least 24 hours in advance.' }
            ],
            contactTitle: 'GET IN TOUCH', contactHead: 'Contact Us Today',
            form: { name:'Your Name', phone:'Phone Number', email:'Email Address', msg:'Your Message', send:'Send Message' },
            footer: { desc:'We are committed to providing high quality driving education and making Sri Lankan roads safer.', links:'Quick Links', packages:'Our Packages', contact:'Contact Us', rights:'All Rights Reserved.' }
        },
        si: {
            tagline: 'ආරක්ෂිත රිය පැදවීමක් - ​හෙට දිනයක් සඳහා',
            nav: { home:'මුල් පිටුව', about:'අප ගැන', packages:'පැකේජ', branches:'ශාඛා', instructors:'උපදේශකයින්', gallery:'ගැලරිය', contact:'සම්බන්ධ වන්න', enroll:'ලියාපදිංචි වන්න' },
            hero: [
                { title: 'ඔබේ රිය පැදවීමේ බලපත්‍ර ගමන ඇරඹෙන්නේ මෙතනින්.', highlight: 'මෙතනින්.' },
                { title: 'නගරයේ හොඳම උපදේශකයන්ගෙන් ඉගෙන ගන්න.' },
                { title: 'ආරක්ෂිත පුහුණුව සඳහා නවීන වාහන.' },
                { title: 'ඉක්මනින් හා ආරක්ෂිතව බලපත්‍රය ලබා ගන්න.' }
            ],
            heroBtn: 'ලියාපදිංචි වන්න',
            stats: { exp:'වසරක් පළපුරුද්ද', students:'සිසුන් සමත් වූ', branches:'ශාඛා', rating:'සාමාන්‍ය ශ්‍රේණිය' },
            whyTitle: 'ශිෂිර තෝරා ගන්නේ ඇයි?', whyHead: 'අපි ඔබව ජීවිත කාලය සඳහා ආරක්ෂිත රියදුරෙකු කරනවා',
            features: ['රජය අනුමත','නම්‍යශීලී පාඩම් කාලසටහන','වෘත්තීය උපදේශකයින්','ඉහළ සමත් අනුපාතය','නවීන පුහුණු වාහන','බලපත්‍රය ලැබෙන දක්වා සහාය'],
            pkgTitle: 'අපගේ පැකේජ', pkgHead: 'ඔබට ගැළපෙන හොඳම පැකේජය තෝරන්න', pkgBtn: 'ලියාපදිංචි වන්න',
            branchTitle: 'අපගේ ශාඛා', branchHead: 'අපි ඔබ ළඟ සිටිනවා', viewMap: 'සිතියම බලන්න',
            instTitle: 'අපගේ උපදේශකයින්', instHead: 'හොඳම උපදේශකයන්ගෙන් ඉගෙන ගන්න', bookBtn: 'සැසිය වෙන් කරන්න',
            stepsTitle: 'ඉගෙනුම් ක්‍රියාවලිය', stepsHead: 'බලපත්‍රය ලැබීමට සරල පියවර',
            steps: ['ලියාපදිංචිය','වෛද්‍ය','න්‍යාය පන්ති','ප්‍රායෝගික පාඩම්','ත්‍රාල පරීක්ෂාව','බලපත්‍ර පරීක්ෂාව'],
            galleryTitle: 'සාර්ථකත්ව ගැලරිය', galleryHead: 'ජයග්‍රහණ මොහොත', galleryBtn: 'තවත් ඡායාරූප බලන්න',
            testiTitle: 'සිසුන්ගේ අදහස්', testiHead: 'අපගේ සිසුන් කියන දේ',
            faqTitle: 'නිතර අසන ප්‍රශ්න', faqHead: 'ප්‍රශ්න තිබේද? අපිට පිළිතුරු තිබේ.',
            faqs: [
                { q:'පුහුණුව කොතරම් කාලයක් ගනීද?', a:'පැකේජය සහ ඔබේ ඉගෙනීමේ වේගය මත රඳා, සාමාන්‍යයෙන් සති 2-4ක් ගනී.' },
                { q:'ලේඛන මොනවාද?', a:'ජාතික හැඳුනුම්පත (NIC) සහ ලියාපදිංචි වෛද්‍යවරයෙකුගේ සෞඛ්‍ය සහතිකය.' },
                { q:'මිල කීයද?', a:'රුපියල් 25,000 සිට 75,000 දක්වා.' },
                { q:'උපදේශකයා තෝරාගත හැකිද?', a:'ඔව්, ඔවුන්ගේ ලබාගැනීමේ හැකියාව අනුව ඔබට ඉල්ලා සිටිය හැක.' },
                { q:'පාඩම් නැවත සකස් කළ හැකිද?', a:'ඔව්, පැය 24ට කලින් දැනුම් දීමෙන් නැවත සකස් කළ හැක.' }
            ],
            contactTitle: 'සම්බන්ධ වන්න', contactHead: 'අද අපව සම්බන්ධ කරගන්න',
            form: { name:'ඔබේ නම', phone:'දුරකථන අංකය', email:'විද්‍යුත් ලිපිනය', msg:'ඔබේ පණිවිඩය', send:'පණිවිඩය යවන්න' },
            footer: { desc:'ශ්‍රී ලාංකික මාර්ග ආරක්ෂිත කිරීමට ඉහළ ගුණාත්මක රිය පැදවීමේ අධ්‍යාපනය ලබා දීමට අපි කැපවී සිටිනවා.', links:'ඉක්මන් සබැඳි', packages:'අපගේ පැකේජ', contact:'සම්බන්ධ වන්න', rights:'සියලු හිමිකම් ඇවිරිණි.' }
        },
        ta: {
            tagline: 'நாளைய பாதுகாப்பான வாகன ஓட்டம்',
            nav: { home:'முகப்பு', about:'எங்களை பற்றி', packages:'தொகுப்புகள்', branches:'கிளைகள்', instructors:'பயிற்றுவிப்பாளர்கள்', gallery:'தொகுப்பு', contact:'தொடர்பு', enroll:'பதிவு செய்யுங்கள்' },
            hero: [
                { title: 'உங்கள் ஓட்டுனர் உரிம பயணம் இங்கே தொடங்குகிறது.', highlight: 'இங்கே தொடங்குகிறது.' },
                { title: 'சிறந்த பயிற்றுவிப்பாளர்களிடம் கற்றுக்கொள்ளுங்கள்.' },
                { title: 'பாதுகாப்பான பயிற்சிக்கு நவீன வாகனங்கள்.' },
                { title: 'விரைவாகவும் பாதுகாப்பாகவும் உரிமம் பெறுங்கள்.' }
            ],
            heroBtn: 'பதிவு செய்யுங்கள்',
            stats: { exp:'வருட அனுபவம்', students:'தேர்ச்சி பெற்ற மாணவர்கள்', branches:'கிளைகள்', rating:'சராசரி மதிப்பீடு' },
            whyTitle: 'ஏன் சிசிரா?', whyHead: 'நாங்கள் உங்களை வாழ்நாள் பாதுகாப்பான ஓட்டுநராக்குகிறோம்',
            features: ['அரசு அங்கீகாரம்','நெகிழ்வான வகுப்பு அட்டவணை','தொழில்முறை பயிற்றுவிப்பாளர்கள்','அதிக தேர்ச்சி விகிதம்','நவீன பயிற்சி வாகனங்கள்','உரிமம் கிடைக்கும் வரை ஆதரவு'],
            pkgTitle: 'எங்கள் தொகுப்புகள்', pkgHead: 'உங்களுக்கு சிறந்த தொகுப்பை தேர்வு செய்யுங்கள்', pkgBtn: 'பதிவு செய்யுங்கள்',
            branchTitle: 'எங்கள் கிளைகள்', branchHead: 'நாங்கள் உங்களுக்கு அருகில் இருக்கிறோம்', viewMap: 'வரைபடத்தில் காண்க',
            instTitle: 'எங்கள் பயிற்றுவிப்பாளர்கள்', instHead: 'சிறந்தவர்களிடம் கற்றுக்கொள்ளுங்கள்', bookBtn: 'அமர்வு பதிவு',
            stepsTitle: 'கற்றல் செயல்முறை', stepsHead: 'உரிமம் பெற எளிய படிகள்',
            steps: ['பதிவு','மருத்துவம்','கோட்பாடு வகுப்புகள்','நடைமுறை பாடங்கள்','சோதனை தேர்வு','உரிம தேர்வு'],
            galleryTitle: 'வெற்றி தொகுப்பு', galleryHead: 'சாதனை தருணங்கள்', galleryBtn: 'மேலும் புகைப்படங்கள்',
            testiTitle: 'மாணவர் கருத்துகள்', testiHead: 'எங்கள் மாணவர்கள் சொல்வது',
            faqTitle: 'அடிக்கடி கேட்கப்படும் கேள்விகள்', faqHead: 'கேள்விகள் உண்டா? எங்களிடம் பதில்கள் உண்டு.',
            faqs: [
                { q:'பயிற்சி எவ்வளவு நேரம் ஆகும்?', a:'தொகுப்பு மற்றும் கற்றல் வேகத்தை பொறுத்து, பொதுவாக 2-4 வாரங்கள் ஆகும்.' },
                { q:'என்ன ஆவணங்கள் தேவை?', a:'தேசிய அடையாள அட்டை (NIC) மற்றும் பதிவு செய்யப்பட்ட மருத்துவரிடமிருந்து சுகாதார சான்றிதழ்.' },
                { q:'செலவு எவ்வளவு?', a:'ரூ. 25,000 முதல் 75,000 வரை.' },
                { q:'பயிற்றுவிப்பாளரை தேர்வு செய்யலாமா?', a:'ஆம், கிடைக்கும் தன்மையை பொறுத்து கோரலாம்.' },
                { q:'வகுப்புகளை மாற்றலாமா?', a:'ஆம், 24 மணி நேரத்திற்கு முன்பு தெரிவிக்க வேண்டும்.' }
            ],
            contactTitle: 'தொடர்பு கொள்ளுங்கள்', contactHead: 'இன்றே எங்களை அழையுங்கள்',
            form: { name:'உங்கள் பெயர்', phone:'தொலைபேசி எண்', email:'மின்னஞ்சல் முகவரி', msg:'உங்கள் செய்தி', send:'செய்தி அனுப்பு' },
            footer: { desc:'இலங்கை சாலைகளை பாதுகாப்பானதாக்க உயர்தர வாகன கல்வி வழங்க கடமைப்பட்டுள்ளோம்.', links:'விரைவு இணைப்புகள்', packages:'தொகுப்புகள்', contact:'தொடர்பு', rights:'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.' }
        }
    };
    const t = translations[lang];

    const heroSlides = [
        {
            title: "Your Journey to a Driving License Starts Here.",
            subtitle: "Professional driving lessons with experienced instructors. Join SISIRA Driving Training School and become a safe and confident driver.",
            image: "/images/1%20(1).jpeg"
        },
        {
            title: "Learn from the Best Instructors in Town.",
            subtitle: "We provide personalized training to ensure you pass your driving test on the first try with absolute confidence.",
            image: "/images/1%20(2).jpeg"
        },
        {
            title: "Modern Vehicles for Safe Training.",
            subtitle: "Experience driving in our fleet of modern, well-maintained vehicles equipped with dual controls for your safety.",
            image: "/images/1%20(3).jpeg"
        },
        {
            title: "Get Your License Quickly & Safely.",
            subtitle: "Join our expert training programs today and confidently drive anywhere in Sri Lanka.",
            image: "/images/1%20(4).jpeg"
        }
    ];

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

    const scrollTo = (id) => {
        setMobileMenuOpen(false);
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const faqs = [
        { q: "How long does the training take?", a: "Training duration varies based on the package and your learning speed, usually taking 2-4 weeks." },
        { q: "What documents are required?", a: "You need a valid National Identity Card (NIC) and a medical certificate from a registered doctor." },
        { q: "How much does it cost?", a: "Our packages range from LKR 25,000 to LKR 75,000 depending on the vehicle classes." },
        { q: "Can I choose my instructor?", a: "Yes, you can request a specific instructor based on their availability." },
        { q: "Can I reschedule my lessons?", a: "Yes, you can reschedule lessons by notifying us at least 24 hours in advance." }
    ];

    const learningSteps = [
        { icon: <MapPin />, title: "01", desc: "Register" },
        { icon: <ShieldCheck />, title: "02", desc: "Medical" },
        { icon: <BookOpen />, title: "03", desc: "Theory Classes" },
        { icon: <Car />, title: "04", desc: "Practical Lessons" },
        { icon: <CheckCircle2 />, title: "05", desc: "Trial Test" },
        { icon: <Star />, title: "06", desc: "License Test" },
    ];

    const fadeUp = {
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
    };

    // Loading progress
    useEffect(() => {
        const interval = setInterval(() => {
            setLoadProgress(prev => {
                if (prev >= 100) { clearInterval(interval); return 100; }
                return prev + Math.random() * 18;
            });
        }, 120);
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2200);
        return () => { clearInterval(interval); clearTimeout(timer); };
    }, []);

    return (
        <>
        {/* ===== LOADER ===== */}
        <AnimatePresence>
        {isLoading && (
            <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center"
            >
                {/* Logo */}
                <motion.img
                    src="/images/logo%20home.jpg"
                    alt="Sisira"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="h-28 object-contain mb-6"
                />

                {/* Road + Car Animation */}
                <div className="relative w-72 h-20 mb-4 overflow-hidden">
                    {/* Road SVG */}
                    <svg viewBox="0 0 300 80" className="w-full h-full" fill="none">
                        {/* Road surface */}
                        <ellipse cx="150" cy="65" rx="145" ry="18" fill="#e2e8f0" />
                        <ellipse cx="150" cy="63" rx="130" ry="14" fill="#cbd5e1" />
                        {/* Dashed center line */}
                        <line x1="30" y1="62" x2="70" y2="62" stroke="white" strokeWidth="2" strokeDasharray="8 6" />
                        <line x1="90" y1="62" x2="130" y2="62" stroke="white" strokeWidth="2" strokeDasharray="8 6" />
                        <line x1="150" y1="62" x2="190" y2="62" stroke="white" strokeWidth="2" strokeDasharray="8 6" />
                        <line x1="210" y1="62" x2="250" y2="62" stroke="white" strokeWidth="2" strokeDasharray="8 6" />
                    </svg>

                    {/* Animated Car */}
                    <motion.div
                        initial={{ x: -60 }}
                        animate={{ x: 260 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        className="absolute top-4 left-0"
                    >
                        <svg width="52" height="28" viewBox="0 0 52 28" fill="none">
                            <rect x="6" y="10" width="40" height="14" rx="4" fill="#0b1f5c"/>
                            <rect x="12" y="4" width="26" height="10" rx="3" fill="#1e3a8a"/>
                            <rect x="14" y="6" width="10" height="6" rx="1" fill="#93c5fd" opacity="0.8"/>
                            <rect x="27" y="6" width="10" height="6" rx="1" fill="#93c5fd" opacity="0.8"/>
                            <circle cx="14" cy="24" r="4" fill="#1e293b"/>
                            <circle cx="14" cy="24" r="2" fill="#64748b"/>
                            <circle cx="38" cy="24" r="4" fill="#1e293b"/>
                            <circle cx="38" cy="24" r="2" fill="#64748b"/>
                            {/* Speed lines */}
                            <line x1="0" y1="13" x2="6" y2="13" stroke="#be1212" strokeWidth="1.5" opacity="0.7"/>
                            <line x1="0" y1="17" x2="4" y2="17" stroke="#be1212" strokeWidth="1" opacity="0.5"/>
                        </svg>
                    </motion.div>
                </div>

                {/* Progress Bar */}
                <div className="w-64 mb-3">
                    <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
                        <motion.div
                            className="absolute left-0 top-0 h-full bg-[#0b1f5c] rounded-full"
                            initial={{ width: '0%' }}
                            animate={{ width: `${Math.min(loadProgress, 100)}%` }}
                            transition={{ ease: 'easeOut' }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-[10px] font-black text-white drop-shadow">{Math.min(Math.round(loadProgress), 100)}%</span>
                        </div>
                    </div>
                </div>

                <p className="text-sm font-semibold text-slate-500">Preparing Your Driving Journey...</p>
                <p className="text-xs text-slate-400 mt-1">Please wait...</p>
            </motion.div>
        )}
        </AnimatePresence>

        {/* ===== MAIN PAGE ===== */}
        <div className="font-sans text-slate-800 antialiased overflow-x-hidden bg-slate-50">
            <Head>
                <title>Sisira Driving Training School | Monaragala Learners</title>
                <meta name="description" content="Sisira Driving Training School (Sisira Learners) provides professional driving lessons in Monaragala, Sri Lanka. Experienced instructors, modern vehicles, and government-approved courses to get your driving license safely." />
                <meta name="keywords" content="sisiradrivingtraining school, sisira learners, driving school, monaragala learners, driving school monaragala, driving school sri lanka, get driving license monaragala, best driving school in moneragala, driving instructors monaragala" />
            </Head>

            {/* Sticky Header Wrapper */}
            <div className="sticky top-0 z-50 w-full shadow-sm">
                {/* Top Bar - Full Width */}
                <div className="bg-[#0b1f5c] w-full">
                    <div className={`text-white text-xs transition-all duration-300 overflow-hidden flex items-center justify-between px-4 md:px-8 ${isScrolled ? 'h-0 py-0 opacity-0' : 'h-auto py-2 opacity-100'}`}>
                        {/* Left: Contact Info - hidden on mobile */}
                        <div className="hidden md:flex items-center space-x-6">
                            <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-2" /> {settings?.phone || '+94 77 123 4567'}</span>
                            <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-2" /> {settings?.email || 'info@sisira.lk'}</span>
                            <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-2" /> Mon - Sat: {settings?.open_time || '8:00 AM'} - {settings?.close_time || '6:00 PM'}</span>
                        </div>
                        {/* Right: Language Selector + Social - full width on mobile */}
                        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                            {/* Language Selector */}
                            <div className="flex items-center gap-1 bg-white/10 rounded-full px-1 py-0.5">
                                {[['en','EN',11],['si','සිං',11],['ta','தமி',9]].map(([code, label, size]) => (
                                    <button
                                        key={code}
                                        onClick={() => setLang(code)}
                                        style={{ fontSize: `${size}px` }}
                                        className={`px-2.5 py-1 rounded-full font-bold transition-all ${
                                            lang === code ? 'bg-[#be1212] text-white shadow' : 'text-white/80 hover:text-white'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            {/* Social */}
                            <div className="flex space-x-3">
                                {settings?.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer" className="hover:text-blue-300 transition"><Facebook className="w-4 h-4" /></a>}
                                {settings?.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer" className="hover:text-blue-300 transition"><Instagram className="w-4 h-4" /></a>}
                                {settings?.tiktok && <a href={settings.tiktok} target="_blank" rel="noreferrer" className="hover:text-blue-300 transition">
                                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/></svg>
                                </a>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navbar */}
                <nav className={`bg-white transition-all duration-300 ${isScrolled ? 'py-3' : 'py-4 md:py-5'}`}>
                    <div className="container mx-auto px-4 max-w-7xl flex justify-between items-center">
                        <div className="flex items-center">
                            <img src="/images/logo%20home.jpg" alt="Sisira Logo" className="h-12 md:h-16 w-auto object-contain" />
                        </div>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center space-x-8 text-sm font-bold text-slate-700">
                            <button onClick={() => scrollTo('home')} className="text-[#be1212] hover:text-[#be1212] transition">{t.nav.home}</button>
                            <button onClick={() => scrollTo('about')} className="hover:text-[#be1212] transition">{t.nav.about}</button>
                            <button onClick={() => scrollTo('packages')} className="hover:text-[#be1212] transition">{t.nav.packages}</button>
                            <button onClick={() => scrollTo('branches')} className="hover:text-[#be1212] transition">{t.nav.branches}</button>
                            <button onClick={() => scrollTo('instructors')} className="hover:text-[#be1212] transition">{t.nav.instructors}</button>
                            <button onClick={() => scrollTo('gallery')} className="hover:text-[#be1212] transition">{t.nav.gallery}</button>
                            <button onClick={() => scrollTo('contact')} className="hover:text-[#be1212] transition">{t.nav.contact}</button>
                            <Link href="/login" className="bg-[#be1212] text-white px-6 py-2.5 rounded-md font-bold hover:bg-red-800 transition shadow-sm">
                                {t.nav.enroll}
                            </Link>
                        </div>

                        {/* Mobile Menu Button */}
                        <button className="md:hidden text-slate-800" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </nav>
            </div>

            {/* Mobile Menu Dropdown */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed inset-0 z-40 bg-white pt-20 px-6 flex flex-col space-y-4 text-lg font-bold text-slate-800"
                    >
                        <button onClick={() => scrollTo('home')} className="text-left border-b pb-2">{t.nav.home}</button>
                        <button onClick={() => scrollTo('about')} className="text-left border-b pb-2">{t.nav.about}</button>
                        <button onClick={() => scrollTo('packages')} className="text-left border-b pb-2">{t.nav.packages}</button>
                        <button onClick={() => scrollTo('branches')} className="text-left border-b pb-2">{t.nav.branches}</button>
                        <button onClick={() => scrollTo('instructors')} className="text-left border-b pb-2">{t.nav.instructors}</button>
                        <button onClick={() => scrollTo('contact')} className="text-left border-b pb-2">{t.nav.contact}</button>
                        <Link href="/login" className="bg-[#be1212] text-white text-center py-3 rounded-md mt-4">{t.nav.enroll}</Link>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hero Slider Section */}
            <section id="home" className="relative w-full bg-slate-50 flex flex-col md:block">
                
                {/* --- MOBILE VIEW --- */}
                <div className="md:hidden w-full relative">
                    <div className="relative w-full h-[520px] bg-slate-900 overflow-hidden">
                        <AnimatePresence mode="wait">
                            <motion.img 
                                key={currentSlide}
                                src={heroSlides[currentSlide].image}
                                alt="Hero Background"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.5 }}
                                className="absolute inset-0 w-full h-full object-cover object-center"
                            />
                        </AnimatePresence>

                        {/* White gradient fade - bottom */}
                        <div className="absolute bottom-0 left-0 right-0 h-[55%] bg-gradient-to-t from-white via-white/95 to-transparent z-10"></div>

                        <div className="absolute bottom-0 left-0 right-0 px-6 pb-6 z-20 text-center">
                            <AnimatePresence mode="wait">
                                <motion.div 
                                    key={currentSlide}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.4 }}
                                >
                                    <p className="text-[#be1212] font-bold text-[9px] tracking-widest uppercase mb-1">{t.tagline}</p>
                                    <h1 className="text-2xl font-black text-[#0b1f5c] leading-[1.2] mb-4 tracking-tight">
                                        {t.hero[currentSlide]?.title}
                                    </h1>
                                    <Link href="/login" className="inline-block px-8 py-3 bg-[#be1212] text-white rounded-lg font-bold text-sm shadow-md">
                                        {t.heroBtn} →
                                    </Link>
                                    <div className="flex justify-center gap-2 mt-4">
                                        {heroSlides.map((_, i) => (
                                            <button key={i} onClick={() => setCurrentSlide(i)}
                                                className={`h-1.5 rounded-full transition-all ${currentSlide === i ? 'w-6 bg-[#be1212]' : 'w-1.5 bg-slate-300'}`}
                                            />
                                        ))}
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* --- DESKTOP VIEW --- */}
                <div className="hidden md:flex relative w-full h-[750px] items-center overflow-hidden bg-slate-100">
                    {/* Background Images */}
                    <AnimatePresence mode="wait">
                        <motion.img 
                            key={currentSlide}
                            src={heroSlides[currentSlide].image}
                            alt="Hero Background"
                            initial={{ opacity: 0, scale: 1.02 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.8 }}
                            className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                    </AnimatePresence>
                    
                    {/* Gradient Overlay for Text Readability */}
                    <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent w-3/4 lg:w-2/3"></div>
                    
                    {/* Slider Controls (Arrows) */}
                    <button onClick={prevSlide} className="absolute left-8 top-1/2 -translate-y-1/2 bg-white p-3 rounded-full text-slate-800 hover:bg-slate-100 shadow-xl z-30 transition">
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button onClick={nextSlide} className="absolute right-8 top-1/2 -translate-y-1/2 bg-white p-3 rounded-full text-slate-800 hover:bg-slate-100 shadow-xl z-30 transition">
                        <ChevronRight className="w-6 h-6" />
                    </button>

                    {/* Content */}
                    <div className="container mx-auto px-20 max-w-7xl relative z-10 pt-10">
                        <div className="max-w-xl">
                            <AnimatePresence mode="wait">
                                <motion.div 
                                    key={currentSlide}
                                    initial={{ opacity: 0, x: -30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 30 }}
                                    transition={{ duration: 0.5 }}
                                >
                                    <p className="text-[#be1212] font-bold text-sm tracking-widest uppercase mb-4">{t.tagline}</p>
                                    <h1 className="text-5xl lg:text-[56px] font-black text-[#0b1f5c] leading-[1.1] mb-6 tracking-tight">
                                        {t.hero[currentSlide]?.title}
                                    </h1>
                                    <p className="text-slate-800 mb-10 text-lg leading-relaxed font-medium max-w-md">
                                        {heroSlides[currentSlide].subtitle}
                                    </p>
                                    <div className="flex flex-wrap gap-4 items-center">
                                        <Link href="/login" className="bg-[#be1212] text-white px-8 py-3.5 rounded-md font-bold text-base hover:bg-red-800 transition shadow-lg">
                                            {t.heroBtn}
                                        </Link>
                                        <button onClick={() => scrollTo('packages')} className="bg-white text-slate-800 border-2 border-slate-300 px-8 py-3.5 rounded-md font-bold text-base hover:bg-slate-50 transition shadow-sm">
                                            {t.nav.packages}
                                        </button>
                                    </div>
                                    {/* Slider Dots */}
                                    <div className="flex gap-2 mt-12">
                                        {heroSlides.map((_, i) => (
                                            <button 
                                                key={i} 
                                                onClick={() => setCurrentSlide(i)}
                                                className={`h-2.5 rounded-full transition-all shadow-sm ${currentSlide === i ? 'w-8 bg-[#be1212]' : 'w-2.5 bg-white border border-slate-300 hover:bg-slate-200'}`}
                                            />
                                        ))}
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Bar */}
            <motion.div 
                initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}
                className="bg-[#0b1f5c] relative z-20 mx-4 md:mx-auto md:max-w-6xl -mt-10 rounded-2xl shadow-xl overflow-hidden"
            >
                <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/20 text-white relative z-10">
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center hover:bg-white/5 transition">
                        <Car className="w-8 h-8 mb-2 text-blue-200" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">15+</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">{t.stats.exp}</p>
                    </div>
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center hover:bg-white/5 transition">
                        <Users className="w-8 h-8 mb-2 text-blue-200" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">{stats?.students > 10000 ? stats.students + '+' : '10,000+'}</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">{t.stats.students}</p>
                    </div>
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center hover:bg-white/5 transition">
                        <MapPin className="w-8 h-8 mb-2 text-blue-200" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">{stats?.branches || 5}+</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">{t.stats.branches}</p>
                    </div>
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center hover:bg-white/5 transition">
                        <Star className="w-8 h-8 mb-2 text-amber-400" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">4.9</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">{t.stats.rating}</p>
                    </div>
                </div>
                {/* Red swoosh at bottom right */}
                <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-[#be1212] rounded-full blur-2xl opacity-50 pointer-events-none"></div>
            </motion.div>

            {/* About / Why Choose Us */}
            <section id="about" className="py-20 md:py-28 px-4 bg-white relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#0b1f5c 1.5px, transparent 1.5px)', backgroundSize: '30px 30px' }}></div>
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-50 rounded-full blur-[100px] opacity-60 -translate-y-1/2 translate-x-1/3"></div>
                <div className="container mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center relative z-10">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="relative">
                        <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border-8 border-white">
                            <img src="/images/new.jpg" alt="Training Car" className="w-full h-full object-cover bg-slate-100 hover:scale-105 transition-transform duration-700" />
                        </div>
                        <motion.div 
                            initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, type: "spring" }}
                            className="absolute -bottom-6 -right-6 bg-white p-4 rounded-xl shadow-xl flex items-center gap-3 border border-slate-100"
                        >
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase">Success Rate</p>
                                <p className="text-xl font-black text-[#0b1f5c]">98%</p>
                            </div>
                        </motion.div>
                    </motion.div>
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">{t.whyTitle}</p>
                        <h2 className="text-3xl md:text-4xl font-black text-[#0b1f5c] mb-6 tracking-tight">{t.whyHead}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 mt-8 font-semibold text-sm text-slate-700">
                            {t.features.map((feature, i) => (
                                <motion.div 
                                    key={i} 
                                    initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                                    className="flex items-center gap-3"
                                >
                                    <div className="bg-blue-50 p-1.5 rounded-full"><CheckCircle2 className="w-4 h-4 text-[#0b1f5c]" /></div>
                                    {feature}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Packages (Dynamic from Admin Dashboard) */}
            <section id="packages" className="py-24 bg-slate-50 px-4 border-t border-slate-200 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <img src="/images/1%20(3).jpeg" alt="Background" className="w-full h-full object-cover" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-slate-50/95 to-slate-50"></div>
                <div className="absolute -left-40 top-20 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-[80px] opacity-40"></div>
                <div className="absolute -right-40 bottom-20 w-96 h-96 bg-red-200 rounded-full mix-blend-multiply filter blur-[80px] opacity-30"></div>
                
                <div className="container mx-auto max-w-7xl relative z-10">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">{t.pkgTitle}</p>
                        <h2 className="text-3xl md:text-4xl font-black text-[#0b1f5c] tracking-tight">{t.pkgHead}</h2>
                    </motion.div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {categories && categories.length > 0 ? categories.slice(0, 3).map((cat, i) => {
                            // Highlight the middle item as popular
                            const isPopular = i === 1;
                            // Make the third item premium (red) if it exists
                            const isPremium = i === 2;

                            return (
                                <motion.div 
                                    key={cat.id}
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.15 }}
                                    className={`rounded-2xl p-8 flex flex-col relative transition-all duration-300 hover:-translate-y-2 
                                        ${isPremium ? 'bg-gradient-to-br from-[#be1212] to-[#8a0b0b] shadow-lg text-white' : 
                                          isPopular ? 'bg-white shadow-xl border-2 border-[#0b1f5c] transform md:-translate-y-4' : 
                                          'bg-white shadow-sm border border-slate-200 hover:shadow-lg'}`}
                                >
                                    {isPopular && <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#be1212] text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full z-10 shadow-md">POPULAR</div>}
                                    
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className={`p-3 rounded-lg ${isPremium ? 'bg-white/20 backdrop-blur-sm' : 'bg-slate-100'}`}>
                                            <Car className={`w-6 h-6 ${isPremium ? 'text-white' : 'text-[#0b1f5c]'}`} />
                                        </div>
                                        <h3 className={`text-xl font-bold ${isPremium ? 'text-white' : 'text-slate-800'}`}>{cat.name} Package</h3>
                                    </div>
                                    
                                    <p className={`text-sm mb-6 ${isPremium ? 'text-blue-100' : 'text-slate-500'}`}>{cat.description || `Complete training for ${cat.name}`}</p>
                                    
                                    <ul className={`space-y-3 mb-8 flex-1 text-sm font-semibold ${isPremium ? 'text-white/90' : 'text-slate-600'}`}>
                                        {(() => {
                                            let vehicles = [];
                                            if (cat.vehicle_list) {
                                                try {
                                                    vehicles = typeof cat.vehicle_list === 'string' ? JSON.parse(cat.vehicle_list) : cat.vehicle_list;
                                                } catch(e) {
                                                    vehicles = typeof cat.vehicle_list === 'string' ? cat.vehicle_list.split(',').map(v=>v.trim()) : [];
                                                }
                                            }
                                            return Array.isArray(vehicles) ? vehicles.map((v, idx) => (
                                                <li key={idx} className="flex items-center gap-2">
                                                    <CheckCircle2 className={`w-4 h-4 ${isPremium ? 'text-white' : 'text-green-500'}`} /> {v}
                                                </li>
                                            )) : null;
                                        })()}
                                        <li className="flex items-center gap-2"><CheckCircle2 className={`w-4 h-4 ${isPremium ? 'text-white' : 'text-green-500'}`} /> Practical Lessons</li>
                                        <li className="flex items-center gap-2"><CheckCircle2 className={`w-4 h-4 ${isPremium ? 'text-white' : 'text-green-500'}`} /> Trial Test</li>
                                    </ul>
                                    
                                    <div className="mt-auto">
                                        <Link href="/login" className={`block w-full text-center py-3 font-bold rounded-lg transition shadow-sm
                                            ${isPremium ? 'bg-white text-[#be1212] hover:bg-slate-100' : 
                                              isPopular ? 'bg-[#0b1f5c] text-white hover:bg-blue-900' : 
                                              'border-2 border-slate-200 text-slate-700 hover:border-[#0b1f5c] hover:text-[#0b1f5c]'}`}>
                                            {t.pkgBtn}
                                        </Link>
                                    </div>
                                </motion.div>
                            );
                        }) : (
                            <div className="col-span-full text-center py-10 text-slate-500">Packages will be loaded from the system.</div>
                        )}
                    </div>
                </div>
            </section>

            {/* Branches */}
            <section id="branches" className="py-24 bg-white px-4 border-t border-slate-200 relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(to right, #808080 1px, transparent 1px), linear-gradient(to bottom, #808080 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
                <div className="container mx-auto max-w-7xl relative z-10">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">{t.branchTitle}</p>
                        <h2 className="text-3xl font-black text-[#0b1f5c] tracking-tight">{t.branchHead}</h2>
                    </motion.div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {branches && branches.length > 0 ? branches.map((branch, i) => (
                            <motion.div 
                                key={i} 
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-slate-50 rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300 group"
                            >
                                <div className="h-52 bg-slate-200 relative overflow-hidden">
                                    {branch.image ? (
                                        <img src={branch.image} alt={branch.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-200 group-hover:scale-110 transition-transform duration-500"><Building className="w-12 h-12" /></div>
                                    )}
                                    {/* Permanent bottom shade */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f5c]/80 via-black/20 to-transparent"></div>
                                    {/* Branch name on image */}
                                    <div className="absolute bottom-0 left-0 right-0 p-4">
                                        <h3 className="text-white font-black text-lg leading-tight drop-shadow-lg">{branch.name}</h3>
                                        {branch.address && (
                                            <p className="text-white/75 text-xs mt-1 flex items-center gap-1 line-clamp-1">
                                                <MapPin className="w-3 h-3 flex-shrink-0" />{branch.address}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-black text-[#0b1f5c] mb-4">{branch.name}</h3>
                                    <div className="space-y-3 text-sm font-medium text-slate-600">
                                        <p className="flex items-start gap-3"><MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#be1212]" /> <span className="leading-tight">{branch.address}</span></p>
                                        <p className="flex items-center gap-3"><Phone className="w-4 h-4 flex-shrink-0 text-[#be1212]" /> {branch.phone}</p>
                                        <p className="flex items-center gap-3"><Clock className="w-4 h-4 flex-shrink-0 text-[#be1212]" /> 8:00 AM - 6:00 PM</p>
                                    </div>
                                    {branch.map_url && (
                                        <a href={branch.map_url} target="_blank" rel="noreferrer" className="mt-6 w-full flex items-center justify-center bg-white border border-slate-200 py-2 rounded-lg text-[#be1212] font-bold text-sm hover:bg-slate-50 transition">
                                            <MapPin className="w-4 h-4 mr-2" /> {t.viewMap}
                                        </a>
                                    )}
                                </div>
                            </motion.div>
                        )) : (
                            <div className="col-span-full text-center text-slate-500 font-medium py-10">Branch details will be loaded from the system.</div>
                        )}
                    </div>
                </div>
                
                {/* Custom Animated Map Section - FULL WIDTH */}
                <div className="w-full h-[500px] md:h-[600px] mt-24 relative bg-[#f1f5f9] group border-t border-b border-slate-200">
                    
                    <div className="absolute inset-0 z-10 pointer-events-auto">
                        <MapContainer 
                            center={[7.8731, 80.7718]} 
                            zoom={8} 
                            scrollWheelZoom={false} 
                            dragging={false}
                            zoomControl={false}
                            doubleClickZoom={false}
                            style={{ height: '100%', width: '100%', backgroundColor: '#f1f5f9' }}
                        >
                            <TileLayer
                                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                            />
                            
                            {/* Controller to fit map to all bounds */}
                            <FitBoundsController coordsList={
                                mappableBranches.length > 0 
                                ? mappableBranches.map(b => [parseFloat(b.latitude), parseFloat(b.longitude)])
                                : []
                            } />

                            {mappableBranches.map((branch, i) => {
                                const coords = [parseFloat(branch.latitude), parseFloat(branch.longitude)];
                                return (
                                    <BranchMarker 
                                        key={branch.id || i} 
                                        branch={branch}
                                        coords={coords}
                                        isActive={activeMapPin === i}
                                        onClick={() => setActiveMapPin(i)}
                                        viewMapText={t.viewMap}
                                    />
                                );
                            })}
                        </MapContainer>
                    </div>

                    {/* White Shading on 4 sides for 3D/blend effect */}
                    <div className="absolute inset-0 shadow-[inset_0_0_120px_80px_#ffffff] pointer-events-none z-[1000] mix-blend-normal"></div>

                    {mappableBranches.length === 0 && (
                        <div className="absolute inset-0 z-30 flex items-center justify-center text-slate-400 font-bold bg-[#f1f5f9]/80">Add coordinates to branches to see them on the map</div>
                    )}
                </div>
            </section>

            {/* Instructors */}
            <section id="instructors" className="py-24 bg-slate-50 px-4 border-t border-slate-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-2/3 h-full bg-[#0b1f5c]/[0.03] rounded-l-full blur-[80px] transform translate-x-1/3"></div>
                <div className="absolute bottom-0 left-0 w-1/2 h-full bg-[#be1212]/[0.03] rounded-r-full blur-[80px] transform -translate-x-1/3"></div>
                <div className="container mx-auto max-w-7xl relative z-10">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">{t.instTitle}</p>
                        <h2 className="text-3xl font-black text-[#0b1f5c] tracking-tight">{t.instHead}</h2>
                    </motion.div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {teamInstructors && teamInstructors.length > 0 ? teamInstructors.map((inst, i) => (
                            <motion.div 
                                key={i} 
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center hover:shadow-xl transition-shadow group"
                            >
                                <div className="w-24 h-24 rounded-full p-1 border-2 border-slate-100 group-hover:border-[#be1212] transition-colors mb-4">
                                    <img src={inst.profile_photo_url || "/images/logo%20home.jpg"} alt={inst.name} className={`w-full h-full rounded-full shadow-sm bg-slate-100 ${inst.profile_photo_url ? 'object-cover' : 'object-contain p-2'}`} />
                                </div>
                                <h4 className="font-bold text-lg text-slate-900 leading-tight mb-1">{inst.name}</h4>
                                <p className="text-xs text-[#be1212] font-bold uppercase tracking-wider mb-3">{inst.experience || 'Experienced'} Instructor</p>
                                <p className="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full mb-4">Sinhala / English</p>
                                <Link href="/login" className="mt-auto w-full text-sm font-bold text-[#0b1f5c] border border-[#0b1f5c] bg-transparent text-center py-2 rounded-lg hover:bg-[#0b1f5c] hover:text-white transition">{t.bookBtn}</Link>
                            </motion.div>
                        )) : (
                            <div className="col-span-full text-center text-slate-500 font-medium py-10">Instructor details will be loaded from the system.</div>
                        )}
                    </div>
                </div>
            </section>

            {/* Learning Process */}
            <section className="py-24 px-4 border-t border-slate-200 text-center relative overflow-hidden">
                <div className="absolute inset-0">
                    <img src="/images/1%20(2).jpeg" alt="Background" className="w-full h-full object-cover opacity-30" />
                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm"></div>
                </div>
                <div className="container mx-auto max-w-7xl relative z-10">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">{t.stepsTitle}</p>
                        <h2 className="text-3xl font-black text-[#0b1f5c] tracking-tight mb-16">{t.stepsHead}</h2>
                    </motion.div>
                    
                    <div className="flex flex-wrap justify-center gap-4 md:gap-8 items-start relative">
                        {/* Connecting line for desktop */}
                        <div className="hidden lg:block absolute top-10 left-16 right-16 h-0.5 bg-slate-200 z-0"></div>
                        
                        {learningSteps.map((step, i) => (
                            <motion.div 
                                key={i} 
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1, type: "spring" }}
                                className="relative z-10 w-[140px] flex flex-col items-center group"
                            >
                                <div className="w-20 h-20 bg-white border-4 border-slate-100 group-hover:border-[#0b1f5c] rounded-full flex flex-col items-center justify-center text-[#be1212] group-hover:text-[#0b1f5c] group-hover:shadow-lg transition-all duration-300 mb-4 group-hover:-translate-y-2 relative">
                                    {React.cloneElement(step.icon, { className: "w-6 h-6 mb-1" })}
                                    <div className="absolute -top-2 -right-2 bg-[#be1212] text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-md">{step.title}</div>
                                </div>
                                <h4 className="font-black text-slate-900 text-sm uppercase tracking-wide">{t.steps[i]}</h4>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FULL WIDTH SUCCESS GALLERY */}
            <section id="gallery" className="py-24 bg-slate-900 px-4 text-white">
                <div className="container mx-auto max-w-7xl">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">{t.galleryTitle}</p>
                        <h2 className="text-3xl md:text-4xl font-black tracking-tight">{t.galleryHead}</h2>
                    </motion.div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((n, i) => (
                            <motion.div 
                                key={n}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-slate-800 aspect-square rounded-2xl overflow-hidden group relative"
                            >
                                <img src={`/images/students (${n}).jpeg`} alt={`Gallery ${n}`} className="w-full h-full object-cover bg-slate-100 group-hover:scale-110 transition-transform duration-700"/>
                            </motion.div>
                        ))}
                    </div>
                    <div className="text-center mt-12">
                        <button className="px-8 py-3.5 bg-white text-slate-900 font-bold rounded-lg hover:bg-slate-200 transition shadow-lg">{t.galleryBtn}</button>
                    </div>
                </div>
            </section>

            {/* FULL WIDTH GOOGLE REVIEWS */}
            <section className="py-24 bg-white px-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(#0b1f5c 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
                <div className="container mx-auto max-w-7xl relative z-10">
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-16">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <svg viewBox="0 0 24 24" width="32" height="32" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                            </svg>
                            <h2 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">Google Reviews</h2>
                        </div>
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <span className="text-2xl font-bold text-slate-900">4.9</span>
                            <div className="flex text-amber-500">
                                {[1,2,3,4,5].map(s => <Star key={s} className="w-5 h-5 fill-current" />)}
                            </div>
                        </div>
                        <p className="text-slate-500 font-medium">{t.testiHead} based on 250+ reviews</p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { name: "Kavindu Dilshan", date: "2 months ago", text: "Best driving school in Moneragala. Instructors are very friendly and helpful. I passed my exam on first attempt!", img: "https://ui-avatars.com/api/?name=Kavindu+Dilshan&background=0D8ABC&color=fff&size=128" },
                            { name: "Sameera Perera", date: "4 months ago", text: "Highly professional service and very clear instructions. The vehicles are in great condition. Highly recommended!", img: "https://ui-avatars.com/api/?name=Sameera+Perera&background=ef4444&color=fff&size=128" },
                            { name: "Nimali Fernando", date: "5 months ago", text: "I was very nervous to drive but their instructors were extremely patient. Got my license without any hassle. Thank you!", img: "https://ui-avatars.com/api/?name=Nimali+Fernando&background=10b981&color=fff&size=128" },
                            { name: "Kasun Silva", date: "8 months ago", text: "Great experience. The process is very smooth. They managed all my paperwork perfectly. Highly recommended for beginners.", img: "https://ui-avatars.com/api/?name=Kasun+Silva&background=f59e0b&color=fff&size=128" }
                        ].map((review, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    <img src={review.img} alt={review.name} className="w-12 h-12 rounded-full object-cover shadow-sm" />
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-sm">{review.name}</h4>
                                        <p className="text-xs text-slate-500 font-medium">{review.date}</p>
                                    </div>
                                    <div className="ml-auto flex-shrink-0">
                                        <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                        </svg>
                                    </div>
                                </div>
                                <div className="flex text-amber-500 mb-3 gap-0.5">
                                    {[1,2,3,4,5].map(s => <Star key={s} className="w-3.5 h-3.5 fill-current" />)}
                                </div>
                                <p className="text-sm font-medium text-slate-700 leading-relaxed line-clamp-4">
                                    "{review.text}"
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ & Contact Form */}
            <section id="contact" className="py-24 bg-white px-4 border-t border-slate-200 relative overflow-hidden">
                <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-blue-50/50 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-red-50/50 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="container mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-16 items-start relative z-10">
                    {/* FAQ */}
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">{t.faqTitle}</p>
                        <h3 className="text-3xl md:text-4xl font-black text-[#0b1f5c] tracking-tight mb-8">{t.faqHead}</h3>
                        <div className="space-y-4">
                            {t.faqs.map((faq, i) => (
                                <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden hover:border-[#0b1f5c] transition-colors">
                                    <button 
                                        className="w-full px-6 py-5 flex items-center justify-between font-bold text-base text-slate-800 text-left focus:outline-none"
                                        onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                                    >
                                        {faq.q}
                                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${activeFaq === i ? 'rotate-180 text-[#be1212]' : ''}`} />
                                    </button>
                                    <AnimatePresence>
                                        {activeFaq === i && (
                                            <motion.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-6 pb-5 text-sm font-medium text-slate-600 border-t border-slate-200/60 pt-4">
                                                    {faq.a}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Contact Form */}
                    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                        <div className="bg-[#0b1f5c] p-8 md:p-10 rounded-3xl shadow-2xl text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-[#be1212] rounded-full blur-[100px] opacity-40 pointer-events-none"></div>
                            <div className="relative z-10">
                                <p className="text-blue-200 font-bold text-xs tracking-widest uppercase mb-2">{t.contactTitle}</p>
                                <h3 className="text-3xl font-black tracking-tight mb-8">{t.contactHead}</h3>
                                
                                <form className="space-y-5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <input type="text" placeholder={t.form.name} className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-white/50 focus:outline-none focus:border-white focus:bg-white/20 transition backdrop-blur-sm" />
                                        <input type="text" placeholder={t.form.phone} className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-white/50 focus:outline-none focus:border-white focus:bg-white/20 transition backdrop-blur-sm" />
                                    </div>
                                    <input type="email" placeholder={t.form.email} className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-white/50 focus:outline-none focus:border-white focus:bg-white/20 transition backdrop-blur-sm" />
                                    <textarea rows="4" placeholder={t.form.msg} className="w-full px-5 py-4 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-white/50 focus:outline-none focus:border-white focus:bg-white/20 transition backdrop-blur-sm resize-none"></textarea>
                                    <button type="button" className="w-full py-4 bg-[#be1212] text-white font-black rounded-xl hover:bg-red-800 transition shadow-lg text-lg mt-2">{t.form.send}</button>
                                </form>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-950 text-slate-300 pt-20 pb-6 px-4 relative overflow-hidden border-t-[6px] border-[#be1212]">
                <div className="absolute inset-0 opacity-10">
                    <img src="/images/1%20(4).jpeg" alt="Footer bg" className="w-full h-full object-cover" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/95 to-slate-950/80"></div>
                
                <div className="container mx-auto max-w-7xl relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                        {/* Column 1 */}
                        <div>
                            <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl inline-block mb-6 border border-white/10">
                                <img src="/images/app%20logo.jpeg" alt="Sisila" className="h-12 w-auto rounded-lg" />
                            </div>
                            <p className="text-sm font-medium mb-6 leading-relaxed opacity-80">
                                We are committed to providing high quality driving education and making Sri Lankan roads safer.
                            </p>
                            <div className="flex space-x-4">
                                {settings?.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#be1212] hover:text-white transition"><Facebook className="w-4 h-4" /></a>}
                                {settings?.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#be1212] hover:text-white transition"><Instagram className="w-4 h-4" /></a>}
                                {settings?.tiktok && <a href={settings.tiktok} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#be1212] hover:text-white transition">
                                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/></svg>
                                </a>}
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div>
                            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">{t.footer.links}</h4>
                            <ul className="space-y-4 text-sm font-medium opacity-80">
                                <li><button onClick={() => scrollTo('home')} className="hover:text-white hover:translate-x-1 transition block">{t.nav.home}</button></li>
                                <li><button onClick={() => scrollTo('about')} className="hover:text-white hover:translate-x-1 transition block">{t.nav.about}</button></li>
                                <li><button onClick={() => scrollTo('packages')} className="hover:text-white hover:translate-x-1 transition block">{t.nav.packages}</button></li>
                                <li><button onClick={() => scrollTo('branches')} className="hover:text-white hover:translate-x-1 transition block">{t.nav.branches}</button></li>
                                <li><button onClick={() => scrollTo('instructors')} className="hover:text-white hover:translate-x-1 transition block">{t.nav.instructors}</button></li>
                                <li><button onClick={() => scrollTo('gallery')} className="hover:text-white hover:translate-x-1 transition block">{t.nav.gallery}</button></li>
                            </ul>
                        </div>

                        {/* Column 3 */}
                        <div>
                            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">{t.footer.packages}</h4>
                            <ul className="space-y-4 text-sm font-medium opacity-80">
                                <li><span className="hover:text-white transition cursor-pointer">Basic Package</span></li>
                                <li><span className="hover:text-white transition cursor-pointer">Standard Package</span></li>
                                <li><span className="hover:text-white transition cursor-pointer">Premium Package</span></li>
                            </ul>
                        </div>

                        {/* Column 4 */}
                        <div>
                            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">{t.footer.contact}</h4>
                            <ul className="space-y-4 text-sm font-medium opacity-80">
                                <li className="flex items-start gap-3"><Phone className="w-5 h-5 flex-shrink-0 mt-0.5" /> {settings?.phone || '+94 77 123 4567'}</li>
                                <li className="flex items-start gap-3"><Mail className="w-5 h-5 flex-shrink-0 mt-0.5" /> {settings?.email || 'info@sisira.lk'}</li>
                                <li className="flex items-start gap-3"><MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" /> {settings?.address || 'No. 25, Wellawaya Road, Moneragala.'}</li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-xs font-medium opacity-60">
                            &copy; {new Date().getFullYear()} SISIRA Driving Training School. {t.footer.rights}
                        </p>
                        <div className="flex gap-4 text-xs font-medium opacity-60">
                            <a href="#" className="hover:text-white transition">Privacy Policy</a>
                            <a href="#" className="hover:text-white transition">Terms & Conditions</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Fixed WhatsApp Button */}
            {settings?.whatsapp && (
                <a
                    href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-3 md:p-4 rounded-full shadow-[0_4px_15px_rgba(37,211,102,0.4)] hover:scale-110 hover:shadow-[0_6px_20px_rgba(37,211,102,0.6)] transition-all duration-300 flex items-center justify-center group"
                >
                    <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 md:w-8 md:h-8">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                    </svg>
                </a>
            )}
        </div>
        </>
    );
}
