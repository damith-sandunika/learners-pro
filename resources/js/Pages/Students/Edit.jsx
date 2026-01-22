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
        profile_picture: null, // File upload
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
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold leading-tight text-slate-900">
                        Edit Student
                    </h2>
                    <Link
                        href={route('students.show', student.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-semibold transition-all border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Profile</span>
                    </Link>
                </div>
            }
        >
            <Head title={`Edit: ${student.full_name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6 md:p-8">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Personal Information Section */}
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 mb-6 pb-2 border-b border-slate-300">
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
                                            placeholder="student@example.com"
                                        />
                                        {errors.email && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.email}</p>
                                        )}
                                    </div>

                                    {/* Profile Picture */}
                                    <div className="md:col-span-2">
                                        <label htmlFor="profile_picture" className="block text-sm font-bold text-slate-900 mb-2">
                                            Profile Picture
                                        </label>
                                        {student.profile_picture && (
                                            <div className="mb-3">
                                                <img
                                                    src={`/storage/${student.profile_picture}`}
                                                    alt={student.full_name}
                                                    className="w-24 h-24 rounded-lg object-cover border-2 border-slate-300 shadow-sm"
                                                />
                                                <p className="mt-2 text-xs font-medium text-slate-700">Current profile picture</p>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            id="profile_picture"
                                            name="profile_picture"
                                            accept="image/jpeg,image/jpg,image/png"
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    if (file.size > 2048 * 1024) {
                                                        alert('Profile picture must be less than 2MB.');
                                                        e.target.value = '';
                                                        return;
                                                    }
                                                    setData('profile_picture', file);
                                                }
                                            }}
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                        />
                                        <p className="mt-1 text-xs font-medium text-slate-700">
                                            Allowed: JPG, JPEG, PNG. Max size: 2MB
                                        </p>
                                        {errors.profile_picture && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.profile_picture}</p>
                                        )}
                                    </div>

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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm resize-none placeholder-slate-500"
                                        />
                                        {errors.address && (
                                            <p className="mt-2 text-sm font-semibold text-red-600">{errors.address}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Registration & Training Information Section */}
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 mb-6 pb-2 border-b border-slate-300">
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-lg bg-white/40 border border-slate-300 backdrop-blur-sm">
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                            className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm"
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
                                    className="px-6 py-3 text-sm font-bold text-slate-900 bg-white/60 hover:bg-white/70 border border-slate-300 rounded-xl transition-all shadow-md hover:shadow-lg"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-3 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 border border-transparent rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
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
