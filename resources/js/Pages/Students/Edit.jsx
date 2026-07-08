/**
 * Student Edit Page
 * 
 * Form for editing student information.
 * Light Glass Theme with High-Contrast Dark Text.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';

export default function Edit({ student, licenseCategories = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        full_name: student.full_name || '',
        nic: student.nic || '',
        phone: student.phone || '',
        email: student.email || '',
        address: student.address || '',
        date_of_birth: student.date_of_birth || '',
        license_categories: student.license_categories?.map(cat => cat.id) || [],
        package_price: student.package_price || '',
        admission_date: student.admission_date || '',
        status: student.status || 'active',
        password: '', // Optional password update
        index_number: student.index_number || '',
        medical_report_number: student.medical_report_number || '',
        bc_number: student.bc_number || '',
        training_time_period: student.training_time_period || 0,
    });

    /**
     * Handle form submission
     * Uses POST with _method: 'PATCH' for file upload compatibility
     * Laravel cannot handle multipart/form-data via PUT/PATCH directly
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        // Set _method for method spoofing (required for file uploads)
        // Laravel will treat this POST request as a PATCH request
        setData('_method', 'PATCH');
        // Use POST with method spoofing to handle file uploads
        post(route('students.update', student.id), {
            preserveScroll: true,
            forceFormData: true, // Always use FormData when files are present
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title={`Edit: ${student.full_name}`} />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Edit Student</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Edit Student</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('students.show', student.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-semibold transition-all border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Profile</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('students.show', student.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-semibold transition-all border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Profile</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="py-6">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 md:p-8">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Personal Information Section */}
                            <div>
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-6 pb-2 border-b border-slate-300">
                                    Personal Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Full Name */}
                                    <div>
                                        <label htmlFor="full_name" className="block text-sm font-bold text-slate-900 mb-2">
                                            Full Name <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="full_name"
                                            value={data.full_name}
                                            onChange={(e) => setData('full_name', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
                                            required
                                        />
                                        {errors.full_name && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.full_name}</p>
                                        )}
                                    </div>

                                    {/* NIC */}
                                    <div>
                                        <label htmlFor="nic" className="block text-sm font-bold text-slate-900 mb-2">
                                            NIC Number
                                        </label>
                                        <input
                                            type="text"
                                            id="nic"
                                            value={data.nic}
                                            onChange={(e) => setData('nic', e.target.value)}
                                            placeholder="123456789V or 123456789012"
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
                                        />
                                        {errors.nic && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.nic}</p>
                                        )}
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-bold text-slate-900 mb-2">
                                            Phone Number
                                        </label>
                                        <input
                                            type="text"
                                            id="phone"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
                                        />
                                        {errors.phone && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.phone}</p>
                                        )}
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-bold text-slate-900 mb-2">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            value={data.email || ''}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
                                            placeholder="student@example.com"
                                        />
                                        {errors.email && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.email}</p>
                                        )}
                                    </div>

                                    {/* Removed Profile Picture Field */}

                                    {/* Date of Birth */}
                                    <div>
                                        <label htmlFor="date_of_birth" className="block text-sm font-bold text-slate-900 mb-2">
                                            Date of Birth
                                        </label>
                                        <input
                                            type="date"
                                            id="date_of_birth"
                                            value={data.date_of_birth}
                                            onChange={(e) => setData('date_of_birth', e.target.value)}
                                            max={new Date().toISOString().split('T')[0]}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                        />
                                        {errors.date_of_birth && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.date_of_birth}</p>
                                        )}
                                    </div>

                                    {/* Password (Optional) */}
                                    <div>
                                        <label htmlFor="password" className="block text-sm font-bold text-slate-900 mb-2">
                                            Password (Leave blank to keep current)
                                        </label>
                                        <input
                                            type="password"
                                            id="password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
                                            placeholder="New password (optional)"
                                        />
                                        {errors.password && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.password}</p>
                                        )}
                                        <p className="mt-1 text-xs font-semibold text-slate-700">Leave blank to keep current password</p>
                                    </div>

                                    {/* Address */}
                                    <div className="md:col-span-2">
                                        <label htmlFor="address" className="block text-sm font-bold text-slate-900 mb-2">
                                            Address
                                        </label>
                                        <textarea
                                            id="address"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            rows={3}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm resize-none placeholder-slate-500"
                                        />
                                        {errors.address && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.address}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Registration & Training Information Section */}
                            <div>
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-6 pb-2 border-b border-slate-300">
                                    Registration & Training Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Index Number */}
                                    <div>
                                        <label htmlFor="index_number" className="block text-sm font-bold text-slate-900 mb-2">
                                            Index Number
                                        </label>
                                        <input
                                            type="text"
                                            id="index_number"
                                            value={data.index_number}
                                            onChange={(e) => setData('index_number', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                            placeholder="Auto-generated or manual"
                                        />
                                        {errors.index_number && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.index_number}</p>
                                        )}
                                    </div>

                                    {/* Medical Report Number */}
                                    <div>
                                        <label htmlFor="medical_report_number" className="block text-sm font-bold text-slate-900 mb-2">
                                            Medical Report Number
                                        </label>
                                        <input
                                            type="text"
                                            id="medical_report_number"
                                            value={data.medical_report_number}
                                            onChange={(e) => setData('medical_report_number', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                            placeholder="Medical report reference number"
                                        />
                                        {errors.medical_report_number && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.medical_report_number}</p>
                                        )}
                                    </div>

                                    {/* BC Number */}
                                    <div>
                                        <label htmlFor="bc_number" className="block text-sm font-bold text-slate-900 mb-2">
                                            BC Number
                                        </label>
                                        <input
                                            type="text"
                                            id="bc_number"
                                            value={data.bc_number}
                                            onChange={(e) => setData('bc_number', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                            placeholder="Birth Certificate number"
                                        />
                                        {errors.bc_number && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.bc_number}</p>
                                        )}
                                    </div>

                                    {/* Training Time Period */}
                                    <div>
                                        <label htmlFor="training_time_period" className="block text-sm font-bold text-slate-900 mb-2">
                                            Training Time Period (Days)
                                        </label>
                                        <input
                                            type="number"
                                            id="training_time_period"
                                            value={data.training_time_period}
                                            onChange={(e) => setData('training_time_period', parseInt(e.target.value) || 0)}
                                            min="0"
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                            placeholder="Number of training days"
                                        />
                                        {errors.training_time_period && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.training_time_period}</p>
                                        )}
                                        <p className="mt-1 text-xs font-semibold text-slate-700">
                                            Required before scheduling trial date.
                                        </p>
                                    </div>

                                    {/* License Categories - Multi-select */}
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            License Categories
                                        </label>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-lg bg-white border border-slate-300 backdrop-blur-sm">
                                            {licenseCategories.map((category) => (
                                                <div key={category.id} className="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        id={`category-${category.id}`}
                                                        checked={data.license_categories.includes(category.id)}
                                                        onChange={(e) => {
                                                            const categoryId = category.id;
                                                            if (e.target.checked) {
                                                                setData('license_categories', [...data.license_categories, categoryId]);
                                                            } else {
                                                                setData('license_categories', data.license_categories.filter(id => id !== categoryId));
                                                            }
                                                        }}
                                                        className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                                    />
                                                    <label htmlFor={`category-${category.id}`} className="ml-2 text-sm font-medium text-slate-900 cursor-pointer">
                                                        {category.letter} - {category.name}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                        {errors.license_categories && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.license_categories}</p>
                                        )}
                                    </div>

                                    {/* Package Price */}
                                    <div>
                                        <label htmlFor="package_price" className="block text-sm font-bold text-slate-900 mb-2">
                                            Package Price <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            id="package_price"
                                            value={data.package_price}
                                            onChange={(e) => setData('package_price', e.target.value)}
                                            step="0.01"
                                            min="0"
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                            required
                                        />
                                        {errors.package_price && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.package_price}</p>
                                        )}
                                    </div>

                                    {/* Admission Date */}
                                    <div>
                                        <label htmlFor="admission_date" className="block text-sm font-bold text-slate-900 mb-2">
                                            Admission Date
                                        </label>
                                        <input
                                            type="date"
                                            id="admission_date"
                                            value={data.admission_date}
                                            onChange={(e) => setData('admission_date', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                        />
                                        {errors.admission_date && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.admission_date}</p>
                                        )}
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <label htmlFor="status" className="block text-sm font-bold text-slate-900 mb-2">
                                            Status
                                        </label>
                                        <select
                                            id="status"
                                            value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
                                        >
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                            <option value="completed">Completed</option>
                                            <option value="suspended">Suspended</option>
                                        </select>
                                        {errors.status && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.status}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-300">
                                <Link
                                    href={route('students.show', student.id)}
                                    className="px-6 py-3 text-sm font-bold text-slate-900 bg-white/60 hover:bg-white/70 border border-slate-300 rounded-xl transition-all shadow-md hover:shadow-sm"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 border border-transparent rounded-xl transition-all shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                                >
                                    {processing ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Updating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5" />
                                            <span>Update Student</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
