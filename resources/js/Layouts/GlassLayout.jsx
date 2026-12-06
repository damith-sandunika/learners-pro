import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard, Building2, Users, GraduationCap, DollarSign, Car, BarChart3,
    Calendar, Search, Menu, LogOut, Settings, User,
} from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import GlassSidebar from '@/Components/Layout/GlassSidebar';
import { resolveRoute } from '@/Components/Layout/navigation';

const isCurrentRoute = (pattern) => {
    try {
        if (typeof route === 'function' && typeof route().current === 'function') {
            return route().current(pattern);
        }
    } catch (e) { /* fallback */ }
    return false;
};

export default function GlassLayout({ children, header }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.get(resolveRoute('students.index'), { search: searchQuery });
        }
    };

    const navigationItems = [
        { name: 'Dashboard', href: resolveRoute('dashboard'), icon: LayoutDashboard, active: isCurrentRoute('dashboard') },
        { name: 'Branches', href: resolveRoute('branches.index'), icon: Building2, active: isCurrentRoute('branches.*') },
        { name: 'Staff Management', href: resolveRoute('users.index'), icon: Users, active: isCurrentRoute('users.*') },
        { name: 'Student Central', href: resolveRoute('students.index'), icon: GraduationCap, active: isCurrentRoute('students.*') },
        { name: 'Financials', href: resolveRoute('payments.index'), icon: DollarSign, active: isCurrentRoute('payments.*') },
        { name: 'Vehicles', href: resolveRoute('vehicles.index'), icon: Car, active: isCurrentRoute('vehicles.*') },
        { name: 'Sessions', href: resolveRoute('sessions.index'), icon: Calendar, active: isCurrentRoute('sessions.*') },
        { name: 'Reports & Analytics', href: resolveRoute('reports.index'), icon: BarChart3, active: isCurrentRoute('reports.*') },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-indigo-900 dark:to-purple-900">
            <GlassSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} navigationItems={navigationItems} user={user} />

            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 bg-white/30 dark:bg-gray-800/30 backdrop-blur-md border-b border-white/20 dark:border-gray-700/20 shadow-sm">
                    <div className="flex items-center justify-between px-6 py-4">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                            <Menu className="w-6 h-6" />
                        </button>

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

                        <div className="relative group">
                            <button className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-white/40 dark:bg-gray-700/40 backdrop-blur-sm border border-white/30 dark:border-gray-600/30 hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                    <User className="w-4 h-4 text-white" />
                                </div>
                                <span className="hidden md:block text-sm font-medium text-gray-900 dark:text-white">{user?.name || 'User'}</span>
                            </button>

                            <div className="absolute right-0 mt-2 w-48 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md border border-white/30 dark:border-gray-700/30 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                <div className="py-2">
                                    <Link href={resolveRoute('profile.edit')} className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50">
                                        <Settings className="w-4 h-4" />
                                        <span>Settings</span>
                                    </Link>
                                    <button
                                        onClick={(e) => { e.preventDefault(); router.post(resolveRoute('logout')); }}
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

                {header && (
                    <div className="px-6 py-6">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{header}</h1>
                    </div>
                )}

                <main className="px-6 pb-6">{children}</main>
            </div>

            <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
        </div>
    );
}
