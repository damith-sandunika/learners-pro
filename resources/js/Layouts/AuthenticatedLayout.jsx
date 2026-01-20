import { Link, router, usePage, useForm } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
    LayoutDashboard,
    Building2,
    Users,
    GraduationCap,
    DollarSign,
    Car,
    BarChart3,
    Calendar,
    Search,
    Menu,
    X,
    LogOut,
    Settings,
    User as UserIcon,
    FileText,
    BookOpen,
    Award,
    ClipboardList,
    Bell,
    Trash2,
    Circle,
    Plus,
} from 'lucide-react';
import ViewNotificationModal from '@/Components/ViewNotificationModal';
import CreateNotificationModal from '@/Components/CreateNotificationModal';
import MaintenancePopup from '@/Components/MaintenancePopup';
import InstallPrompt from '@/Components/InstallPrompt';
import NotificationPermissionPrompt from '@/Components/NotificationPermissionPrompt';

/**
 * Notification Dropdown Component
 */
function NotificationDropdown({ notifications = [], user, onReload }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };

        if (dropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [dropdownOpen]);

    // Count unread notifications
    const unreadCount = notifications.filter(n => !n.is_read).length;
    const isAdmin = user?.is_super_admin || user?.is_branch_manager || false;

    /**
     * Handle notification view
     */
    const handleViewNotification = (notification) => {
        setSelectedNotification(notification);
        setShowNotificationModal(true);
        setDropdownOpen(false);
    };

    /**
     * Handle notification delete
     */
    const handleDeleteNotification = (e, notificationId) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this notification?')) {
            router.delete(route('notifications.destroy', notificationId), {
                preserveScroll: true,
                onSuccess: () => {
                    if (onReload) {
                        router.reload({ only: ['latestNotifications'] });
                    }
                },
            });
        }
    };

    return (
        <>
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="relative flex items-center justify-center p-2 rounded-lg bg-white/60 backdrop-blur-xl border border-white/40 hover:bg-white/70 transition-all shadow-sm"
                    title="Notifications"
                >
                    <Bell className="w-5 h-5 text-slate-900" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-96 bg-white/90 backdrop-blur-xl border border-slate-300 rounded-lg shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[400px] flex flex-col">
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-slate-300 bg-white/60 backdrop-blur-xl rounded-t-lg">
                            <div className="flex items-center space-x-2">
                                <Bell className="w-5 h-5 text-slate-900" />
                                <h3 className="text-lg font-bold text-slate-900">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-xs font-bold">
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>
                            {user?.is_super_admin && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowCreateModal(true);
                                        setDropdownOpen(false);
                                    }}
                                    className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all"
                                    title="Create Notification"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Notifications List - Scrollable */}
                        <div className="overflow-y-auto custom-scrollbar flex-1 min-h-0 max-h-[320px]">
                            {notifications && notifications.length > 0 ? (
                                <div className="divide-y divide-slate-200">
                                    {notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`p-4 transition-all hover:bg-white/70 ${
                                                !notification.is_read
                                                    ? 'bg-blue-50/60 border-l-4 border-blue-600'
                                                    : 'bg-white/40'
                                            }`}
                                        >
                                            <div className="flex items-start space-x-3">
                                                {/* Unread Indicator */}
                                                {!notification.is_read && (
                                                    <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-bold text-slate-900 truncate">
                                                                {notification.title}
                                                            </p>
                                                            {!notification.is_read && (
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white mt-1">
                                                                    New
                                                                </span>
                                                            )}
                                                        </div>
                                                        {/* Only Super Admin can delete notifications */}
                                                        {user?.is_super_admin && (
                                                            <button
                                                                onClick={(e) => handleDeleteNotification(e, notification.id)}
                                                                className="p-1 rounded hover:bg-red-100 transition-all flex-shrink-0 ml-2"
                                                                title="Delete Notification"
                                                            >
                                                                <Trash2 className="w-4 h-4 text-red-600" />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-900 font-semibold line-clamp-2 mb-2">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-xs font-bold text-slate-900">
                                                        {notification.creator?.name || 'System'} • {new Date(notification.created_at).toLocaleDateString()} {new Date(notification.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                    <button
                                                        onClick={() => handleViewNotification(notification)}
                                                        className={`mt-2 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                                                            !notification.is_read
                                                                ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                                                : 'bg-indigo-600/70 hover:bg-indigo-700/80 text-white/90'
                                                        }`}
                                                    >
                                                        View
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-8 text-center">
                                    <Bell className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                                    <p className="text-sm font-semibold text-slate-900">No notifications</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* View Notification Modal */}
            <ViewNotificationModal
                isOpen={showNotificationModal}
                onClose={() => {
                    setShowNotificationModal(false);
                    setSelectedNotification(null);
                    // Reload notifications after closing modal to update read status
                    router.reload({ only: ['latestNotifications'] });
                }}
                notification={selectedNotification}
            />

            {/* Create Notification Modal */}
            {user?.is_super_admin && (
                <CreateNotificationModal
                    isOpen={showCreateModal}
                    onClose={() => {
                        setShowCreateModal(false);
                        // Reload notifications after creating
                        router.reload({ only: ['latestNotifications'] });
                    }}
                />
            )}
        </>
    );
}

/**
 * User Profile Dropdown Component
 */
function UserProfileDropdown({ user }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };

        if (dropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [dropdownOpen]);

    /**
     * Handle logout using Inertia router
     */
    const handleLogout = (e) => {
        e.preventDefault();
        router.post(route('logout'));
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 md:space-x-3 px-3 md:px-4 py-2 rounded-lg bg-white/60 backdrop-blur-xl border border-white/40 hover:bg-white/70 transition-all shadow-sm"
            >
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md">
                    <UserIcon className="w-4 h-4 md:w-5 md:h-5 text-white" />
                </div>
                <div className="hidden sm:block text-left min-w-0">
                    <p className="text-xs md:text-sm font-bold text-slate-900 truncate">
                        {user?.name || 'User'}
                    </p>
                    <p className="text-[10px] md:text-xs text-slate-900 font-semibold truncate">
                        {user?.email || ''}
                    </p>
                </div>
            </button>

            {/* Dropdown Menu - Mobile and Desktop */}
            {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-xl border border-white/40 rounded-lg shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="py-2">
                        {/* User Info Header */}
                        <div className="px-4 py-3 border-b border-white/40 mb-2">
                            <p className="text-sm font-bold text-slate-900 truncate">
                                {user?.name || 'User'}
                            </p>
                            <p className="text-xs text-slate-900 font-semibold truncate mt-1">
                                {user?.email || ''}
                            </p>
                        </div>
                        
                        <Link
                            href={typeof route === 'function' ? route('profile.edit') : '/profile'}
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center space-x-2 px-4 py-2 text-sm font-bold text-slate-900 hover:bg-white/50 transition-colors"
                        >
                            <Settings className="w-4 h-4" />
                            <span>Settings</span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center space-x-2 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors text-left"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const flash = page?.props?.flash || null;
    const latestNotifications = page?.props?.latestNotifications || [];

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Show toast notifications for flash messages
    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success, {
                position: 'top-right',
                autoClose: 5000,
            });
        }
        if (flash?.error) {
            toast.error(flash.error, {
                position: 'top-right',
                autoClose: 5000,
            });
        }
        if (flash?.message) {
            toast.info(flash.message, {
                position: 'top-right',
                autoClose: 5000,
            });
        }
    }, [flash]);

    /**
     * Handle global search
     */
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            try {
                const routeUrl = typeof route === 'function' ? route('students.index') : '/students';
                router.get(routeUrl, {
                    search: searchQuery,
                });
            } catch (error) {
                console.error('Route error:', error);
                // Fallback to direct URL
                router.get('/students', {
                    search: searchQuery,
                });
            }
        }
    };

    /**
     * Get navigation items based on user role
     */
    const getNavigationItems = () => {
        const userRole = user?.role;
        
        // Debug logging (remove in production)
        if (process.env.NODE_ENV === 'development') {
            console.log('Navigation Debug:', {
                user: user ? { id: user.id, name: user.name, role: userRole } : null,
                is_super_admin: user?.is_super_admin,
                is_branch_manager: user?.is_branch_manager,
                is_instructor: user?.is_instructor,
                is_student: user?.is_student,
            });
        }
        
        // Helper function to safely get route
        const getRoute = (routeName) => {
            try {
                // Try using global route function (from Ziggy via @routes)
                // Ziggy makes route available on window object
                if (typeof window !== 'undefined' && typeof window.route === 'function') {
                    return window.route(routeName);
                }
                // Fallback: check if route is in scope (shouldn't be needed but just in case)
                if (typeof route === 'function') {
                    return route(routeName);
                }
            } catch (e) {
                console.warn(`Route ${routeName} not found:`, e);
            }
            // Fallback to simple path conversion (replace dots with slashes, keep dashes)
            // Example: 'student.progress' -> '/student/progress'
            const parts = routeName.split('.');
            if (parts.length > 1 && parts[1] === 'index') {
                return `/${parts[0]}`;
            }
            const path = parts.join('/');
            return `/${path}`;
        };

        // Helper function to safely check if route is current
        const isCurrentRoute = (pattern) => {
            try {
                // Try using global route function (from Ziggy via @routes)
                if (typeof window !== 'undefined' && typeof window.route === 'function') {
                    if (typeof window.route().current === 'function') {
                        return window.route().current(pattern);
                    }
                }
                // Fallback check
                if (typeof route === 'function' && typeof route().current === 'function') {
                    return route().current(pattern);
                }
                return false;
            } catch (e) {
                return false;
            }
        };

        // Super Admin Navigation - Full access
        if (user?.is_super_admin) {
            return [
                { name: 'Dashboard', href: getRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
                { name: 'Branches', href: getRoute('branches.index'), icon: Building2, active: isCurrentRoute('branches.*') },
                { name: 'Staff Management', href: getRoute('users.index'), icon: Users, active: isCurrentRoute('users.*') },
                { name: 'Student Central', href: getRoute('students.index'), icon: GraduationCap, active: isCurrentRoute('students.*') },
                { name: 'License Categories', href: getRoute('license-categories.index'), icon: Award, active: isCurrentRoute('license-categories.*') },
                { name: 'Financials', href: getRoute('payments.index'), icon: DollarSign, active: isCurrentRoute('payments.*') },
                { name: 'Expenses', href: getRoute('expenses.index'), icon: FileText, active: isCurrentRoute('expenses.*') },
                { name: 'Vehicles', href: getRoute('vehicles.index'), icon: Car, active: isCurrentRoute('vehicles.*') },
                { name: 'Sessions', href: getRoute('sessions.index'), icon: Calendar, active: isCurrentRoute('sessions.*') },
                { name: 'Examination', href: getRoute('examination.index'), icon: BookOpen, active: isCurrentRoute('examination.*') },
                { name: 'Reports & Analytics', href: getRoute('reports.index'), icon: BarChart3, active: isCurrentRoute('reports.*') },
                { name: 'DSR Reports', href: getRoute('dsr-reports.index'), icon: FileText, active: isCurrentRoute('dsr-reports.*') },
            ];
        }

        // Branch Manager Navigation - Full control over their branch
        if (user?.is_branch_manager || userRole === 'branch_manager') {
            return [
                { name: 'Dashboard', href: getRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
                { name: 'Student Central', href: getRoute('students.index'), icon: GraduationCap, active: isCurrentRoute('students.*') },
                { name: 'Staff Management', href: getRoute('users.index'), icon: Users, active: isCurrentRoute('users.*') },
                { name: 'Financials', href: getRoute('payments.index'), icon: DollarSign, active: isCurrentRoute('payments.*') },
                { name: 'Expenses', href: getRoute('expenses.index'), icon: FileText, active: isCurrentRoute('expenses.*') },
                { name: 'Vehicles', href: getRoute('vehicles.index'), icon: Car, active: isCurrentRoute('vehicles.*') },
                { name: 'Sessions', href: getRoute('sessions.index'), icon: Calendar, active: isCurrentRoute('sessions.*') },
                { name: 'Quiz Results', href: getRoute('quiz-results.index'), icon: BookOpen, active: isCurrentRoute('quiz-results.*') },
                { name: 'Reports & Analytics', href: getRoute('reports.index'), icon: BarChart3, active: isCurrentRoute('reports.*') },
                { name: 'DSR Reports', href: getRoute('dsr-reports.index'), icon: FileText, active: isCurrentRoute('dsr-reports.*') },
            ];
        }

        // Instructor Navigation - Training focused
        if (user?.is_instructor || userRole === 'instructor') {
            return [
                { name: 'Dashboard', href: getRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
                { name: 'My Students', href: getRoute('students.index'), icon: GraduationCap, active: isCurrentRoute('students.*') },
                { name: 'My Salaries', href: getRoute('instructor.salaries'), icon: DollarSign, active: isCurrentRoute('instructor.salaries') },
            ];
        }

        // Student Navigation - Personal portal with 4 tabs
        if (user?.is_student || userRole === 'student') {
            return [
                { name: 'Dashboard', href: getRoute('student.dashboard'), icon: LayoutDashboard, active: isCurrentRoute('student.dashboard') },
                { name: 'My Progress', href: getRoute('student.progress'), icon: Calendar, active: isCurrentRoute('student.progress') },
                { name: 'Payments', href: getRoute('student.payments'), icon: DollarSign, active: isCurrentRoute('student.payments') },
                { name: 'Theory Quizzes', href: getRoute('student.quizzes'), icon: BookOpen, active: isCurrentRoute('student.quizzes') },
            ];
        }

        // Default/fallback navigation
        return [
            { name: 'Dashboard', href: getRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
        ];
    };

    const navigationItems = getNavigationItems();

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/30 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 z-50 h-full w-64 bg-white/60 backdrop-blur-xl border-r border-white/40 shadow-lg transition-transform duration-300 ease-in-out ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="flex flex-col h-full">
                    {/* Logo/Brand */}
                    <div className="relative flex items-center justify-between p-4 md:p-6 border-b border-white/40 bg-white/60 backdrop-blur-xl">
                        <div className="flex items-center space-x-2 md:space-x-3 min-w-0 flex-1 pr-10 lg:pr-0">
                            {/* Company Logo */}
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg flex-shrink-0">
                                <Car className="w-5 h-5 md:w-6 md:h-6 text-white" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h1 className="text-[10px] sm:text-xs md:text-sm font-bold text-slate-900 leading-tight break-words">
                                    Sisira Driving Training School
                                </h1>
                                <p className="text-[9px] sm:text-xs text-slate-900 font-semibold hidden sm:block mt-0.5">
                                    {user?.is_super_admin ? 'Super Admin' : 
                                     user?.is_branch_manager ? 'Branch Manager' :
                                     user?.is_instructor ? 'Instructor' :
                                     user?.is_student ? 'Student Portal' : 'User'}
                                </p>
                            </div>
                        </div>
                        {/* Mobile Close Button - Positioned absolutely inside header */}
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-white/80 backdrop-blur-sm border border-white/40 text-slate-900 hover:bg-white hover:text-slate-700 transition-all duration-200 shadow-sm"
                            aria-label="Close sidebar"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                        {navigationItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = item.active;

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                                        isActive
                                            ? 'bg-slate-900 text-white shadow-md border-2 border-slate-700'
                                            : 'text-slate-900 hover:bg-white/70 hover:border hover:border-slate-300'
                                    }`}
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-900'}`} />
                                    <span className={`font-medium ${isActive ? 'text-white' : 'text-slate-900'}`}>{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Logout Button Footer */}
                    <div className="p-4 border-t border-white/40 bg-white/60 backdrop-blur-xl">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                router.post(route('logout'));
                            }}
                            className="w-full flex items-center justify-center space-x-3 px-4 py-3 rounded-lg bg-white/60 backdrop-blur-xl border-2 border-red-300 hover:bg-red-50 hover:border-red-400 transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            <LogOut className="w-5 h-5 text-slate-900 flex-shrink-0" />
                            <span className="font-bold text-slate-900">Log Out</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:pl-64">
                {/* Top Navigation Bar */}
                <header className="sticky top-0 z-30 bg-white/60 backdrop-blur-xl border-b border-white/40 shadow-lg">
                    <div className="flex items-center justify-between px-6 py-4">
                        {/* Left Side: Mobile Menu Only */}
                        <div className="flex items-center min-w-0 flex-shrink-0">
                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden text-slate-700 hover:text-slate-900"
                            >
                                <Menu className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Center: Global Search - Only show for admins and branch managers */}
                        {(user?.is_super_admin || user?.is_branch_manager) && (
                            <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search students..."
                                        className="w-full pl-10 pr-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50"
                                    />
                                </div>
                            </form>
                        )}

                        {/* Right Side: Notifications & User Profile - Far Top Right */}
                        <div className="flex items-center space-x-4 justify-end flex-shrink-0">
                            <NotificationDropdown 
                                notifications={latestNotifications} 
                                user={user}
                                onReload={() => router.reload({ only: ['latestNotifications'] })}
                            />
                            <UserProfileDropdown user={user} />
                        </div>
                    </div>
                </header>

                {/* Page Header */}
                {header && (
                    <div className="px-6 py-6">
                        <div className="text-slate-900">{header}</div>
                    </div>
                )}

                {/* Main Content Area */}
                <main className="px-6 pb-6">
                    {children}
                </main>
            </div>

            {/* Toast Notifications */}
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
            
            {/* Maintenance Alerts Popup - Only for Super Admin and Branch Managers */}
            {user && (user.is_super_admin || user.is_branch_manager) && (
                <MaintenancePopup alerts={page?.props?.maintenanceAlerts || []} />
            )}

            {/* PWA Install Prompt */}
            <InstallPrompt />

            {/* Notification Permission Prompt */}
            {user && <NotificationPermissionPrompt userId={user.id} />}
        </div>
    );
}
