import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Save } from 'lucide-react';
import { toast } from 'react-toastify';

export default function SettingsIndex({ auth, settings }) {
    const { data, setData, post, processing, errors } = useForm({
        phone: settings.phone || '',
        email: settings.email || '',
        address: settings.address || '',
        open_time: settings.open_time || '',
        close_time: settings.close_time || '',
        whatsapp: settings.whatsapp || '',
        facebook: settings.facebook || '',
        instagram: settings.instagram || '',
        tiktok: settings.tiktok || '',
        google_site_verification: settings.google_site_verification || '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('settings.update'), {
            preserveScroll: true,
            onSuccess: () => toast.success('Settings updated successfully!'),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="System Settings" />

            <div className="max-w-4xl mx-auto p-4 sm:p-8 bg-white shadow sm:rounded-lg mt-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Website Settings</h2>
                
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Opening Time</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                        value={data.open_time}
                                        onChange={e => setData('open_time', e.target.value)}
                                        placeholder="8:00 AM"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Closing Time</label>
                                    <input
                                        type="text"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                        value={data.close_time}
                                        onChange={e => setData('close_time', e.target.value)}
                                        placeholder="6:00 PM"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Social Media & WhatsApp</h3>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700">WhatsApp Number</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.whatsapp}
                                    onChange={e => setData('whatsapp', e.target.value)}
                                    placeholder="+94771234567"
                                />
                                <p className="mt-1 text-xs text-gray-500">Include country code without '+' for direct API link (e.g., 94771234567). Used for the floating chat button.</p>
                                {errors.whatsapp && <p className="mt-1 text-sm text-red-600">{errors.whatsapp}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Facebook Link</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.facebook}
                                    onChange={e => setData('facebook', e.target.value)}
                                    placeholder="https://facebook.com/yourpage"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Instagram Link</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.instagram}
                                    onChange={e => setData('instagram', e.target.value)}
                                    placeholder="https://instagram.com/yourpage"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">TikTok Link</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    value={data.tiktok}
                                    onChange={e => setData('tiktok', e.target.value)}
                                    placeholder="https://tiktok.com/@yourpage"
                                />
                            </div>
                        </div>
                    </div>

                    {/* SEO Settings */}
                    <div className="space-y-4 pt-6 border-t border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 border-b pb-2">SEO & Search Console</h3>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Google Site Verification Code</label>
                            <input
                                type="text"
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                value={data.google_site_verification}
                                onChange={e => setData('google_site_verification', e.target.value)}
                                placeholder="e.g. abcdefghijklmnopqrstuvwxyz"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Enter the content value from the Google Search Console meta tag (e.g. if the tag is &lt;meta name="google-site-verification" content="XYZ" /&gt;, enter just XYZ).
                            </p>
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
