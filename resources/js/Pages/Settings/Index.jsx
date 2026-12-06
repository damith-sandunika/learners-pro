import React, { useRef, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Save, Upload, X } from 'lucide-react';
import { toast } from 'react-toastify';

export default function SettingsIndex({ auth, settings }) {
    const { data, setData, post, processing, errors } = useForm({
        branch_name: settings.branch_name || '',
        phone: settings.phone || '',
        email: settings.email || '',
        address: settings.address || '',
        branch_logo: null,
    });
    
    const [logoPreview, setLogoPreview] = useState(settings.branch_logo || null);
    const fileInputRef = useRef(null);

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('branch_logo', file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearLogo = () => {
        setData('branch_logo', null);
        setLogoPreview(settings.branch_logo || null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const submit = (e) => {
        e.preventDefault();
        
        // Use FormData for file upload
        const formData = new FormData();
        formData.append('branch_name', data.branch_name);
        formData.append('phone', data.phone);
        formData.append('email', data.email);
        formData.append('address', data.address);
        if (data.branch_logo) {
            formData.append('branch_logo', data.branch_logo);
        }
        
        // When using FormData with Inertia post, the method should be POST but Laravel needs it for update
        // We will just use post because our route is a POST route
        post(route('settings.update'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => toast.success('Branch settings updated successfully!'),
        });
    };

    return (
        <AuthenticatedLayout
            pageTitle="Settings"
            pageSubtitle="Configure company profile, contact details & branding logo"
        >
            <Head title="Settings" />

            <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-white border border-slate-200 shadow-xs rounded-xl">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Branch Settings</h2>
                <p className="text-sm text-gray-600 mb-6">Update your branch details and logo. These details will be used on payment receipts.</p>
                
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Branch Identity */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Branch Identity</h3>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Branch Name</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.branch_name}
                                    onChange={e => setData('branch_name', e.target.value)}
                                    placeholder="Sisira Driving Training School"
                                />
                                {errors.branch_name && <p className="mt-1 text-sm text-red-600">{errors.branch_name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Branch Logo</label>
                                <div className="flex flex-col items-start gap-4">
                                    {logoPreview && (
                                        <div className="relative">
                                            <img src={logoPreview} alt="Branch Logo" className="h-32 w-auto object-contain border rounded-md" />
                                            {data.branch_logo && (
                                                <button 
                                                    type="button" 
                                                    onClick={clearLogo}
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                                >
                                                    <X size={14} />
                                                </button>
                                            )}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/jpeg,image/png,image/webp,image/jpg"
                                            onChange={handleLogoChange}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-25 transition ease-in-out duration-150"
                                        >
                                            <Upload className="w-4 h-4 mr-2" />
                                            {logoPreview ? 'Change Logo' : 'Upload Logo'}
                                        </button>
                                    </div>
                                </div>
                                {errors.branch_logo && <p className="mt-1 text-sm text-red-600">{errors.branch_logo}</p>}
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Contact Info</h3>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.phone}
                                    onChange={e => setData('phone', e.target.value)}
                                    placeholder="+94 77 123 4567"
                                />
                                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                                <input
                                    type="email"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                    placeholder="info@sisira.lk"
                                />
                                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Address</label>
                                <textarea
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    rows="3"
                                    value={data.address}
                                    onChange={e => setData('address', e.target.value)}
                                    placeholder="No 123, Main Road, Colombo"
                                />
                                {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-200">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center px-4 py-2 bg-indigo-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 focus:bg-indigo-700 active:bg-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            Save Settings
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
