import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Menu, Globe, Settings, LogOut, User as UserIcon, ChevronDown } from 'lucide-react';
import NotificationDropdown from '@/Components/Layout/NotificationDropdown';
import { resolveRoute } from '@/Components/Layout/navigation';

export default function TopHeader({
    centerName,
    user,
    latestNotifications,
    onOpenMobileMenu,
    onToggleCollapse,
}) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    const portalSubtitle = user?.is_saas_admin ? 'SaaS Admin Central Cloud Portal' : 'Learners Management System';

    return (
        <header className="h-16 sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-slate-200/70 shadow-sm px-4 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
                <button
                    type="button"
                    onClick={onOpenMobileMenu}
                    className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                    title="Open Menu"
                >
                    <Menu className="w-5 h-5" />
                </button>

                <div
                    onClick={onToggleCollapse}
                    className="hidden lg:flex flex-col cursor-pointer group"
                    title="Toggle Sidebar"
                >
                    <span className="text-[15px] font-black text-slate-900 tracking-tight leading-none group-hover:text-blue-600 transition-colors">
                        {centerName}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mt-1">
                        {portalSubtitle}
                    </span>
                </div>
            </div>

            <div className="lg:hidden text-center min-w-0 flex-1">
                <p className="text-sm font-black text-slate-900 truncate leading-tight">{centerName}</p>
                <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest truncate">
                    {user?.is_saas_admin ? 'SaaS Admin' : 'Cloud Portal'}
                </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 border border-slate-200/80 text-[11px] font-bold text-slate-600">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    <span>{hostname}</span>
                </div>

                <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-700 shadow-sm">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <span className="tracking-wide">Multi-Tenant Live</span>
                </div>

                <NotificationDropdown notifications={latestNotifications} user={user} />

                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100/80 transition-colors focus:outline-none"
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-500 flex items-center justify-center text-xs font-black text-white shadow-md">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="text-left hidden sm:block">
                            <p className="text-xs font-extrabold text-slate-800 leading-tight">{user?.name}</p>
                            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                                {user?.role?.replace('_', ' ') || 'User'}
                            </p>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-slate-400 hidden sm:block transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {dropdownOpen && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                            <div className="absolute right-0 mt-2 w-56 rounded-2xl shadow-xl border border-slate-200/80 bg-white/95 backdrop-blur-xl py-2 z-50">
                                <div className="px-4 py-2.5 border-b border-slate-100">
                                    <p className="text-xs font-extrabold text-slate-800 truncate">{user?.name}</p>
                                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{user?.email}</p>
                                </div>
                                <Link
                                    href={resolveRoute('profile.edit')}
                                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                                >
                                    <UserIcon className="w-4 h-4 text-slate-400" />
                                    <span>Profile</span>
                                </Link>
                                {(user?.is_saas_admin || user?.is_owner) && (
                                    <Link
                                        href={resolveRoute('settings.index')}
                                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                                    >
                                        <Settings className="w-4 h-4 text-slate-400" />
                                        <span>{user?.is_saas_admin ? 'Platform Settings' : 'Branch Settings'}</span>
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={(e) => { e.preventDefault(); router.post(route('logout')); }}
                                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50/70 transition border-t border-slate-100 text-left"
                                >
                                    <LogOut className="w-4 h-4 text-rose-500" />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
