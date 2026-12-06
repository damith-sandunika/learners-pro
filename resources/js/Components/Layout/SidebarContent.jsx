import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { resolveRoute, isRouteActive } from '@/Components/Layout/navigation';

export default function SidebarContent({
    logoPath,
    defaultLogo,
    centerName,
    user,
    menuItems,
    url,
    collapsed = false,
    onToggleCollapse,
    onNavigate,
    onCloseMobile,
}) {
    const layoutConfig = usePage()?.props?.layoutConfig || {};
    const shiftStatus = usePage()?.props?.shiftStatus || {};
    const sidebarStyle = layoutConfig.sidebar_style || 'light';
    const isDarkSidebar = sidebarStyle === 'dark' || sidebarStyle === 'indigo';
    const containerCls = sidebarStyle === 'dark'
        ? 'bg-slate-900 text-slate-100 border-r border-slate-800'
        : sidebarStyle === 'indigo'
            ? 'bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-950 text-slate-100 border-r border-indigo-900/60'
            : 'bg-white/85 backdrop-blur-xl border-r border-slate-200/70';

    const [openMenus, setOpenMenus] = useState(() => ({
        'DSR Reports': typeof url === 'string' && url.startsWith('/reports/dsr'),
        'Reports & Analytics': typeof url === 'string' && (url === '/reports' || (url.startsWith('/reports/') && !url.startsWith('/reports/dsr'))),
        'Account Section': typeof url === 'string' && (url.startsWith('/cash-books') || url.startsWith('/bank-accounts')),
        'Branch Logs': typeof url === 'string' && url.startsWith('/branch-logs'),
        'Notifications': typeof url === 'string' && (url.startsWith('/notifications') || url.startsWith('/notification-templates')),
        'Settings': typeof url === 'string' && (url.startsWith('/layout-settings') || url.startsWith('/settings') || url.startsWith('/license-categories')),
    }));

    const toggleSubMenu = (name) => {
        setOpenMenus((prev) => ({ ...prev, [name]: !prev[name] }));
    };

    const roleLabel = user?.is_saas_admin
        ? 'Super Admin'
        : user?.is_owner
            ? 'Branch Owner'
            : user?.is_manager
                ? 'Branch Manager'
                : 'Management System';

    return (
        <div className={`flex flex-col h-full relative ${containerCls}`}>
            <div
                onClick={onToggleCollapse}
                className={`relative flex flex-col items-center text-center border-b cursor-pointer transition-colors ${
                    isDarkSidebar ? 'border-slate-800/80 bg-white/5 hover:bg-white/10' : 'border-slate-100/80 bg-slate-50/60 hover:bg-slate-100/60'
                } ${collapsed ? 'py-4 px-2' : 'py-5 px-4'}`}
            >
                <div className={`rounded-xl bg-white flex items-center justify-center shadow-lg shadow-blue-500/15 ring-2 ring-white transition-all duration-300 overflow-hidden ${
                    collapsed ? 'w-11 h-11' : 'w-14 h-14 mb-2.5'
                }`}>
                    <img
                        src={logoPath}
                        alt="Logo"
                        className={`${collapsed ? 'w-8 h-8' : 'w-11 h-11'} object-contain`}
                        onError={(e) => {
                            if (e.target.src !== defaultLogo) e.target.src = defaultLogo;
                            else e.target.style.display = 'none';
                        }}
                    />
                </div>
                {!collapsed && (
                    <>
                        <h1 className="text-sm font-black text-slate-900 tracking-tight leading-tight">{centerName}</h1>
                        <span className="mt-1 text-[9px] font-extrabold text-blue-600 uppercase tracking-widest bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                            {roleLabel}
                        </span>
                    </>
                )}
                {onCloseMobile && (
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onCloseMobile(); }}
                        className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-slate-700 lg:hidden"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            <nav className={`flex-1 py-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${collapsed ? 'px-2 space-y-1.5' : 'px-3 space-y-1'}`}>
                {(shiftStatus?.is_branch_gated && !shiftStatus?.branch_shift_open
                    ? menuItems.filter((item) => item.route === 'dashboard')
                    : shiftStatus?.is_branch_gated && shiftStatus?.branch_shift_open && !shiftStatus?.cash_book_open
                        ? menuItems.filter((item) => item.route === 'dashboard' || item.route === 'cash-books.index').map((item) => (
                            item.route === 'cash-books.index'
                                ? { ...item, children: (item.children || []).filter((c) => c.href === '/cash-books') }
                                : item
                        ))
                        : menuItems
                ).map((item) => {
                    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                    const active = hasChildren
                        ? item.route === 'dsr-reports.index'
                            ? url?.startsWith('/reports/dsr')
                            : item.route === 'reports.index'
                                ? (url === '/reports' || (url?.startsWith('/reports/') && !url?.startsWith('/reports/dsr')))
                                : item.children.some((c) => url === c.href || url?.startsWith(c.href + '/') || url?.startsWith(c.href + '?'))
                        : isRouteActive(item.route, url);

                    if (hasChildren && !collapsed) {
                        const isOpen = openMenus[item.name] || active;
                        return (
                            <div key={item.name} className="space-y-1">
                                <button
                                    type="button"
                                    onClick={() => toggleSubMenu(item.name)}
                                    className={`w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                                        active ? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100/80' : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900'
                                    }`}
                                >
                                    <div className={`flex-shrink-0 [&>svg]:w-[18px] [&>svg]:h-[18px] ${active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700'}`}>
                                        {item.icon}
                                    </div>
                                    <span className="flex-1 text-left truncate">{item.name}</span>
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isOpen && (
                                    <div className="pl-7 space-y-0.5">
                                        {item.children.map((sub) => {
                                            const subActive = url === sub.href
                                                || url?.startsWith(sub.href + '?')
                                                || (url === '/reports/dsr' && sub.href.endsWith('dsr-01'))
                                                || (url === '/reports' && sub.href.endsWith('/payments'));
                                            return (
                                                <Link
                                                    key={sub.href}
                                                    href={sub.href}
                                                    onClick={onNavigate}
                                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                                        subActive ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                                    }`}
                                                >
                                                    <span className={`w-1.5 h-1.5 rounded-full ${subActive ? 'bg-white' : 'bg-slate-300'}`} />
                                                    <span className="truncate">{sub.name}</span>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={item.name}
                            href={hasChildren ? item.children[0].href : resolveRoute(item.route)}
                            onClick={onNavigate}
                            title={collapsed ? item.name : undefined}
                            className={`group relative flex items-center rounded-xl transition-all duration-200 font-semibold ${
                                collapsed ? 'w-11 h-11 mx-auto justify-center' : 'gap-3 px-3 py-2.5 text-[13px]'
                            } ${
                                active
                                    ? 'bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-100/80'
                                    : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900'
                            }`}
                        >
                            <div className={`flex-shrink-0 [&>svg]:w-[18px] [&>svg]:h-[18px] transition-transform duration-200 ${
                                active ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-700 group-hover:scale-105'
                            }`}>
                                {item.icon}
                            </div>
                            {!collapsed && <span className="flex-1 truncate">{item.name}</span>}
                            {!collapsed && active && <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />}
                        </Link>
                    );
                })}
            </nav>

            <div className="px-4 py-3 mt-auto border-t border-slate-100/80 text-center bg-white/50">
                {!collapsed ? (
                    <div>
                        <p className="text-[10px] font-extrabold text-blue-600 tracking-widest uppercase">Powered by DSRZone</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                            Learners Pro
                        </p>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="p-2 w-10 h-10 bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-lg flex items-center justify-center transition-all mx-auto"
                        title="Expand Sidebar"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
