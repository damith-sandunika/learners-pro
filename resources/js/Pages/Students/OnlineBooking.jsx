import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Calendar, CheckCircle2 } from 'lucide-react';

export default function OnlineBooking() {
    const { data: bookingData, setData: setBookingData, post: postBooking, processing: bookingProcessing, errors: bookingErrors, reset: resetBooking, recentlySuccessful: bookingSuccessful } = useForm({
        booking_date: '',
        booking_time: '',
    });

    const submitBooking = (e) => {
        e.preventDefault();
        postBooking(route('online-bookings.store'), {
            preserveScroll: true,
            onSuccess: () => resetBooking(),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Online Booking" />
            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    </div>
                    <div className="relative z-10 flex-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Online Booking</h2>
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Request a practical session</p>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 max-w-2xl">
                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                        <Calendar className="w-6 h-6 text-indigo-600" />
                        <span>Request a New Session</span>
                    </h3>

                    {bookingSuccessful && (
                        <div className="mb-6 px-4 py-3 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            <p className="text-sm font-medium text-green-800">Your session has been requested successfully! Your branch will be notified.</p>
                        </div>
                    )}

                    <form onSubmit={submitBooking} className="space-y-4">
                        <div>
                            <label htmlFor="booking_date" className="block text-sm font-bold text-slate-900 mb-2">
                                Date
                            </label>
                            <input
                                type="date"
                                id="booking_date"
                                value={bookingData.booking_date}
                                onChange={(e) => setBookingData('booking_date', e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm"
                                required
                                min={new Date().toISOString().split('T')[0]}
                            />
                            {bookingErrors.booking_date && <p className="mt-1 text-sm text-red-600">{bookingErrors.booking_date}</p>}
                        </div>
                        <div>
                            <label htmlFor="booking_time" className="block text-sm font-bold text-slate-900 mb-2">
                                Time
                            </label>
                            <input
                                type="time"
                                id="booking_time"
                                value={bookingData.booking_time}
                                onChange={(e) => setBookingData('booking_time', e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm"
                                required
                            />
                            {bookingErrors.booking_time && <p className="mt-1 text-sm text-red-600">{bookingErrors.booking_time}</p>}
                        </div>
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={bookingProcessing}
                                className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {bookingProcessing ? 'Requesting...' : 'Request Session'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
