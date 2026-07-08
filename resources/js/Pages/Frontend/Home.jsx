import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    Phone, Mail, Clock, Facebook, Twitter, Instagram, MapPin, 
    CheckCircle2, ArrowRight, ChevronRight, ChevronDown, Menu, X, 
    Star, Users, Building, Calendar, ShieldCheck, Map, Image as ImageIcon, BookOpen, Car, Award
} from 'lucide-react';

export default function Home({ categories, branches, teamInstructors, stats }) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeFaq, setActiveFaq] = useState(null);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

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

    return (
        <div className="font-sans text-slate-800 antialiased overflow-x-hidden">
            <Head title="Sisira Driving Training School" />

            {/* Top Bar */}
            <div className="bg-[#0b1f5c] text-white text-xs py-2 hidden md:block">
                <div className="container mx-auto px-4 max-w-7xl flex justify-between items-center">
                    <div className="flex items-center space-x-6">
                        <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-2" /> +94 77 123 4567</span>
                        <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-2" /> info@sisira.lk</span>
                    </div>
                    <div className="flex items-center space-x-6">
                        <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-2" /> Mon - Sat: 8:00 AM - 6:00 PM</span>
                        <div className="flex space-x-3">
                            <a href="#" className="hover:text-blue-300 transition"><Facebook className="w-4 h-4" /></a>
                            <a href="#" className="hover:text-blue-300 transition"><Instagram className="w-4 h-4" /></a>
                            <a href="#" className="hover:text-blue-300 transition"><Twitter className="w-4 h-4" /></a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navbar */}
            <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md py-3' : 'bg-white py-4 md:py-5 top-0 md:top-[34px]'}`}>
                <div className="container mx-auto px-4 max-w-7xl flex justify-between items-center">
                    <div className="flex items-center">
                        <img src="/images/dashboardlogo.png" alt="Sisira Logo" className="h-10 md:h-12 object-contain" />
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-8 text-sm font-bold text-slate-700">
                        <button onClick={() => scrollTo('home')} className="text-[#be1212] hover:text-[#be1212] transition">Home</button>
                        <button onClick={() => scrollTo('about')} className="hover:text-[#be1212] transition">About Us</button>
                        <button onClick={() => scrollTo('packages')} className="hover:text-[#be1212] transition">Packages</button>
                        <button onClick={() => scrollTo('branches')} className="hover:text-[#be1212] transition">Branches</button>
                        <button onClick={() => scrollTo('instructors')} className="hover:text-[#be1212] transition">Instructors</button>
                        <button onClick={() => scrollTo('gallery')} className="hover:text-[#be1212] transition">Gallery</button>
                        <button onClick={() => scrollTo('contact')} className="hover:text-[#be1212] transition">Contact</button>
                        <Link href="/login" className="bg-[#be1212] text-white px-6 py-2.5 rounded-md font-bold hover:bg-red-800 transition shadow-sm">
                            Enroll Now
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden text-slate-800" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Dropdown */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-40 bg-white pt-20 px-6 flex flex-col space-y-4 text-lg font-bold text-slate-800">
                    <button onClick={() => scrollTo('home')} className="text-left border-b pb-2">Home</button>
                    <button onClick={() => scrollTo('about')} className="text-left border-b pb-2">About Us</button>
                    <button onClick={() => scrollTo('packages')} className="text-left border-b pb-2">Packages</button>
                    <button onClick={() => scrollTo('branches')} className="text-left border-b pb-2">Branches</button>
                    <button onClick={() => scrollTo('instructors')} className="text-left border-b pb-2">Instructors</button>
                    <button onClick={() => scrollTo('contact')} className="text-left border-b pb-2">Contact</button>
                    <Link href="/login" className="bg-[#be1212] text-white text-center py-3 rounded-md mt-4">Enroll Now</Link>
                </div>
            )}

            {/* Hero Section */}
            <section id="home" className="pt-32 pb-16 md:pt-48 md:pb-24 px-4 bg-slate-50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-[#0b1f5c] rounded-bl-[100px] hidden lg:block" style={{ transform: 'skewX(-10deg) translateX(10%)' }}></div>
                <div className="container mx-auto max-w-7xl relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-3">SAFE DRIVING FOR A BETTER TOMORROW</p>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-[#0b1f5c] leading-tight mb-6 tracking-tight">
                            Your Journey to a Driving License <span className="text-[#be1212]">Starts Here.</span>
                        </h1>
                        <p className="text-slate-600 mb-8 max-w-lg leading-relaxed font-medium">
                            Professional driving lessons with experienced instructors. Join SISIRA Driving Training School and become a safe and confident driver.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/login" className="bg-[#be1212] text-white px-8 py-3.5 rounded-md font-bold hover:bg-red-800 transition shadow-md">
                                Start Today
                            </Link>
                            <button onClick={() => scrollTo('packages')} className="bg-white text-slate-800 border border-slate-300 px-8 py-3.5 rounded-md font-bold hover:bg-slate-50 transition shadow-sm">
                                View Packages
                            </button>
                        </div>
                    </div>
                    <div className="relative">
                        {/* Placeholder for Hero Image */}
                        <div className="aspect-[4/3] bg-slate-200 rounded-2xl shadow-2xl flex items-center justify-center overflow-hidden relative">
                             <img src="https://via.placeholder.com/800x600?text=Hero+Image+(Car+&+Instructors)" alt="Hero" className="w-full h-full object-cover" />
                             {/* Decorative curved shape at bottom right as per design */}
                             <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#be1212] rounded-full opacity-80"></div>
                             <div className="absolute -top-10 -left-10 w-24 h-24 bg-[#0b1f5c] rounded-full opacity-20"></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Bar */}
            <div className="bg-[#0b1f5c] relative z-20 mx-4 md:mx-auto md:max-w-6xl -mt-10 rounded-2xl shadow-xl overflow-hidden">
                <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/20 text-white">
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center">
                        <Car className="w-8 h-8 mb-2 opacity-80" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">15+</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">Years Experience</p>
                    </div>
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center">
                        <Users className="w-8 h-8 mb-2 opacity-80" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">{stats?.students > 10000 ? stats.students + '+' : '10,000+'}</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">Students Passed</p>
                    </div>
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center">
                        <MapPin className="w-8 h-8 mb-2 opacity-80" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">{stats?.branches || 5}+</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">Branches</p>
                    </div>
                    <div className="p-6 md:p-8 text-center flex flex-col items-center justify-center">
                        <Star className="w-8 h-8 mb-2 opacity-80" />
                        <h3 className="text-2xl md:text-4xl font-black mb-1">4.9</h3>
                        <p className="text-xs font-semibold text-blue-200 uppercase tracking-wide">Average Rating</p>
                    </div>
                </div>
                {/* Red swoosh at bottom right */}
                <div className="absolute -bottom-16 -right-16 w-32 h-32 bg-[#be1212] rounded-full blur-xl opacity-50 pointer-events-none"></div>
            </div>

            {/* About / Why Choose Us */}
            <section id="about" className="py-20 md:py-28 px-4">
                <div className="container mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
                    <div className="relative">
                        <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-lg border-8 border-white">
                            <img src="https://via.placeholder.com/600x450?text=Training+Car+Image" alt="Training Car" className="w-full h-full object-cover" />
                        </div>
                        <div className="absolute -bottom-6 -right-6 bg-white p-4 rounded-xl shadow-xl flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-[#0b1f5c]">
                                <CheckCircle2 className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase">Success Rate</p>
                                <p className="text-xl font-black text-[#0b1f5c]">98%</p>
                            </div>
                        </div>
                    </div>
                    <div>
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">WHY CHOOSE SISIRA?</p>
                        <h2 className="text-3xl md:text-4xl font-black text-[#0b1f5c] mb-6 tracking-tight">We Make You a<br/>Safe Driver for Life</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 mt-8 font-semibold text-sm text-slate-700">
                            <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#0b1f5c]" /> Government Approved</div>
                            <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#0b1f5c]" /> Flexible Lesson Schedules</div>
                            <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#0b1f5c]" /> Professional Instructors</div>
                            <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#0b1f5c]" /> High Pass Rate</div>
                            <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#0b1f5c]" /> Modern Training Vehicles</div>
                            <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#0b1f5c]" /> Support Until You Get License</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Packages */}
            <section id="packages" className="py-20 bg-slate-50 px-4 border-t border-slate-200/60">
                <div className="container mx-auto max-w-7xl">
                    <div className="text-center mb-16">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">OUR PACKAGES</p>
                        <h2 className="text-3xl md:text-4xl font-black text-[#0b1f5c] tracking-tight">Choose the Best Package for You</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {/* Basic Package */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 flex flex-col hover:shadow-lg transition-shadow">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="p-3 bg-slate-100 rounded-lg"><Car className="w-6 h-6 text-[#0b1f5c]" /></div>
                                <h3 className="text-xl font-bold text-slate-800">Basic Package</h3>
                            </div>
                            <ul className="space-y-3 mb-8 flex-1 text-sm font-semibold text-slate-600">
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Bike Training</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Practical Lessons</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Trial Test</li>
                            </ul>
                            <div className="flex items-center justify-between mt-auto">
                                <span className="text-2xl font-black text-slate-900">LKR 25,000</span>
                                <Link href="/login" className="px-5 py-2 border-2 border-slate-200 text-slate-700 font-bold rounded-lg hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition">Enroll Now</Link>
                            </div>
                        </div>

                        {/* Standard Package */}
                        <div className="bg-white rounded-2xl p-8 shadow-xl border-2 border-[#0b1f5c] flex flex-col relative transform md:-translate-y-4">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#be1212] text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full">POPULAR</div>
                            <div className="flex items-center gap-4 mb-6 mt-2">
                                <div className="p-3 bg-blue-50 rounded-lg"><Car className="w-6 h-6 text-[#0b1f5c]" /></div>
                                <h3 className="text-xl font-bold text-[#0b1f5c]">Standard Package</h3>
                            </div>
                            <ul className="space-y-3 mb-8 flex-1 text-sm font-semibold text-slate-600">
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Bike</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Three Wheeler</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Car</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Practical Lessons</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Trial Test</li>
                            </ul>
                            <div className="flex items-center justify-between mt-auto">
                                <span className="text-2xl font-black text-[#0b1f5c]">LKR 45,000</span>
                                <Link href="/login" className="px-5 py-2 bg-[#0b1f5c] text-white font-bold rounded-lg hover:bg-blue-900 transition">Enroll Now</Link>
                            </div>
                        </div>

                        {/* Premium Package */}
                        <div className="bg-gradient-to-br from-[#be1212] to-[#8a0b0b] rounded-2xl p-8 shadow-lg text-white flex flex-col relative overflow-hidden">
                            <div className="absolute -right-4 -bottom-4 opacity-10"><Award className="w-48 h-48" /></div>
                            <div className="relative z-10 flex items-center gap-4 mb-6">
                                <div className="p-3 bg-white/20 rounded-lg backdrop-blur-sm"><Award className="w-6 h-6 text-white" /></div>
                                <h3 className="text-xl font-bold text-white">Premium Package</h3>
                            </div>
                            <ul className="relative z-10 space-y-3 mb-8 flex-1 text-sm font-medium text-white/90">
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" /> All Vehicle Classes</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" /> Extra Practice</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" /> Mock Test</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" /> Priority Booking</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-white" /> Trial Test</li>
                            </ul>
                            <div className="relative z-10 flex items-center justify-between mt-auto">
                                <span className="text-2xl font-black text-white">LKR 75,000</span>
                                <Link href="/login" className="px-5 py-2 bg-white text-[#be1212] font-bold rounded-lg hover:bg-slate-100 transition shadow-sm">Enroll Now</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Vehicle Categories */}
            <section className="py-16 px-4 border-t border-slate-200/60">
                <div className="container mx-auto max-w-7xl">
                    <div className="text-center mb-12">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">VEHICLE CATEGORIES</p>
                        <h2 className="text-2xl md:text-3xl font-black text-[#0b1f5c] tracking-tight">Learn All Types of Vehicles</h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                        {categories && categories.length > 0 ? categories.map((cat, i) => (
                            <div key={i} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 text-center hover:shadow-md transition">
                                <div className="h-20 sm:h-24 mb-4 flex items-center justify-center bg-slate-50 rounded-lg">
                                    {cat.image ? (
                                        <img src={cat.image} alt={cat.name} className="max-h-full max-w-full object-contain p-2" />
                                    ) : (
                                        <Car className="w-12 h-12 text-slate-300" />
                                    )}
                                </div>
                                <h4 className="font-bold text-slate-800 text-sm md:text-base">{cat.name}</h4>
                                <a href="#" className="text-[#be1212] text-xs font-bold mt-2 inline-flex items-center">Learn More <ChevronRight className="w-3 h-3 ml-1" /></a>
                            </div>
                        )) : (
                            // Placeholders if no data
                            [1,2,3,4].map(i => (
                                <div key={i} className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 text-center">
                                    <div className="h-24 mb-4 flex items-center justify-center bg-slate-50 rounded-lg"><Car className="w-10 h-10 text-slate-300" /></div>
                                    <h4 className="font-bold text-slate-800">Vehicle Type</h4>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Branches */}
            <section id="branches" className="py-20 bg-slate-50 px-4 border-t border-slate-200/60">
                <div className="container mx-auto max-w-7xl">
                    <div className="text-center mb-12">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">OUR BRANCHES</p>
                        <h2 className="text-3xl font-black text-[#0b1f5c] tracking-tight">We are Near to You</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {branches && branches.length > 0 ? branches.map((branch, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition">
                                <div className="h-40 bg-slate-200 relative">
                                    {branch.image ? (
                                        <img src={branch.image} alt={branch.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-400"><Building className="w-10 h-10" /></div>
                                    )}
                                </div>
                                <div className="p-6">
                                    <h3 className="text-lg font-bold text-[#0b1f5c] mb-4">{branch.name}</h3>
                                    <div className="space-y-3 text-sm font-medium text-slate-600">
                                        <p className="flex items-start gap-2"><MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" /> <span className="leading-tight">{branch.address}</span></p>
                                        <p className="flex items-center gap-2"><Phone className="w-4 h-4 flex-shrink-0" /> {branch.phone}</p>
                                        <p className="flex items-center gap-2"><Clock className="w-4 h-4 flex-shrink-0" /> 8:00 AM - 6:00 PM</p>
                                    </div>
                                    <a href={branch.map_url || '#'} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center text-[#be1212] font-bold text-sm hover:underline">
                                        <Map className="w-4 h-4 mr-1.5" /> View on Map
                                    </a>
                                </div>
                            </div>
                        )) : (
                            <div className="col-span-full text-center text-slate-500 font-medium py-10">Branch details will be loaded from the system.</div>
                        )}
                    </div>
                </div>
            </section>

            {/* Instructors */}
            <section id="instructors" className="py-20 px-4">
                <div className="container mx-auto max-w-7xl">
                    <div className="text-center mb-12">
                        <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">OUR INSTRUCTORS</p>
                        <h2 className="text-3xl font-black text-[#0b1f5c] tracking-tight">Learn from the Best</h2>
                    </div>
                    
                    <div className="flex overflow-x-auto pb-8 -mx-4 px-4 sm:mx-0 sm:px-0 gap-6 hide-scrollbar snap-x">
                        {teamInstructors && teamInstructors.length > 0 ? teamInstructors.map((inst, i) => (
                            <div key={i} className="min-w-[280px] sm:min-w-[320px] bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex items-center gap-4 snap-start">
                                <img src={inst.profile_photo_url || "https://via.placeholder.com/150"} alt={inst.name} className="w-20 h-20 rounded-xl object-cover shadow-sm bg-slate-100" />
                                <div>
                                    <h4 className="font-bold text-slate-900 leading-tight">{inst.name}</h4>
                                    <p className="text-xs text-slate-500 font-medium mb-1">{inst.experience || 'Experienced'} Instructor</p>
                                    <p className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded inline-block">Sinhala / English</p>
                                    <Link href="/login" className="block mt-2 text-xs font-bold text-white bg-[#0b1f5c] text-center py-1.5 rounded-md hover:bg-blue-900">Book Now</Link>
                                </div>
                            </div>
                        )) : (
                            <div className="w-full text-center text-slate-500 font-medium py-10">Instructor details will be loaded from the system.</div>
                        )}
                    </div>
                </div>
            </section>

            {/* Learning Process */}
            <section className="py-20 bg-slate-50 px-4 border-t border-slate-200/60 text-center">
                <div className="container mx-auto max-w-7xl">
                    <p className="text-[#be1212] font-bold text-xs tracking-widest uppercase mb-2">LEARNING PROCESS</p>
                    <h2 className="text-3xl font-black text-[#0b1f5c] tracking-tight mb-16">Simple Steps to Get Your License</h2>
                    
                    <div className="flex flex-wrap justify-center gap-4 md:gap-8 items-start relative">
                        {/* Connecting line for desktop */}
                        <div className="hidden lg:block absolute top-10 left-12 right-12 h-0.5 bg-slate-200 z-0"></div>
                        
                        {learningSteps.map((step, i) => (
                            <div key={i} className="relative z-10 w-[140px] flex flex-col items-center">
                                <div className="w-20 h-20 bg-white border-2 border-slate-200 rounded-full flex flex-col items-center justify-center text-[#be1212] shadow-sm mb-4">
                                    {React.cloneElement(step.icon, { className: "w-6 h-6 mb-1" })}
                                </div>
                                <h4 className="font-black text-slate-900 text-sm uppercase tracking-wide">{step.title}</h4>
                                <p className="text-xs font-semibold text-slate-500 mt-1">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Gallery, Testimonials, News - Grid */}
            <section id="gallery" className="py-20 px-4">
                <div className="container mx-auto max-w-7xl">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                        {/* Gallery */}
                        <div>
                            <p className="text-[#be1212] font-bold text-[10px] tracking-widest uppercase mb-1">SUCCESS GALLERY</p>
                            <h3 className="text-2xl font-black text-[#0b1f5c] tracking-tight mb-6">Moments of Achievement</h3>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                <div className="bg-slate-200 aspect-[4/3] rounded-lg overflow-hidden"><img src="https://via.placeholder.com/300?text=Gallery+1" className="w-full h-full object-cover"/></div>
                                <div className="bg-slate-200 aspect-[4/3] rounded-lg overflow-hidden"><img src="https://via.placeholder.com/300?text=Gallery+2" className="w-full h-full object-cover"/></div>
                                <div className="bg-slate-200 aspect-[4/3] rounded-lg overflow-hidden"><img src="https://via.placeholder.com/300?text=Gallery+3" className="w-full h-full object-cover"/></div>
                                <div className="bg-slate-200 aspect-[4/3] rounded-lg overflow-hidden"><img src="https://via.placeholder.com/300?text=Gallery+4" className="w-full h-full object-cover"/></div>
                            </div>
                            <button className="w-full py-2.5 bg-[#0b1f5c] text-white font-bold rounded-lg text-sm hover:bg-blue-900 transition">View More Photos</button>
                        </div>

                        {/* Testimonials */}
                        <div>
                            <p className="text-[#be1212] font-bold text-[10px] tracking-widest uppercase mb-1">TESTIMONIALS</p>
                            <h3 className="text-2xl font-black text-[#0b1f5c] tracking-tight mb-6">What Our Students Say</h3>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 relative mt-8">
                                <div className="absolute -top-5 left-6 text-5xl text-[#be1212] opacity-20 font-serif">"</div>
                                <p className="text-sm font-medium text-slate-600 italic mb-6 leading-relaxed relative z-10">
                                    "Best driving school in Moneragala. Instructors are very friendly and helpful. I passed my exam on first attempt!"
                                </p>
                                <div className="flex items-center gap-3 border-t border-slate-200 pt-4">
                                    <div className="w-10 h-10 bg-slate-300 rounded-full"></div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm">Kavindu Dilshan</p>
                                        <div className="flex text-amber-400">
                                            {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 fill-current" />)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* News */}
                        <div>
                            <p className="text-[#be1212] font-bold text-[10px] tracking-widest uppercase mb-1">LATEST NEWS</p>
                            <h3 className="text-2xl font-black text-[#0b1f5c] tracking-tight mb-6">News & Updates</h3>
                            <div className="space-y-4 mb-6">
                                {[1,2,3].map(n => (
                                    <div key={n} className="flex gap-4 items-center bg-slate-50 p-3 rounded-xl border border-slate-100 hover:border-slate-300 transition">
                                        <div className="w-16 h-16 bg-slate-200 rounded-lg flex-shrink-0 overflow-hidden"><img src={`https://via.placeholder.com/100?text=News+${n}`} className="w-full h-full object-cover"/></div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 text-xs line-clamp-2">New Driving License Rules Published by the Government</h4>
                                            <p className="text-[10px] font-semibold text-slate-500 mt-1">May 15, 2024</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button className="w-full py-2.5 bg-slate-100 text-slate-800 font-bold rounded-lg text-sm border border-slate-200 hover:bg-slate-200 transition">View All News</button>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ & Contact Form */}
            <section id="contact" className="py-20 bg-slate-50 px-4 border-t border-slate-200/60">
                <div className="container mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* FAQ */}
                    <div>
                        <p className="text-[#be1212] font-bold text-[10px] tracking-widest uppercase mb-1">FREQUENTLY ASKED QUESTIONS</p>
                        <h3 className="text-3xl font-black text-[#0b1f5c] tracking-tight mb-8">Have Questions?<br/>We Have Answers.</h3>
                        <div className="space-y-3">
                            {faqs.map((faq, i) => (
                                <div key={i} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                                    <button 
                                        className="w-full px-6 py-4 flex items-center justify-between font-bold text-sm text-slate-800 text-left focus:outline-none"
                                        onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                                    >
                                        {faq.q}
                                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${activeFaq === i ? 'rotate-180' : ''}`} />
                                    </button>
                                    {activeFaq === i && (
                                        <div className="px-6 pb-4 pt-1 text-sm font-medium text-slate-600 border-t border-slate-100 mt-2">
                                            {faq.a}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Contact Form & Map */}
                    <div>
                        <p className="text-[#be1212] font-bold text-[10px] tracking-widest uppercase mb-1">GET IN TOUCH</p>
                        <h3 className="text-3xl font-black text-[#0b1f5c] tracking-tight mb-8">Contact Us Today</h3>
                        
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
                            <form className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <input type="text" placeholder="Your Name" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0b1f5c] focus:ring-1 focus:ring-[#0b1f5c]" />
                                    <input type="text" placeholder="Phone Number" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0b1f5c] focus:ring-1 focus:ring-[#0b1f5c]" />
                                </div>
                                <input type="email" placeholder="Email Address" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0b1f5c] focus:ring-1 focus:ring-[#0b1f5c]" />
                                <textarea rows="4" placeholder="Your Message" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0b1f5c] focus:ring-1 focus:ring-[#0b1f5c] resize-none"></textarea>
                                <button type="button" className="w-full py-3.5 bg-[#be1212] text-white font-bold rounded-lg hover:bg-red-800 transition shadow-sm">Send Message</button>
                            </form>
                        </div>

                        <div className="h-48 bg-slate-200 rounded-2xl overflow-hidden shadow-inner border border-slate-300 relative">
                            {/* Fake map image for presentation */}
                            <img src="https://via.placeholder.com/600x300?text=Map+Location" alt="Map" className="w-full h-full object-cover opacity-60" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#be1212] text-center">
                                <MapPin className="w-8 h-8 mx-auto fill-current" />
                                <span className="font-bold text-sm text-slate-800 bg-white px-2 py-1 rounded shadow mt-1 inline-block">Sisira Driving School</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-[#0b1f5c] text-blue-100 pt-16 pb-6 px-4">
                <div className="container mx-auto max-w-7xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                        {/* Column 1 */}
                        <div>
                            <img src="/images/dashboardlogo.png" alt="Sisira" className="h-12 bg-white p-2 rounded-xl mb-6" />
                            <p className="text-sm font-medium mb-6 leading-relaxed opacity-80">
                                We are committed to providing high quality driving education and making Sri Lankan roads safer.
                            </p>
                            <div className="flex space-x-4">
                                <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#be1212] transition"><Facebook className="w-4 h-4" /></a>
                                <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#be1212] transition"><Instagram className="w-4 h-4" /></a>
                                <a href="#" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#be1212] transition"><Twitter className="w-4 h-4" /></a>
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div>
                            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Quick Links</h4>
                            <ul className="space-y-3 text-sm font-medium opacity-80">
                                <li><button onClick={() => scrollTo('home')} className="hover:text-white hover:translate-x-1 transition block">Home</button></li>
                                <li><button onClick={() => scrollTo('about')} className="hover:text-white hover:translate-x-1 transition block">About Us</button></li>
                                <li><button onClick={() => scrollTo('packages')} className="hover:text-white hover:translate-x-1 transition block">Packages</button></li>
                                <li><button onClick={() => scrollTo('branches')} className="hover:text-white hover:translate-x-1 transition block">Branches</button></li>
                                <li><button onClick={() => scrollTo('instructors')} className="hover:text-white hover:translate-x-1 transition block">Instructors</button></li>
                                <li><button onClick={() => scrollTo('gallery')} className="hover:text-white hover:translate-x-1 transition block">Gallery</button></li>
                            </ul>
                        </div>

                        {/* Column 3 */}
                        <div>
                            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Our Packages</h4>
                            <ul className="space-y-3 text-sm font-medium opacity-80">
                                <li><span className="hover:text-white transition cursor-pointer">Basic Package</span></li>
                                <li><span className="hover:text-white transition cursor-pointer">Standard Package</span></li>
                                <li><span className="hover:text-white transition cursor-pointer">Premium Package</span></li>
                            </ul>
                        </div>

                        {/* Column 4 */}
                        <div>
                            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Contact Us</h4>
                            <ul className="space-y-4 text-sm font-medium opacity-80">
                                <li className="flex items-start gap-3"><Phone className="w-5 h-5 flex-shrink-0 mt-0.5" /> +94 77 123 4567</li>
                                <li className="flex items-start gap-3"><Mail className="w-5 h-5 flex-shrink-0 mt-0.5" /> info@sisira.lk</li>
                                <li className="flex items-start gap-3"><MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" /> No. 25, Wellawaya Road, Moneragala.</li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-xs font-medium opacity-60">
                            &copy; {new Date().getFullYear()} SISIRA Driving Training School. All Rights Reserved.
                        </p>
                        <div className="flex gap-4 text-xs font-medium opacity-60">
                            <a href="#" className="hover:text-white transition">Privacy Policy</a>
                            <a href="#" className="hover:text-white transition">Terms & Conditions</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
