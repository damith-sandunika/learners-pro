/**
 * Vehicle Create Page
 * 
 * Form for adding a new vehicle.
 * 
 * @package Resources\JS\Pages\Vehicles
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { Car, ArrowLeft, Upload, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';

export default function Create({ branches }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isSuperAdmin = user?.is_super_admin || false;
    const [photoPreview, setPhotoPreview] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        branch_id: '',
        vehicle_number: '',
        model: '',
        vehicle_photo: null,
        type: '',
        last_service_date: '',
        license_issued_date: '',
        license_expiry: '',
        insurance_expiry: '',
        emission_test_expiry: '',
        is_active: true,
        notes: '',
    });

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('vehicle_photo', file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('vehicles.store'), {
            preserveScroll: true,
            forceFormData: true, // Required for file uploads
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Add Vehicle" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Add Vehicle</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Add Vehicle</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('vehicles.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Vehicles</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('vehicles.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Vehicles</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <Car className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Vehicle Information</h3>
                            <p className="text-sm text-slate-700">Add a new vehicle</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6" encType="multipart/form-data">
                        {/* Vehicle Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Branch Selection - Only for Super Admins */}
                            {isSuperAdmin && branches && branches.length > 0 && (
                                <div className="md:col-span-2">
                                    <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                                        Branch <span className="text-red-600">*</span>
                                    </label>
                                    <select
                                        id="branch_id"
                                        value={data.branch_id}
                                        onChange={(e) => setData('branch_id', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                        required
                                    >
                                        <option value="" className="bg-white text-slate-900">Select Branch</option>
                                        {branches.map((branch) => (
                                            <option key={branch.id} value={branch.id} className="bg-white text-slate-900">
                                                {branch.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.branch_id && (
                                        <p className="mt-1 text-sm text-red-600">{errors.branch_id}</p>
                                    )}
                                </div>
                            )}

                            {/* Vehicle Number */}
                            <div>
                                <label htmlFor="vehicle_number" className="block text-sm font-bold text-slate-900 mb-2">
                                    Vehicle Number <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="vehicle_number"
                                    value={data.vehicle_number}
                                    onChange={(e) => setData('vehicle_number', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    placeholder="Enter vehicle number"
                                    required
                                />
                                {errors.vehicle_number && (
                                    <p className="mt-1 text-sm text-red-600">{errors.vehicle_number}</p>
                                )}
                            </div>

                            {/* Model */}
                            <div>
                                <label htmlFor="model" className="block text-sm font-bold text-slate-900 mb-2">
                                    Model <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="model"
                                    value={data.model}
                                    onChange={(e) => setData('model', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    placeholder="Enter model"
                                    required
                                />
                                {errors.model && (
                                    <p className="mt-1 text-sm text-red-600">{errors.model}</p>
                                )}
                            </div>

                            {/* Vehicle Photo */}
                            <div className="md:col-span-2">
                                <label htmlFor="vehicle_photo" className="block text-sm font-bold text-slate-900 mb-2">
                                    Vehicle Photo
                                </label>
                                <div className="flex items-center space-x-4">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                                            <label htmlFor="vehicle_photo" className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
                                                {photoPreview ? (
                                                    <img src={photoPreview} alt="Preview" className="h-full w-full object-cover rounded-lg" />
                                                ) : (
                                                    <>
                                                        <Upload className="w-8 h-8 text-slate-500 mb-2" />
                                                        <span className="text-sm text-slate-700 font-medium">Click to upload photo</span>
                                                        <span className="text-xs text-slate-500">PNG, JPG, GIF up to 5MB</span>
                                                    </>
                                                )}
                                                <input
                                                    type="file"
                                                    id="vehicle_photo"
                                                    accept="image/*"
                                                    onChange={handlePhotoChange}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                {errors.vehicle_photo && (
                                    <p className="mt-1 text-sm text-red-600">{errors.vehicle_photo}</p>
                                )}
                            </div>

                            {/* Type */}
                            <div>
                                <label htmlFor="type" className="block text-sm font-bold text-slate-900 mb-2">
                                    Type <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="type"
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    required
                                >
                                    <option value="" className="bg-white text-slate-900">Select Type</option>
                                    <option value="Manual" className="bg-white text-slate-900">Manual</option>
                                    <option value="Auto" className="bg-white text-slate-900">Auto</option>
                                </select>
                                {errors.type && (
                                    <p className="mt-1 text-sm text-red-600">{errors.type}</p>
                                )}
                            </div>

                            {/* Last Service Date */}
                            <div>
                                <label htmlFor="last_service_date" className="block text-sm font-bold text-slate-900 mb-2">
                                    Last Service Date
                                </label>
                                <input
                                    type="date"
                                    id="last_service_date"
                                    value={data.last_service_date}
                                    onChange={(e) => setData('last_service_date', e.target.value)}
                                    max={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                />
                                {errors.last_service_date && (
                                    <p className="mt-1 text-sm text-red-600">{errors.last_service_date}</p>
                                )}
                            </div>

                            {/* License Issued Date */}
                            <div>
                                <label htmlFor="license_issued_date" className="block text-sm font-bold text-slate-900 mb-2">
                                    License Issued Date
                                </label>
                                <input
                                    type="date"
                                    id="license_issued_date"
                                    value={data.license_issued_date}
                                    onChange={(e) => setData('license_issued_date', e.target.value)}
                                    max={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                />
                                {errors.license_issued_date && (
                                    <p className="mt-1 text-sm text-red-600">{errors.license_issued_date}</p>
                                )}
                            </div>

                            {/* License Expiry */}
                            <div>
                                <label htmlFor="license_expiry" className="block text-sm font-bold text-slate-900 mb-2">
                                    License Expiry Date
                                </label>
                                <input
                                    type="date"
                                    id="license_expiry"
                                    value={data.license_expiry}
                                    onChange={(e) => setData('license_expiry', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                />
                                {errors.license_expiry && (
                                    <p className="mt-1 text-sm text-red-600">{errors.license_expiry}</p>
                                )}
                            </div>

                            {/* Insurance Expiry */}
                            <div>
                                <label htmlFor="insurance_expiry" className="block text-sm font-bold text-slate-900 mb-2">
                                    Insurance Expiry Date
                                </label>
                                <input
                                    type="date"
                                    id="insurance_expiry"
                                    value={data.insurance_expiry}
                                    onChange={(e) => setData('insurance_expiry', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                />
                                {errors.insurance_expiry && (
                                    <p className="mt-1 text-sm text-red-600">{errors.insurance_expiry}</p>
                                )}
                            </div>

                            {/* Emission Test Expiry */}
                            <div>
                                <label htmlFor="emission_test_expiry" className="block text-sm font-bold text-slate-900 mb-2">
                                    Emission Test Expiry Date
                                </label>
                                <input
                                    type="date"
                                    id="emission_test_expiry"
                                    value={data.emission_test_expiry}
                                    onChange={(e) => setData('emission_test_expiry', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                />
                                {errors.emission_test_expiry && (
                                    <p className="mt-1 text-sm text-red-600">{errors.emission_test_expiry}</p>
                                )}
                            </div>

                            {/* Is Active */}
                            <div className="md:col-span-2">
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="rounded border-slate-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                    />
                                    <label htmlFor="is_active" className="ml-2 text-sm font-medium text-slate-900">
                                        Vehicle is Active
                                    </label>
                                </div>
                                {errors.is_active && (
                                    <p className="mt-1 text-sm text-red-600">{errors.is_active}</p>
                                )}
                            </div>

                            {/* Notes */}
                            <div className="md:col-span-2">
                                <label htmlFor="notes" className="block text-sm font-bold text-slate-900 mb-2">
                                    Notes
                                </label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all resize-none"
                                    placeholder="Additional notes or remarks..."
                                />
                                {errors.notes && (
                                    <p className="mt-1 text-sm text-red-600">{errors.notes}</p>
                                )}
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link
                                href={route('vehicles.index')}
                                className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Adding...' : 'Add Vehicle'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
