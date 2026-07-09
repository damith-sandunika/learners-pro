import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
    LayoutDashboard, Building2, Users, GraduationCap, DollarSign, Car, BarChart3, Calendar,
    Search, Menu, X, LogOut, Settings, User as UserIcon, FileText, BookOpen, Award,
    ClipboardList, Bell, Trash2, Plus
} from 'lucide-react';
import ViewNotificationModal from '@/Components/ViewNotificationModal';
import CreateNotificationModal from '@/Components/CreateNotificationModal';
import MaintenancePopup from '@/Components/MaintenancePopup';
import InstallPrompt from '@/Components/InstallPrompt';
import NotificationPermissionPrompt from '@/Components/NotificationPermissionPrompt';

const BG_STYLE = `
@keyframes blob1 {
  0%, 100% { transform: translate(0px, 0px) scale(1); }
  33%       { transform: translate(60px, -40px) scale(1.1); }
  66%       { transform: translate(-30px, 50px) scale(0.95); }
}
@keyframes blob2 {
  0%, 100% { transform: translate(0px, 0px) scale(1); }
  33%       { transform: translate(-70px, 40px) scale(1.08); }
  66%       { transform: translate(50px, -60px) scale(0.92); }
}
@keyframes blob3 {
  0%, 100% { transform: translate(0px, 0px) scale(1); }
  33%       { transform: translate(40px, 70px) scale(1.05); }
  66%       { transform: translate(-60px, -30px) scale(1.1); }
}
.blob { animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
.blob1 { animation: blob1 14s infinite; }
.blob2 { animation: blob2 18s infinite; }
.blob3 { animation: blob3 12s infinite; }
`;

function NotificationDropdown({ notifications = [], user, onReload }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setDropdownOpen(false);
        };
        if (dropdownOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [dropdownOpen]);

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const handleViewNotification = (notification) => {
        setSelectedNotification(notification);
        setShowNotificationModal(true);
        setDropdownOpen(false);
    };

    const handleDeleteNotification = (e, notificationId) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this notification?')) {
            router.delete(route('notifications.destroy', notificationId), {
                preserveScroll: true,
                onSuccess: () => onReload && router.reload({ only: ['latestNotifications'] }),
            });
        }
    };

    return (
        <>
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="relative p-2.5 rounded-xl text-blue-200 hover:bg-blue-700 hover:text-white transition-all group"
                    title="Notifications"
                >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>
                    )}
                </button>

                {dropdownOpen && (
                    <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl shadow-xl border border-blue-100 z-50 overflow-hidden"
                        style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)' }}>
                        <div className="flex items-center justify-between px-4 py-3 border-b border-blue-50">
                            <div className="flex items-center space-x-2">
                                <Bell className="w-5 h-5 text-indigo-600" />
                                <h3 className="text-sm font-black text-slate-800">Notifications</h3>
                                {unreadCount > 0 && <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-xs font-bold">{unreadCount} new</span>}
                            </div>
                            {user?.is_super_admin && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowCreateModal(true); setDropdownOpen(false); }}
                                    className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        <div className="overflow-y-auto custom-scrollbar flex-1 min-h-0 max-h-[320px]">
                            {notifications && notifications.length > 0 ? (
                                <div className="divide-y divide-blue-50">
                                    {notifications.map((notification) => (
                                        <div key={notification.id} className={`p-4 transition-colors hover:bg-slate-50 ${!notification.is_read ? 'bg-indigo-50/50' : 'bg-transparent'}`}>
                                            <div className="flex items-start space-x-3">
                                                {!notification.is_read && <div className="w-2 h-2 rounded-full bg-indigo-600 mt-2 flex-shrink-0" />}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between mb-1">
                                                        <p className={`text-sm ${!notification.is_read ? 'font-black text-slate-900' : 'font-bold text-slate-700'} truncate`}>{notification.title}</p>
                                                        {user?.is_super_admin && (
                                                            <button onClick={(e) => handleDeleteNotification(e, notification.id)} className="p-1 rounded hover:bg-rose-100 transition-colors flex-shrink-0 ml-2">
                                                                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-600 font-medium line-clamp-2 mb-2">{notification.message}</p>
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-[10px] font-bold text-slate-400">
                                                            {notification.creator?.name || 'System'} • {new Date(notification.created_at).toLocaleDateString()}
                                                        </p>
                                                        <button onClick={() => handleViewNotification(notification)} className="text-xs font-bold text-indigo-600 hover:text-indigo-700">View</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-8 text-center">
                                    <Bell className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                                    <p className="text-sm font-bold text-slate-500">No notifications</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <ViewNotificationModal isOpen={showNotificationModal} onClose={() => { setShowNotificationModal(false); setSelectedNotification(null); router.reload({ only: ['latestNotifications'] }); }} notification={selectedNotification} />
            {user?.is_super_admin && <CreateNotificationModal isOpen={showCreateModal} onClose={() => { setShowCreateModal(false); router.reload({ only: ['latestNotifications'] }); }} />}
        </>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    const page = usePage();
    const { url } = usePage();
    const user = page?.props?.auth?.user || null;
    const flash = page?.props?.flash || null;
    const latestNotifications = page?.props?.latestNotifications || [];
    const settings = page?.props?.settings || {};

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const centerName = 'Sisila Driving School';
    const defaultLogo = '/images/dashboardlogo.png';
    const logoPath = settings?.logo_path ? `/storage/${settings.logo_path}` : defaultLogo;

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        if (flash?.message) toast.info(flash.message);
    }, [flash]);

    const getNavigationItems = () => {
        const userRole = user?.role;
        const getRoute = (routeName) => {
            try {
                if (typeof window !== 'undefined' && typeof window.route === 'function') return window.route(routeName);
                if (typeof route === 'function') return route(routeName);
            } catch (e) { }
            const parts = routeName.split('.');
            if (parts.length > 1 && parts[1] === 'index') return `/${parts[0]}`;
            return `/${parts.join('/')}`;
        };

        if (user?.is_super_admin) {
            return [
                { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
                { name: 'Branches', route: 'branches.index', icon: <Building2 /> },
                { name: 'Staff Management', route: 'users.index', icon: <Users /> },
                { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
                { name: 'License Categories', route: 'license-categories.index', icon: <Award /> },
                { name: 'Financials', route: 'payments.index', icon: <DollarSign /> },
                { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
                { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
                { name: 'Sessions', route: 'sessions.index', icon: <Calendar /> },
                { name: 'Examination', route: 'examination.index', icon: <BookOpen /> },
                { name: 'Reports & Analytics', route: 'reports.index', icon: <BarChart3 /> },
                { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText /> },
            ];
        }

        if (user?.is_branch_manager || userRole === 'branch_manager') {
            return [
                { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
                { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
                { name: 'Staff Management', route: 'users.index', icon: <Users /> },
                { name: 'Financials', route: 'payments.index', icon: <DollarSign /> },
                { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
                { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
                { name: 'Sessions', route: 'sessions.index', icon: <Calendar /> },
                { name: 'Quiz Results', route: 'quiz-results.index', icon: <BookOpen /> },
                { name: 'Reports & Analytics', route: 'reports.index', icon: <BarChart3 /> },
                { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText /> },
            ];
        }

        if (user?.is_instructor || userRole === 'instructor') {
            return [
                { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
                { name: 'My Students', route: 'students.index', icon: <GraduationCap /> },
                { name: 'My Salaries', route: 'instructor.salaries', icon: <DollarSign /> },
            ];
        }

        if (user?.is_student || userRole === 'student') {
            return [
                { name: 'Dashboard', route: 'student.dashboard', icon: <LayoutDashboard /> },
                { name: 'My Progress', route: 'student.progress', icon: <Calendar /> },
                { name: 'Payments', route: 'student.payments', icon: <DollarSign /> },
                { name: 'Theory Quizzes', route: 'student.quizzes', icon: <BookOpen /> },
            ];
        }

        return [{ name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> }];
    };

    const menuItems = getNavigationItems();

    const isActive = (r) => {
        try {
            if (typeof window !== 'undefined' && typeof window.route === 'function' && typeof window.route().current === 'function') return window.route().current(r.replace('.index', '.*') || r);
            if (typeof route === 'function' && typeof route().current === 'function') return route().current(r.replace('.index', '.*') || r);
        } catch (e) { }
        const segment = '/' + r.split('.')[0];
        return url === segment || url.startsWith(segment + '/');
    };

    const getRoute = (routeName) => {
        try {
            if (typeof window !== 'undefined' && typeof window.route === 'function') return window.route(routeName);
            if (typeof route === 'function') return route(routeName);
        } catch (e) { }
        const parts = routeName.split('.');
        if (parts.length > 1 && parts[1] === 'index') return `/${parts[0]}`;
        return `/${parts.join('/')}`;
    };

    const SidebarContent = () => (
        <div className="flex flex-col h-full text-blue-50 relative overflow-hidden shadow-[4px_0_24px_rgba(255,255,255,0.1)] border-r border-white/5" style={{ backgroundColor: '#1933C6' }}>
            {/* Low-Poly Geometric Background Pattern */}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{ mixBlendMode: 'overlay' }}>
                <div className="absolute -top-10 -left-10 w-64 h-64 bg-white" style={{ clipPath: 'polygon(0 0, 100% 0, 60% 100%, 0 60%)' }}></div>
                <div className="absolute top-20 right-0 w-48 h-48 bg-white" style={{ clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }}></div>
                <div className="absolute top-64 -left-10 w-72 h-72 bg-blue-300" style={{ clipPath: 'polygon(20% 0%, 100% 20%, 80% 100%, 0% 80%)' }}></div>
                <div className="absolute bottom-10 right-0 w-56 h-56 bg-cyan-200" style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}></div>
                <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-white" style={{ clipPath: 'polygon(0 40%, 60% 0, 100% 60%, 40% 100%)' }}></div>
            </div>

            {/* Logo */}
            <div className="relative flex flex-col items-center py-7 px-4 border-b border-white/10 z-10">
                <img
                    src={logoPath}
                    alt="Logo"
                    className="h-16 w-auto max-w-[140px] object-contain mb-4 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                    onError={(e) => {
                        if (e.target.src !== defaultLogo) {
                            e.target.src = defaultLogo;
                        } else {
                            e.target.style.display = 'none';
                        }
                    }}
                />
                <h1 className="text-sm font-black text-white text-center leading-tight drop-shadow-sm">{centerName}</h1>
                <span className="mt-1 text-[10px] font-bold text-blue-200 uppercase tracking-widest bg-black/20 px-2 py-0.5 rounded-full">
                    {user?.is_super_admin ? 'Super Admin' : user?.is_branch_manager ? 'Branch Manager' : user?.is_instructor ? 'Instructor' : user?.is_student ? 'Student Portal' : 'Management System'}
                </span>
            </div>

            {/* Navigation */}
            <nav className="relative flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar z-10">
                {menuItems.map((item) => (
                    <Link
                        key={item.name}
                        href={getRoute(item.route)}
                        onClick={() => setSidebarOpen(false)}
                        className={`group relative flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-all duration-200 font-semibold overflow-hidden ${isActive(item.route)
                                ? 'bg-white text-[#1933C6] shadow-[0_4px_20px_rgba(0,0,0,0.15)] ring-1 ring-black/5'
                                : 'text-blue-100/80 hover:bg-white/10 hover:text-white hover:translate-x-1'
                            }`}
                    >
                        {isActive(item.route) && (
                            <div className="absolute right-0 top-0 bottom-0 w-24 pointer-events-none" style={{ background: 'linear-gradient(to left, rgba(25,51,198,0.35), transparent)' }}></div>
                        )}
                        {!isActive(item.route) && (
                            <div className="absolute bottom-0 left-2 right-2 h-px rounded-full pointer-events-none" style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.35), transparent)' }}></div>
                        )}
                        
                        <div className={`relative z-10 flex-shrink-0 [&>svg]:w-5 [&>svg]:h-5 transition-transform duration-200 ${isActive(item.route) ? 'text-[#1933C6]' : 'group-hover:scale-110'}`}>
                            {item.icon}
                        </div>

                        <span className="relative z-10 flex-1">{item.name}</span>
                        {isActive(item.route) && <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-[#1933C6] animate-pulse" />}
                        {!isActive(item.route) && (
                            <svg className="relative z-10 w-3.5 h-3.5 opacity-30 group-hover:opacity-70 transition-opacity duration-200 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                            </svg>
                        )}
                    </Link>
                ))}
            </nav>

            {/* Footer */}
            <div className="relative px-4 py-2 mt-auto border-t border-white/10 text-center z-10 bg-white/5 backdrop-blur-md overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-50 bg-gradient-to-t from-white/10 to-transparent"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-16 bg-white/20 rounded-full blur-2xl"></div>

                <div className="absolute inset-0 pointer-events-none opacity-30 overflow-hidden">
                    <div className="absolute top-1 left-2 w-6 h-6 rounded-full border border-white/40"></div>
                    <div className="absolute -bottom-2 right-4 w-10 h-10 rounded-full border-2 border-white/20"></div>
                    <div className="absolute top-2 right-1 w-2 h-2 rounded-full bg-white/50"></div>
                    <div className="absolute bottom-1 left-6 w-3 h-3 rounded-full border border-white/60"></div>
                </div>

                <p className="relative z-10 text-[8px] text-blue-100 uppercase tracking-widest font-bold mb-0.5">Powered by</p>
                <p className="relative z-10 text-xs font-black text-white tracking-widest uppercase drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]">DSRZone</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex overflow-x-hidden max-w-[100vw] relative bg-blue-50">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-20 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar - Desktop */}
            <aside className="hidden md:flex w-64 flex-col fixed h-full z-10 shadow-2xl shadow-slate-900/10">
                <SidebarContent />
            </aside>

            {/* Sidebar - Mobile */}
            <aside className={`md:hidden fixed top-0 left-0 h-full w-64 flex flex-col z-30 transform transition-transform duration-300 shadow-2xl ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <SidebarContent />
            </aside>

            {/* Main */}
            <div className="flex-1 md:ml-64 flex flex-col min-h-screen min-w-0 relative z-10">
                {/* Top Header */}
                <header className="h-16 sticky top-0 z-20 flex items-center justify-between px-4 md:px-6 relative shadow-md" style={{ backgroundColor: '#090087' }}>
                    {/* White Circles Pattern */}
                    <div className="absolute inset-0 pointer-events-none opacity-30 flex items-center justify-around overflow-hidden">
                        <div className="w-48 h-48 rounded-full border-[16px] border-white/10 -translate-y-12"></div>
                        <div className="w-24 h-24 rounded-full border-8 border-white/20 translate-y-8"></div>
                        <div className="w-64 h-64 rounded-full border-[24px] border-white/5 -translate-y-16"></div>
                        <div className="w-16 h-16 rounded-full border-4 border-white/30 translate-y-6"></div>
                    </div>

                    {/* Left: Hamburger (mobile) + Center name */}
                    <div className="flex items-center gap-3 z-10">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="md:hidden p-2 -ml-1 rounded-xl text-blue-100 hover:bg-white/10 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <div className="hidden md:block">
                            <p className="text-base font-black text-white leading-none tracking-tight">{centerName}</p>
                            <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mt-0.5">Learners Management System</p>
                        </div>
                    </div>

                    {/* Center: Mobile Name */}
                    <div className="md:hidden absolute inset-0 flex items-center justify-center pointer-events-none px-12 z-10">
                        <p className="text-sm font-black text-white truncate">{centerName}</p>
                    </div>

                    <div className="flex items-center justify-end gap-2 sm:gap-3 z-10 flex-shrink-0">
                        {flash?.success && (
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl hidden md:flex items-center gap-1.5 shadow-sm">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                                {flash.success}
                            </span>
                        )}

                        <NotificationDropdown notifications={latestNotifications} user={user} onReload={() => router.reload({ only: ['latestNotifications'] })} />

                        <div className="h-6 w-px bg-blue-400 hidden sm:block" />

                        <div className="relative">
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center gap-2 focus:outline-none group"
                            >
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold text-white leading-none">{user?.name}</p>
                                    <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mt-0.5">{user?.role?.replace('_', ' ') || 'Admin'}</p>
                                </div>
                                <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-white text-[#1933C6] flex items-center justify-center font-black text-sm flex-shrink-0 shadow-sm transition-transform group-hover:scale-105">
                                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            </button>

                            {dropdownOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)}></div>
                                    <div className="absolute right-0 mt-3 w-52 rounded-2xl shadow-xl border border-blue-100 z-50 overflow-hidden"
                                        style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)' }}>
                                        <div className="px-4 py-3 border-b border-blue-50">
                                            <p className="text-sm font-black text-slate-800">{user?.name}</p>
                                            <p className="text-xs text-slate-400 font-medium mt-0.5">{user?.email}</p>
                                        </div>
                                        <div className="py-1">
                                            <Link
                                                href={getRoute('profile.edit')}
                                                className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                                            >
                                                <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                                Profile
                                            </Link>
                                            <button
                                                onClick={(e) => { e.preventDefault(); router.post(route('logout')); }}
                                                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors text-left"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                                Sign Out
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-6 overflow-x-hidden max-w-full">
                    {children}
                </main>
            </div>

            <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
            {user && (user.is_super_admin || user.is_branch_manager) && <MaintenancePopup alerts={page?.props?.maintenanceAlerts || []} />}
            <InstallPrompt />
            {user && <NotificationPermissionPrompt userId={user.id} />}
        </div>
    );
}
