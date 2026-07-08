/**
 * User Edit Page (Staff Management)
 * 
 * Form for editing an existing staff member.
 * 
 * @package Resources\JS\Pages\Users
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { User, ArrowLeft, Building2 } from 'lucide-react';

export default function Edit({ user, branches }) {
    const { data, setData, post, processing, errors } = useForm({
        name: user.name || '',
        email: user.email || '',
        password: '',
        password_confirmation: '',
        branch_id: user.branch_id ?? '',
        role: user.role || 'instructor',
        experience: user.experience || '',
        bio: user.bio || '',
        profile_photo: null,
    });

    /**
     * Submit with forceFormData so the profile photo is sent; omit empty password so Laravel validation passes.
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!data.password?.trim()) {
            setData('password', undefined);
            setData('password_confirmation', undefined);
            setTimeout(() => {
                post(route('users.update', user.id), {
                    preserveScroll: true,
                    forceFormData: true,
                    _method: 'PUT',
                });
            }, 0);
        } else {
            post(route('users.update', user.id), {
                preserveScroll: true,
                forceFormData: true,
                _method: 'PUT',
            });
        }
    };

    /**
     * Available roles - Must match backend validation exactly
     */
    const roles = [
        { value: 'super_admin', label: 'Super Admin' },
        { value: 'branch_manager', label: 'Branch Manager' },
        { value: 'instructor', label: 'Instructor' },
        { value: 'receptionist', label: 'Receptionist' },
    ];

    return (
        <AuthenticatedLayout
            
        >
            <Head title={`Edit Staff: ${user.name}`} />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Edit Staff Member</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Edit Staff Member</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('users.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Staff</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('users.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Staff</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Staff Information</h3>
                            <p className="text-sm text-slate-700">Update staff member details</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Personal Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Name */}
                            <div>
                                <label htmlFor="name" className="block text-sm font-bold text-slate-900 mb-2">
                                    Full Name <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    placeholder="Enter full name"
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-bold text-slate-900 mb-2">
                                    Email Address <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    placeholder="user@example.com"
                                    required
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                )}
                            </div>

                            {/* Password */}
                            <div>
                                <label htmlFor="password" className="block text-sm font-bold text-slate-900 mb-2">
                                    Password (Leave blank to keep current)
                                </label>
                                <input
                                    type="password"
                                    id="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    placeholder="Enter new password (min 8 characters)"
                                />
                                {errors.password && (
                                    <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                )}
                            </div>

                            {/* Password Confirmation */}
                            <div>
                                <label htmlFor="password_confirmation" className="block text-sm font-bold text-slate-900 mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    id="password_confirmation"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    placeholder="Confirm new password"
                                />
                                {errors.password_confirmation && (
                                    <p className="mt-1 text-sm text-red-600">{errors.password_confirmation}</p>
                                )}
                            </div>

                            {/* Role */}
                            <div>
                                <label htmlFor="role" className="block text-sm font-bold text-slate-900 mb-2">
                                    Role <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="role"
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    required
                                >
                                    {roles.map((role) => (
                                        <option key={role.value} value={role.value} className="bg-white text-slate-900">
                                            {role.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && (
                                    <p className="mt-1 text-sm text-red-600">{errors.role}</p>
                                )}
                            </div>

                            {/* Branch */}
                            {branches && branches.length > 0 && (
                                <div>
                                    <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                                        <Building2 className="w-4 h-4 inline mr-2" />
                                        Branch
                                    </label>
                                    <select
                                        id="branch_id"
                                        value={data.branch_id}
                                        onChange={(e) => setData('branch_id', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    >
                                        <option value="" className="bg-white text-slate-900">Select Branch (Optional)</option>
                                        {branches.map((branch) => (
                                            <option key={branch.id} value={branch.id} className="bg-white text-slate-900">
                                                {branch.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.branch_id && (
                                        <p className="mt-1 text-sm text-red-600">{errors.branch_id}</p>
                                    )}
                                    <p className="mt-1 text-xs text-slate-600">
                                        Leave empty for Super Admin or select a branch for staff members.
                                    </p>
                                </div>
                            )}

                            {/* Profile Photo */}
                            <div>
                                <label htmlFor="profile_photo" className="block text-sm font-bold text-slate-900 mb-2">
                                    Profile Photo
                                </label>
                                {user.profile_photo_path && (
                                    <p className="text-sm text-slate-600 mb-2">Current photo is set. Upload a new file to replace.</p>
                                )}
                                <input
                                    type="file"
                                    id="profile_photo"
                                    accept="image/*"
                                    onChange={(e) => setData('profile_photo', e.target.files?.[0] ?? null)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                                />
                                {errors.profile_photo && (
                                    <p className="mt-1 text-sm text-red-600">{errors.profile_photo}</p>
                                )}
                            </div>

                            {/* Experience */}
                            <div>
                                <label htmlFor="experience" className="block text-sm font-bold text-slate-900 mb-2">
                                    Experience
                                </label>
                                <input
                                    type="text"
                                    id="experience"
                                    value={data.experience}
                                    onChange={(e) => setData('experience', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                                    placeholder="e.g. 10+ years"
                                />
                                {errors.experience && (
                                    <p className="mt-1 text-sm text-red-600">{errors.experience}</p>
                                )}
                            </div>

                            {/* Bio */}
                            <div className="md:col-span-2">
                                <label htmlFor="bio" className="block text-sm font-bold text-slate-900 mb-2">
                                    Short Bio
                                </label>
                                <textarea
                                    id="bio"
                                    value={data.bio}
                                    onChange={(e) => setData('bio', e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none"
                                    placeholder="Brief description for team display"
                                />
                                {errors.bio && (
                                    <p className="mt-1 text-sm text-red-600">{errors.bio}</p>
                                )}
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link
                                href={route('users.index')}
                                className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Updating...' : 'Update Staff Member'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

