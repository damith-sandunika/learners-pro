/**
 * Student Create Page
 * 
 * Form for registering a new student with optional initial payment.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import GlassCard from '@/Components/GlassCard';
import GlassInput from '@/Components/GlassInput';
import GlassSelect from '@/Components/GlassSelect';
import GlassTextarea from '@/Components/GlassTextarea';
import GlassButton from '@/Components/GlassButton';

export default function Create({ branches, licenseCategories = [] }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isSuperAdmin = user?.is_super_admin || false;
    
    const [showInitialPayment, setShowInitialPayment] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        branch_id: '',
        index_number: '',
        medical_report_number: '',
        bc_number: '',
        full_name: '',
        nic: '',
        phone: '',
        email: '',
        address: '',
        date_of_birth: '',
        license_categories: [], // Array of license category IDs
        package_price: '',
        admission_date: '',
        status: 'active',
        password: '', // Required password field
        initial_payment: '',
        initial_payment_date: '',
        initial_payment_remarks: '',
    });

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

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        // Inertia automatically handles File objects in form data
        post(getRoute('students.store'), {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-slate-900">
                    Register New Student
                </h2>
            }
        >
            <Head title="Register Student" />

            <div className="space-y-6">
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Personal Information Section */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                                    Personal Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Index Number */}
                                    <GlassInput
                                        label="Index Number"
                                        name="index_number"
                                        type="text"
                                        value={data.index_number}
                                        onChange={(e) => setData('index_number', e.target.value)}
                                        error={errors.index_number}
                                        required
                                        helpText="Unique identifier for the student (required)"
                                    />

                                    {/* Full Name */}
                                    <GlassInput
                                        label="Full Name"
                                        name="full_name"
                                        type="text"
                                        value={data.full_name}
                                        onChange={(e) => setData('full_name', e.target.value)}
                                        error={errors.full_name}
                                        required
                                    />

                                    {/* NIC */}
                                    <GlassInput
                                        label="NIC Number"
                                        name="nic"
                                        type="text"
                                        value={data.nic}
                                        onChange={(e) => setData('nic', e.target.value)}
                                        placeholder="123456789V or 123456789012"
                                        error={errors.nic}
                                    />

                                    {/* Medical Report Number */}
                                    <GlassInput
                                        label="Medical Report Number"
                                        name="medical_report_number"
                                        type="text"
                                        value={data.medical_report_number}
                                        onChange={(e) => setData('medical_report_number', e.target.value)}
                                        placeholder="Optional"
                                        error={errors.medical_report_number}
                                    />

                                    {/* BC Number */}
                                    <GlassInput
                                        label="BC Number"
                                        name="bc_number"
                                        type="text"
                                        value={data.bc_number}
                                        onChange={(e) => setData('bc_number', e.target.value)}
                                        placeholder="Optional"
                                        error={errors.bc_number}
                                    />

                                    {/* Phone */}
                                    <GlassInput
                                        label="Phone Number"
                                        name="phone"
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        error={errors.phone}
                                    />

                                    {/* Email */}
                                    <GlassInput
                                        label="Email Address"
                                        name="email"
                                        type="email"
                                        value={data.email || ''}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="student@example.com"
                                        error={errors.email}
                                    />

                                    {/* Profile Picture - MANDATORY */}
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-900 mb-2">
                                            Profile Picture <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="file"
                                            name="profile_picture"
                                            accept="image/jpeg,image/jpg,image/png"
                                            required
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
                                            className="w-full px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                        />
                                        <p className="mt-1 text-xs font-medium text-slate-700">
                                            <span className="font-bold text-red-600">Required:</span> JPG, JPEG, PNG. Max size: 2MB
                                        </p>
                                        {errors.profile_picture && (
                                            <p className="mt-1 text-xs font-bold text-red-600">{errors.profile_picture}</p>
                                        )}
                                    </div>

                                    {/* Date of Birth */}
                                    <GlassInput
                                        label="Date of Birth"
                                        name="date_of_birth"
                                        type="date"
                                        value={data.date_of_birth}
                                        onChange={(e) => setData('date_of_birth', e.target.value)}
                                        error={errors.date_of_birth}
                                    />

                                    {/* Address */}
                                    <div className="md:col-span-2">
                                        <GlassTextarea
                                            label="Address"
                                            name="address"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            rows={3}
                                            error={errors.address}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Course Information Section */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                                    Course Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Branch Selection - Only for Super Admins */}
                                    {isSuperAdmin && branches && branches.length > 0 && (
                                        <GlassSelect
                                            label="Branch"
                                            name="branch_id"
                                            value={data.branch_id}
                                            onChange={(e) => setData('branch_id', e.target.value)}
                                            options={[
                                                { value: '', label: 'Select Branch' },
                                                ...branches.map((branch) => ({ value: branch.id, label: branch.name }))
                                            ]}
                                            error={errors.branch_id}
                                            required
                                        />
                                    )}
                                    
                                    {/* License Categories (Multiple Selection) */}
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-900 mb-3">
                                            License Categories <span className="text-red-600">*</span>
                                        </label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-white/30 rounded-lg border border-slate-300">
                                            {licenseCategories && licenseCategories.map((category) => (
                                                <label
                                                    key={category.id}
                                                    className="flex items-center space-x-2 cursor-pointer p-2 rounded-lg hover:bg-white/50 transition-colors"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={data.license_categories.includes(category.id)}
                                                        onChange={(e) => {
                                                            const categories = [...data.license_categories];
                                                            if (e.target.checked) {
                                                                categories.push(category.id);
                                                            } else {
                                                                const index = categories.indexOf(category.id);
                                                                if (index > -1) {
                                                                    categories.splice(index, 1);
                                                                }
                                                            }
                                                            setData('license_categories', categories);
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm font-bold text-slate-900">
                                                        {category.letter} - {category.name}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                        {errors.license_categories && (
                                            <p className="mt-1 text-sm text-red-600">{errors.license_categories}</p>
                                        )}
                                        {data.license_categories.length === 0 && (
                                            <p className="mt-1 text-xs font-semibold text-slate-700">
                                                Select at least one license category
                                            </p>
                                        )}
                                    </div>

                                    {/* Package Price */}
                                    <GlassInput
                                        label="Package Price"
                                        name="package_price"
                                        type="number"
                                        value={data.package_price}
                                        onChange={(e) => setData('package_price', e.target.value)}
                                        step="0.01"
                                        min="0"
                                        error={errors.package_price}
                                        required
                                    />

                                    {/* Admission Date */}
                                    <GlassInput
                                        label="Admission Date"
                                        name="admission_date"
                                        type="date"
                                        value={data.admission_date}
                                        onChange={(e) => setData('admission_date', e.target.value)}
                                        error={errors.admission_date}
                                    />

                                    {/* Status */}
                                    <GlassSelect
                                        label="Status"
                                        name="status"
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        options={[
                                            { value: 'active', label: 'Active' },
                                            { value: 'inactive', label: 'Inactive' },
                                            { value: 'completed', label: 'Completed' },
                                            { value: 'suspended', label: 'Suspended' },
                                        ]}
                                        error={errors.status}
                                    />

                                    {/* Required Password */}
                                    <GlassInput
                                        label="Password"
                                        name="password"
                                        type="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Enter password (minimum 6 characters)"
                                        error={errors.password}
                                        required
                                        helpText="Required: Minimum 6 characters. Used for student login."
                                    />
                                </div>
                            </div>

                            {/* Initial Payment Section */}
                            <div>
                                <div className="flex items-center mb-4">
                                    <input
                                        type="checkbox"
                                        id="show_initial_payment"
                                        checked={showInitialPayment}
                                        onChange={(e) => setShowInitialPayment(e.target.checked)}
                                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500"
                                    />
                                    <label htmlFor="show_initial_payment" className="ml-2 text-sm font-medium text-slate-900">
                                        Record Initial Payment
                                    </label>
                                </div>

                                {showInitialPayment && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-white/10 dark:bg-gray-900/10 backdrop-blur-sm border border-white/20 dark:border-gray-700/20">
                                        {/* Initial Payment Amount */}
                                        <GlassInput
                                            label="Payment Amount"
                                            name="initial_payment"
                                            type="number"
                                            value={data.initial_payment}
                                            onChange={(e) => setData('initial_payment', e.target.value)}
                                            step="0.01"
                                            min="0"
                                            error={errors.initial_payment}
                                        />

                                        {/* Initial Payment Date */}
                                        <GlassInput
                                            label="Payment Date"
                                            name="initial_payment_date"
                                            type="date"
                                            value={data.initial_payment_date}
                                            onChange={(e) => setData('initial_payment_date', e.target.value)}
                                            error={errors.initial_payment_date}
                                        />

                                        {/* Initial Payment Remarks */}
                                        <GlassInput
                                            label="Remarks"
                                            name="initial_payment_remarks"
                                            type="text"
                                            value={data.initial_payment_remarks}
                                            onChange={(e) => setData('initial_payment_remarks', e.target.value)}
                                            placeholder="Initial payment"
                                            error={errors.initial_payment_remarks}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Form Actions */}
                            <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-200">
                                <a
                                    href={getRoute('students.index')}
                                    className="px-4 py-2 text-sm font-medium text-slate-900 bg-white/60 hover:bg-white/70 border border-white/40 rounded-lg transition-all"
                                >
                                    Cancel
                                </a>
                                <GlassButton
                                    type="submit"
                                    variant="primary"
                                    disabled={processing}
                                >
                                    {processing && (
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    )}
                                    {processing ? 'Registering...' : 'Register Student'}
                                </GlassButton>
                            </div>
                        </form>
                    </div>
            </div>
        </AuthenticatedLayout>
    );
}

