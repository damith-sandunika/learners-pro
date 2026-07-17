import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Calendar, Clock, GraduationCap, Car, User, Search, MapPin } from 'lucide-react';

export default function OnlineBookings({ bookings }) {
    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    /**
     * Format time
     */
    const formatTime = (time) => {
        if (!time) return '-';
        return new Date(`2000-01-01 ${time}`).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Online Bookings" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                        <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                    </div>
                    <div className="relative z-10 flex-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Sessions</h2>
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Sessions</p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden mb-6">
                <div className="border-b border-slate-200">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        <Link
                            href={route('sessions.index')}
                            className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-all border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                        >
                            <Calendar className="w-5 h-5" />
                            <span>Sessions</span>
                        </Link>
                        <Link
                            href={route('online-bookings.index')}
                            className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-all border-indigo-500 text-slate-900"
                        >
                            <Clock className="w-5 h-5" />
                            <span>Online Bookings</span>
                        </Link>
                    </nav>
                </div>
            </div>

            <div className="space-y-6">
                {/* Bookings Table */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Requested Date</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Requested Time</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Student</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Branch</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Requested At</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {bookings.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-4 md:px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <Clock className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-900 font-bold text-lg mb-1">No online bookings found</p>
                                                <p className="text-slate-700 text-sm">Students can request sessions from their dashboard.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    bookings.data.map((booking) => (
                                        <tr key={booking.id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatDate(booking.booking_date)}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatTime(booking.booking_time)}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                {booking.student_record ? (
                                                    <Link
                                                        href={route('students.show', booking.student_record.id)}
                                                        className="text-sm font-bold text-indigo-600 hover:text-indigo-700 flex items-center space-x-2"
                                                    >
                                                        <User className="w-4 h-4" />
                                                        <span>{booking.student_record.full_name}</span>
                                                    </Link>
                                                ) : (
                                                    <div className="text-sm font-bold text-slate-600 flex items-center space-x-2">
                                                        <User className="w-4 h-4" />
                                                        <span>{booking.student?.name || 'N/A'}</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                <div className="flex items-center space-x-1">
                                                    <MapPin className="w-4 h-4 text-slate-400" />
                                                    <span>{booking.branch?.name || 'N/A'}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-600">
                                                {formatDate(booking.created_at)} {formatTime(booking.created_at?.split('T')[1]?.split('.')[0])}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {bookings.links && bookings.links.length > 3 && (
                        <div className="px-6 py-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-700">
                                    Showing {bookings.from} to {bookings.to} of {bookings.total} results
                                </div>
                                <div className="flex space-x-2">
                                    {bookings.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded-lg transition-all ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'bg-white/60 text-slate-700 hover:bg-white/80 border border-white/40'
                                            } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
