import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import MaintenancePopup from '@/Components/MaintenancePopup';
import InstallPrompt from '@/Components/InstallPrompt';
import NotificationPermissionPrompt from '@/Components/NotificationPermissionPrompt';
import SendNotificationModal from '@/Components/Notifications/SendNotificationModal';
import SidebarContent from '@/Components/Layout/SidebarContent';
import TopHeader from '@/Components/Layout/TopHeader';
import PageTitleBanner from '@/Components/Layout/PageTitleBanner';
import { getNavigationItems } from '@/Components/Layout/navigation';

export default function AuthenticatedLayout({ pageTitle, pageSubtitle, headerActions, children }) {
    const page = usePage();
    const { url } = page;
    const user = page?.props?.auth?.user || null;
    const flash = page?.props?.flash || null;
    const latestNotifications = page?.props?.latestNotifications || [];
    const settings = page?.props?.settings || {};
    const branding = page?.props?.branding || {};

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [pendingNotif, setPendingNotif] = useState(null);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('lp_sidebar_collapsed') === 'true';
        }
        return false;
    });

    const toggleCollapse = () => {
        setSidebarCollapsed((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') localStorage.setItem('lp_sidebar_collapsed', String(next));
            return next;
        });
    };

    const centerName = branding?.name || settings?.site_name || 'Learners Pro';
    const defaultLogo = branding?.default_logo_url || '/images/Learners%20pro.png';
    const logoPath = branding?.logo_url || (settings?.logo_path ? `/storage/${settings.logo_path}` : defaultLogo);
    const menuItems = getNavigationItems(user);

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
        if (flash?.message) toast.info(flash.message);
        if (flash?.pending_notification) setPendingNotif(flash.pending_notification);
    }, [flash]);

    return (
        <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/40 text-slate-900">
            {sidebarOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            <aside className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 transition-all duration-300 ${sidebarCollapsed ? 'w-20' : 'w-64'}`}>
                <SidebarContent
                    logoPath={logoPath}
                    defaultLogo={defaultLogo}
                    centerName={centerName}
                    user={user}
                    menuItems={menuItems}
                    url={url}
                    collapsed={sidebarCollapsed}
                    onToggleCollapse={toggleCollapse}
                />
            </aside>

            <aside className={`lg:hidden fixed top-0 left-0 bottom-0 w-64 flex flex-col z-50 transition-transform duration-300 shadow-2xl ${
                sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}>
                <SidebarContent
                    logoPath={logoPath}
                    defaultLogo={defaultLogo}
                    centerName={centerName}
                    user={user}
                    menuItems={menuItems}
                    url={url}
                    onNavigate={() => setSidebarOpen(false)}
                    onCloseMobile={() => setSidebarOpen(false)}
                />
            </aside>

            <div className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
                <TopHeader
                    centerName={centerName}
                    user={user}
                    latestNotifications={latestNotifications}
                    onOpenMobileMenu={() => setSidebarOpen(true)}
                    onToggleCollapse={toggleCollapse}
                />

                <main className="flex-1 p-3 sm:p-5 lg:p-6 overflow-x-hidden max-w-full">
                    <div className="max-w-[1600px] mx-auto w-full">
                        {pageTitle && (
                            <PageTitleBanner title={pageTitle} subtitle={pageSubtitle} actions={headerActions} />
                        )}
                        {children}
                    </div>
                </main>
            </div>

            <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick pauseOnHover theme="light" />
            {user && (user.is_saas_admin || user.is_manager) && <MaintenancePopup alerts={page?.props?.maintenanceAlerts || []} />}
            <InstallPrompt />
            {user && <NotificationPermissionPrompt userId={user.id} />}
            <SendNotificationModal payload={pendingNotif} onClose={() => setPendingNotif(null)} />
        </div>
    );
}
