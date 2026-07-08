/**
 * Vehicle Show Page - Premium Profile View
 * 
 * Displays detailed vehicle information with history logs.
 * 
 * @package Resources\JS\Pages\Vehicles
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Car, Calendar, Shield, FileText, ArrowLeft, Edit, AlertCircle, CheckCircle2, Clock, Fuel, Wrench, DollarSign } from 'lucide-react';

export default function Show({ vehicle, expenses }) {
    if (!vehicle) {
        return (
            <AuthenticatedLayout>
                <Head title="Vehicle Not Found" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Vehicle Not Found</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Vehicle Not Found</p>
                </div>
                </div>
                <div className="text-center py-12">
                    <p className="text-slate-900">Vehicle not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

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
     * Format currency
     */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    /**
     * Get days until expiry
     */
    const getDaysUntilExpiry = (date) => {
        if (!date) return null;
        const expiry = new Date(date);
        const today = new Date();
        const diffTime = expiry - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    /**
     * Get expiry status badge
     */
    const getExpiryStatus = (date, label) => {
        if (!date) return null;
        const days = getDaysUntilExpiry(date);
        
        if (days < 0) {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border-2 border-red-500">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {label} Expired
                </span>
            );
        } else if (days <= 7) {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border-2 border-orange-500">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {label} Expires in {days} {days === 1 ? 'day' : 'days'}
                </span>
            );
        } else if (days <= 30) {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 border-2 border-yellow-500">
                    <Clock className="w-3 h-3 mr-1" />
                    {label} Expires in {days} days
                </span>
            );
        } else {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border-2 border-green-500">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    {label} Active
                </span>
            );
        }
    };

    const licenseDays = getDaysUntilExpiry(vehicle.license_expiry);
    const insuranceDays = getDaysUntilExpiry(vehicle.insurance_expiry);
    const emissionDays = getDaysUntilExpiry(vehicle.emission_test_expiry);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-slate-900">
                            {vehicle.vehicle_number || 'Vehicle Details'}
                        </h2>
                        <p className="text-sm text-slate-700 mt-1">
                            {vehicle.model || 'Vehicle Profile'}
                        </p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Link
                            href={route('vehicles.edit', vehicle.id)}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all"
                        >
                            <Edit className="w-4 h-4" />
                            <span>Edit Vehicle</span>
                        </Link>
                        <Link
                            href={route('vehicles.index')}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to Vehicles</span>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`${vehicle.vehicle_number} - Vehicle Profile`} />

            <div className="space-y-6">
                {/* Hero Section with Vehicle Photo */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                        {/* Vehicle Photo */}
                        <div className="relative">
                            {vehicle.vehicle_photo ? (
                                <img
                                    src={`/storage/${vehicle.vehicle_photo}`}
                                    alt={vehicle.vehicle_number}
                                    className="w-full h-64 object-cover rounded-xl border-2 border-slate-300 shadow-sm"
                                />
                            ) : (
                                <div className="w-full h-64 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
                                    <Car className="w-24 h-24 text-white opacity-50" />
                                </div>
                            )}
                        </div>

                        {/* Basic Info */}
                        <div className="flex flex-col justify-center space-y-4">
                            <div>
                                <h3 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-2">
                                    {vehicle.vehicle_number || 'N/A'}
                                </h3>
                                <p className="text-xl font-semibold text-slate-700">
                                    {vehicle.model || 'N/A'}
                                </p>
                                <p className="text-lg text-slate-600 mt-1">
                                    {vehicle.type || 'N/A'}
                                </p>
                            </div>

                            <div className="pt-4 border-t border-slate-300">
                                <div className="flex items-center space-x-2">
                                    {vehicle.is_active ? (
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border-2 border-green-500">
                                            <CheckCircle2 className="w-3 h-3 mr-1" />
                                            Active
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800 border-2 border-gray-500">
                                            Inactive
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stat Cards - Key Dates */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* License Expiry */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
                                    <FileText className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-600">License Expiry</h4>
                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                        {formatDate(vehicle.license_expiry)}
                                    </p>
                                </div>
                            </div>
                        </div>
                        {getExpiryStatus(vehicle.license_expiry, 'License')}
                    </div>

                    {/* Insurance Expiry */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-sm">
                                    <Shield className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-600">Insurance Expiry</h4>
                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                        {formatDate(vehicle.insurance_expiry)}
                                    </p>
                                </div>
                            </div>
                        </div>
                        {getExpiryStatus(vehicle.insurance_expiry, 'Insurance')}
                    </div>

                    {/* Emission Test Expiry */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-sm">
                                    <CheckCircle2 className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-600">Emission Test</h4>
                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                        {formatDate(vehicle.emission_test_expiry)}
                                    </p>
                                </div>
                            </div>
                        </div>
                        {getExpiryStatus(vehicle.emission_test_expiry, 'Emission Test')}
                    </div>
                </div>

                {/* Vehicle History Logs */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <FileText className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Vehicle History Log</h3>
                            <p className="text-sm text-slate-700">Fuel and Service expenses for this vehicle</p>
                        </div>
                    </div>

                    {expenses && expenses.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Category</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Amount</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Description</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {expenses.map((expense) => (
                                        <tr key={expense.id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                {formatDate(expense.expense_date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    expense.category === 'Fuel' 
                                                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                                        : 'bg-orange-100 text-orange-800 border border-orange-300'
                                                }`}>
                                                    {expense.category === 'Fuel' ? (
                                                        <Fuel className="w-3 h-3 mr-1" />
                                                    ) : (
                                                        <Wrench className="w-3 h-3 mr-1" />
                                                    )}
                                                    {expense.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatCurrency(expense.amount)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-700">
                                                {expense.description || '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <td colSpan="2" className="px-6 py-3 text-sm font-bold text-slate-900">
                                            Total Expenses
                                        </td>
                                        <td className="px-6 py-3 text-sm font-bold text-slate-900">
                                            {formatCurrency(expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0))}
                                        </td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Expense History</h3>
                            <p className="text-slate-700">No fuel or service expenses recorded for this vehicle yet.</p>
                        </div>
                    )}
                </div>

                {/* Additional Information */}
                {vehicle.notes && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Additional Notes</h3>
                        <p className="text-slate-700 leading-relaxed">{vehicle.notes}</p>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
