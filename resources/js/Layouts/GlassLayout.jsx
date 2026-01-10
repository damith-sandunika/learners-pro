/**
 * Glass Layout Component
 * 
 * Modern glassmorphism layout with sidebar navigation and top bar.
 * Designed for super admin dashboard with premium aesthetics.
 * 
 * @package Resources\JS\Layouts
 */

import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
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
    User,
} from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function GlassLayout({ children, header }) {
    const { auth, flash } = usePage().props;
    const user = auth.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Safe route helper with fallback
    const getRoute = (routeName) => {
        try {
            if (typeof route === 'function') {
                return route(routeName);
            }
        } catch (e) {
            console.warn(`Route ${routeName} not found:`, e);
        }
        // Fallback to simple path conversion
        const path = routeName.split('.').join('/');
        return `/${path}`;
    };

    // Helper to check if route is current
    const isCurrentRoute = (pattern) => {
        try {
            if (typeof route === 'function' && typeof route().current === 'function') {
                return route().current(pattern);
            }
        } catch (e) {
            return false;
        }
        return false;
    };

    /**
     * Handle global search
     */
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.get(getRoute('students.index'), {
                search: searchQuery,
            });
        }
    };

    /**
     * Navigation items for sidebar
     */
    const navigationItems = [
        { name: 'Dashboard', href: getRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
        { name: 'Branches', href: getRoute('branches.index'), icon: Building2, active: isCurrentRoute('branches.*') },
        { name: 'Staff Management', href: getRoute('users.index'), icon: Users, active: isCurrentRoute('users.*') },
        { name: 'Student Central', href: getRoute('students.index'), icon: GraduationCap, active: isCurrentRoute('students.*') },
        { name: 'Financials', href: getRoute('payments.index'), icon: DollarSign, active: isCurrentRoute('payments.*') },
        { name: 'Vehicles', href: getRoute('vehicles.index'), icon: Car, active: isCurrentRoute('vehicles.*') },
        { name: 'Sessions', href: getRoute('sessions.index'), icon: Calendar, active: isCurrentRoute('sessions.*') },
        { name: 'Reports & Analytics', href: getRoute('reports.index'), icon: BarChart3, active: isCurrentRoute('reports.*') },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-indigo-900 dark:to-purple-900">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 z-50 h-full w-64 bg-white/30 dark:bg-gray-800/30 backdrop-blur-md border-r border-white/20 dark:border-gray-700/20 transition-transform duration-300 ease-in-out ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="flex flex-col h-full">
                    {/* Logo/Brand */}
                    <div className="flex items-center justify-between p-6 border-b border-white/20 dark:border-gray-700/20">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                <Car className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-sm md:text-base lg:text-lg font-bold text-gray-900 dark:text-white leading-tight truncate">
                                    Sisira Driving Training School
                                </h1>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Super Admin</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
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
                                            ? 'bg-white/40 dark:bg-gray-700/40 text-indigo-700 dark:text-indigo-300 shadow-lg backdrop-blur-sm'
                                            : 'text-gray-700 dark:text-gray-300 hover:bg-white/20 dark:hover:bg-gray-700/20'
                                    }`}
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User Info Footer */}
                    <div className="p-4 border-t border-white/20 dark:border-gray-700/20">
                        <div className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-white/20 dark:bg-gray-700/20 backdrop-blur-sm">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                    {user?.name || 'User'}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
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
                <header className="sticky top-0 z-30 bg-white/30 dark:bg-gray-800/30 backdrop-blur-md border-b border-white/20 dark:border-gray-700/20 shadow-sm">
                    <div className="flex items-center justify-between px-6 py-4">
                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        {/* Global Search */}
                        <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search students across all branches..."
                                    className="w-full pl-10 pr-4 py-2 bg-white/40 dark:bg-gray-700/40 backdrop-blur-sm border border-white/30 dark:border-gray-600/30 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50"
                                />
                            </div>
                        </form>

                        {/* User Profile Dropdown */}
                        <div className="relative group">
                            <button className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-white/40 dark:bg-gray-700/40 backdrop-blur-sm border border-white/30 dark:border-gray-600/30 hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                    <User className="w-4 h-4 text-white" />
                                </div>
                                <span className="hidden md:block text-sm font-medium text-gray-900 dark:text-white">
                                    {user?.name || 'User'}
                                </span>
                            </button>

                            {/* Dropdown Menu */}
                            <div className="absolute right-0 mt-2 w-48 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md border border-white/30 dark:border-gray-700/30 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                <div className="py-2">
                                    <Link
                                        href={getRoute('profile.edit')}
                                        className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <span>Settings</span>
                                    </Link>
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            router.post(getRoute('logout'));
                                        }}
                                        className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Header */}
                {header && (
                    <div className="px-6 py-6">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{header}</h1>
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

