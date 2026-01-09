import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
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
} from 'lucide-react';

export default function AuthenticatedLayout({ header, children }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const flash = page?.props?.flash || null;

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
                if (typeof route === 'function') {
                    return route(routeName);
                }
                // Fallback to simple path conversion
                return `/${routeName.replace('.', '/')}`;
            } catch (e) {
                console.warn(`Route ${routeName} not found:`, e);
                // Fallback to simple path conversion
                return `/${routeName.replace('.', '/')}`;
            }
        };

        // Helper function to safely check if route is current
        const isCurrentRoute = (pattern) => {
            try {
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
                { name: 'Financials', href: getRoute('payments.index'), icon: DollarSign, active: isCurrentRoute('payments.*') },
                { name: 'Expenses', href: getRoute('expenses.index'), icon: FileText, active: isCurrentRoute('expenses.*') },
                { name: 'Fleet', href: getRoute('vehicles.index'), icon: Car, active: isCurrentRoute('vehicles.*') },
                { name: 'Sessions', href: getRoute('sessions.index'), icon: Calendar, active: isCurrentRoute('sessions.*') },
                { name: 'Examination', href: getRoute('examination.index'), icon: BookOpen, active: isCurrentRoute('examination.*') },
                { name: 'Reports & Analytics', href: getRoute('reports.monthly-revenue'), icon: BarChart3, active: isCurrentRoute('reports.*') },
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
                { name: 'Fleet', href: getRoute('vehicles.index'), icon: Car, active: isCurrentRoute('vehicles.*') },
                { name: 'Sessions', href: getRoute('sessions.index'), icon: Calendar, active: isCurrentRoute('sessions.*') },
                { name: 'Quiz Results', href: getRoute('quiz-results.index'), icon: BookOpen, active: isCurrentRoute('quiz-results.*') },
                { name: 'Reports & Analytics', href: getRoute('reports.monthly-revenue'), icon: BarChart3, active: isCurrentRoute('reports.*') },
            ];
        }

        // Instructor Navigation - Training focused
        if (user?.is_instructor || userRole === 'instructor') {
            return [
                { name: 'Dashboard', href: getRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
                { name: 'My Students', href: getRoute('students.index'), icon: GraduationCap, active: isCurrentRoute('students.*') },
                { name: 'Logbook', href: getRoute('students.index'), icon: BookOpen, active: isCurrentRoute('logbooks.*') },
            ];
        }

        // Student Navigation - Personal portal (minimalist sidebar)
        if (user?.is_student || userRole === 'student') {
            return [
                { name: 'Overview', href: getRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
                { name: 'Exams', href: getRoute('quiz.available'), icon: BookOpen, active: isCurrentRoute('quiz.*') },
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
                    <div className="flex items-center justify-between p-6 border-b border-white/40">
                        <div className="flex items-center space-x-3">
                            {/* Company Logo Placeholder */}
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                <GraduationCap className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-slate-900">LMS</h1>
                                <p className="text-xs text-slate-700 font-medium">
                                    {user?.is_super_admin ? 'Super Admin' : 
                                     user?.is_branch_manager ? 'Branch Manager' :
                                     user?.is_instructor ? 'Instructor' :
                                     user?.is_student ? 'Student' : 'User'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-slate-700 hover:text-slate-900 transition-colors"
                        >
                            <X className="w-6 h-6" />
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
                                            ? 'bg-indigo-600 text-white shadow-md'
                                            : 'text-slate-700 hover:bg-white/50 hover:text-slate-900'
                                    }`}
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-indigo-500'}`} />
                                    <span className={`font-medium ${isActive ? 'text-white' : 'text-slate-900'}`}>{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User Info Footer */}
                    <div className="p-4 border-t border-white/40">
                        <div className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-white/40 backdrop-blur-sm">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <UserIcon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-900 truncate">
                                    {user?.name || 'User'}
                                </p>
                                <p className="text-xs text-slate-700 truncate">
                                    {user?.email || ''}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:pl-64">
                {/* Top Navigation Bar */}
                <header className="sticky top-0 z-30 bg-white/60 backdrop-blur-xl border-b border-white/40 shadow-lg">
                    <div className="flex items-center justify-between px-6 py-4">
                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-slate-700 hover:text-slate-900"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        {/* Global Search - Only show for admins and branch managers */}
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

                        {/* User Profile Dropdown */}
                        <div className="relative group">
                            <button className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-white/40 backdrop-blur-sm border border-white/40 hover:bg-white/50 transition-all">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                    <UserIcon className="w-4 h-4 text-white" />
                                </div>
                                <span className="hidden md:block text-sm font-medium text-slate-900">
                                    {user?.name || 'User'}
                                </span>
                            </button>

                            {/* Dropdown Menu */}
                            <div className="absolute right-0 mt-2 w-48 bg-white/90 backdrop-blur-md border border-white/40 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                <div className="py-2">
                                    <Link
                                        href={typeof route === 'function' ? route('profile.edit') : '/profile'}
                                        className="flex items-center space-x-2 px-4 py-2 text-sm text-slate-700 hover:bg-white/50"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <span>Settings</span>
                                    </Link>
                                    <form method="POST" action={typeof route === 'function' ? route('logout') : '/logout'}>
                                        <button
                                            type="submit"
                                            className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            <span>Logout</span>
                                        </button>
                                    </form>
                                </div>
                            </div>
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
        </div>
    );
}
