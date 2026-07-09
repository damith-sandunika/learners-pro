/**
 * Branch Edit Page
 * 
 * Form for editing an existing branch.
 * Only accessible to super admins.
 * 
 * @package Resources\JS\Pages\Branches
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { Building2, ArrowLeft } from 'lucide-react';

export default function Edit({ branch }) {
    const { data, setData, post, processing, errors } = useForm({
        name: branch.name || '',
        address: branch.address || '',
        phone: branch.phone || '',
        email: branch.email || '',
        map_url: branch.map_url || '',
        latitude: branch.latitude || '',
        longitude: branch.longitude || '',
        image: null,
        _method: 'PUT',
    });

    /**
     * Submit with forceFormData so the file is sent as multipart; _method=PUT for Laravel method spoofing.
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('branches.update', branch.id), {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title={`Edit Branch: ${branch.name}`} />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Edit Branch</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Edit Branch</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('branches.show', branch.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Branch</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('branches.show', branch.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Branch</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center space-x-4 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                                <Building2 className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Branch Information</h3>
                                <p className="text-sm text-slate-700">Update the details for this branch</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Branch Name */}
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-slate-900 mb-2">
                                    Branch Name <span className="text-red-600">*</span>
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="Enter branch name"
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                )}
                            </div>

                            {/* Address */}
                            <div>
                                <label htmlFor="address" className="block text-sm font-medium text-slate-900 mb-2">
                                    Address
                                </label>
                                <textarea
                                    id="address"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                                    placeholder="Enter branch address"
                                />
                                {errors.address && (
                                    <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-slate-900 mb-2">
                                    Phone Number
                                </label>
                                <input
                                    id="phone"
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="Enter phone number"
                                />
                                {errors.phone && (
                                    <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-slate-900 mb-2">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="Enter email address"
                                />
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                )}
                            </div>

                            {/* Map URL */}
                            <div>
                                <label htmlFor="map_url" className="block text-sm font-medium text-slate-900 mb-2">
                                    Map / Directions URL
                                </label>
                                <input
                                    id="map_url"
                                    type="url"
                                    value={data.map_url}
                                    onChange={(e) => setData('map_url', e.target.value)}
                                    className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="https://maps.google.com/..."
                                />
                                {errors.map_url && (
                                    <p className="mt-1 text-sm text-red-600">{errors.map_url}</p>
                                )}
                            </div>

                            {/* Coordinates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="latitude" className="block text-sm font-medium text-slate-900 mb-2">
                                        Latitude
                                    </label>
                                    <input
                                        id="latitude"
                                        type="number"
                                        step="any"
                                        value={data.latitude}
                                        onChange={(e) => setData('latitude', e.target.value)}
                                        className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="e.g. 6.9271"
                                    />
                                    {errors.latitude && (
                                        <p className="mt-1 text-sm text-red-600">{errors.latitude}</p>
                                    )}
                                </div>
                                <div>
                                    <label htmlFor="longitude" className="block text-sm font-medium text-slate-900 mb-2">
                                        Longitude
                                    </label>
                                    <input
                                        id="longitude"
                                        type="number"
                                        step="any"
                                        value={data.longitude}
                                        onChange={(e) => setData('longitude', e.target.value)}
                                        className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="e.g. 79.8612"
                                    />
                                    {errors.longitude && (
                                        <p className="mt-1 text-sm text-red-600">{errors.longitude}</p>
                                    )}
                                </div>
                            </div>
                            <p className="-mt-4 text-xs text-slate-400">💡 Google Maps open කරලා branch location එකේ right-click කරලා coordinates copy කරගන්න.</p>

                            {/* Branch Image */}
                            <div>
                                <label htmlFor="image" className="block text-sm font-medium text-slate-900 mb-2">
                                    Branch Image
                                </label>
                                {branch.image && (
                                    <div className="mb-4">
                                        <p className="text-sm text-slate-600 mb-3">Current image:</p>
                                        <div className="relative w-48 h-32 rounded-xl overflow-hidden border-2 border-slate-200 shadow-sm">
                                            <img 
                                                src={branch.image} 
                                                className="w-full h-full object-cover" 
                                                alt="Current branch image" 
                                                onError={(e) => { e.target.style.display = 'none'; }}
                                            />
                                        </div>
                                        <p className="text-xs text-slate-500 mt-2 italic">Upload a new file to replace the current image.</p>
                                    </div>
                                )}
                                <input
                                    id="image"
                                    type="file"
                                    accept="image/*"
                                    className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    onChange={(e) => setData('image', e.target.files?.[0] ?? null)}
                                />
                                {errors.image && (
                                    <p className="mt-1 text-sm text-red-600">{errors.image}</p>
                                )}
                            </div>

                            {/* Form Actions */}
                            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                                <Link
                                    href={route('branches.show', branch.id)}
                                    className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Updating...' : 'Update Branch'}
                                </button>
                            </div>
                        </form>
                    </div>
            </div>
        </AuthenticatedLayout>
    );
}

