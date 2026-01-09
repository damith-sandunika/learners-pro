/**
 * Student Edit Page
 * 
 * Form for editing student information.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import GlassInput from '@/Components/GlassInput';
import GlassSelect from '@/Components/GlassSelect';
import GlassTextarea from '@/Components/GlassTextarea';
import GlassButton from '@/Components/GlassButton';

export default function Edit({ student }) {
    const { data, setData, put, processing, errors } = useForm({
        full_name: student.full_name || '',
        nic: student.nic || '',
        phone: student.phone || '',
        email: student.email || '',
        address: student.address || '',
        date_of_birth: student.date_of_birth || '',
        license_category: student.license_category || '',
        package_price: student.package_price || '',
        admission_date: student.admission_date || '',
        status: student.status || 'active',
    });

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        put(route('students.update', student.id), {
            preserveScroll: true,
        });
    };

    /**
     * License categories
     */
    const licenseCategories = [
        { value: 'B', label: 'B - Light Motor Vehicle' },
        { value: 'B1', label: 'B1 - Motor Tricycle' },
        { value: 'A', label: 'A - Motorcycle' },
        { value: 'A1', label: 'A1 - Light Motorcycle' },
        { value: 'C', label: 'C - Heavy Motor Vehicle' },
        { value: 'C1', label: 'C1 - Medium Motor Vehicle' },
        { value: 'CE', label: 'CE - Heavy Vehicle with Trailer' },
        { value: 'D', label: 'D - Heavy Bus' },
        { value: 'DE', label: 'DE - Heavy Bus with Trailer' },
        { value: 'G', label: 'G - Tractor' },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Edit Student
                </h2>
            }
        >
            <Head title={`Edit: ${student.full_name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <GlassCard>
                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Personal Information Section */}
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                                    Personal Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Full Name */}
                                    <div>
                                        <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Full Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="full_name"
                                            value={data.full_name}
                                            onChange={(e) => setData('full_name', e.target.value)}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                            required
                                        />
                                        {errors.full_name && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.full_name}</p>
                                        )}
                                    </div>

                                    {/* NIC */}
                                    <div>
                                        <label htmlFor="nic" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            NIC Number
                                        </label>
                                        <input
                                            type="text"
                                            id="nic"
                                            value={data.nic}
                                            onChange={(e) => setData('nic', e.target.value)}
                                            placeholder="123456789V or 123456789012"
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                        />
                                        {errors.nic && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.nic}</p>
                                        )}
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Phone Number
                                        </label>
                                        <input
                                            type="text"
                                            id="phone"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                        />
                                        {errors.phone && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.phone}</p>
                                        )}
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            value={data.email || ''}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                            placeholder="student@example.com"
                                        />
                                        {errors.email && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
                                        )}
                                    </div>

                                    {/* Date of Birth */}
                                    <div>
                                        <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Date of Birth
                                        </label>
                                        <input
                                            type="date"
                                            id="date_of_birth"
                                            value={data.date_of_birth}
                                            onChange={(e) => setData('date_of_birth', e.target.value)}
                                            max={new Date().toISOString().split('T')[0]}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                        />
                                        {errors.date_of_birth && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.date_of_birth}</p>
                                        )}
                                    </div>

                                    {/* Address */}
                                    <div className="md:col-span-2">
                                        <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Address
                                        </label>
                                        <textarea
                                            id="address"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            rows={3}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                        />
                                        {errors.address && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.address}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Course Information Section */}
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                                    Course Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* License Category */}
                                    <div>
                                        <label htmlFor="license_category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            License Category
                                        </label>
                                        <select
                                            id="license_category"
                                            value={data.license_category}
                                            onChange={(e) => setData('license_category', e.target.value)}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                        >
                                            <option value="">Select Category</option>
                                            {licenseCategories.map((cat) => (
                                                <option key={cat.value} value={cat.value}>
                                                    {cat.label}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.license_category && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.license_category}</p>
                                        )}
                                    </div>

                                    {/* Package Price */}
                                    <div>
                                        <label htmlFor="package_price" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Package Price <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            id="package_price"
                                            value={data.package_price}
                                            onChange={(e) => setData('package_price', e.target.value)}
                                            step="0.01"
                                            min="0"
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                            required
                                        />
                                        {errors.package_price && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.package_price}</p>
                                        )}
                                    </div>

                                    {/* Admission Date */}
                                    <div>
                                        <label htmlFor="admission_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Admission Date
                                        </label>
                                        <input
                                            type="date"
                                            id="admission_date"
                                            value={data.admission_date}
                                            onChange={(e) => setData('admission_date', e.target.value)}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                        />
                                        {errors.admission_date && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.admission_date}</p>
                                        )}
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Status
                                        </label>
                                        <select
                                            id="status"
                                            value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            className="mt-1 block w-full rounded-lg bg-white/10 dark:bg-gray-700/10 border border-white/20 dark:border-gray-600/20 text-gray-900 dark:text-white focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/50 focus:outline-none backdrop-blur-sm"
                                        >
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                            <option value="completed">Completed</option>
                                            <option value="suspended">Suspended</option>
                                        </select>
                                        {errors.status && (
                                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.status}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <a
                                    href={route('students.show', student.id)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white/20 hover:bg-white/30 border border-white/30 rounded-lg transition-all"
                                >
                                    Cancel
                                </a>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                >
                                    {processing && (
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    )}
                                    {processing ? 'Updating...' : 'Update Student'}
                                </button>
                            </div>
                        </form>
                    </GlassCard>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

