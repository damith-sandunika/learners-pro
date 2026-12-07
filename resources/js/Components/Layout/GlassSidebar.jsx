import { Link, usePage } from '@inertiajs/react';
import { Car, X, User } from 'lucide-react';

export default function GlassSidebar({ sidebarOpen, setSidebarOpen, navigationItems, user }) {
    const branding = usePage()?.props?.branding;
    const brandName = branding?.name || 'Learners Pro';
    return (
        <>
            {sidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            <aside
                className={`fixed top-0 left-0 z-50 h-full w-64 bg-white/30 dark:bg-gray-800/30 backdrop-blur-md border-r border-white/20 dark:border-gray-700/20 transition-transform duration-300 ease-in-out ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between p-6 border-b border-white/20 dark:border-gray-700/20">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                <Car className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-sm md:text-base lg:text-lg font-bold text-gray-900 dark:text-white leading-tight truncate">
                                    {brandName}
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

                    <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                        {navigationItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                                        item.active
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

                    <div className="p-4 border-t border-white/20 dark:border-gray-700/20">
                        <div className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-white/20 dark:bg-gray-700/20 backdrop-blur-sm">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <User className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name || 'User'}</p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{user?.email || ''}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
