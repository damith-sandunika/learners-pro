/**
 * Create Notification Modal
 * 
 * Modal for Super Admin to create global notifications.
 * Perfectly centered with glassmorphism design.
 * 
 * @package Resources\JS\Components
 */

import { useState, useEffect } from 'react';
import { useForm, router } from '@inertiajs/react';
import { X, Bell, Send } from 'lucide-react';

export default function CreateNotificationModal({ isOpen, onClose }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        message: '',
        target_roles: ['All'],
    });

    const availableRoles = [
        { value: 'All', label: 'All' },
        { value: 'Staff', label: 'Staff' },
        { value: 'Super Admin', label: 'Super Admin' },
        { value: 'Branch Manager', label: 'Branch Manager' },
        { value: 'Instructor', label: 'Instructor' },
        { value: 'Receptionist', label: 'Receptionist' },
        { value: 'Students', label: 'Students' },
    ];

    // Handle ESC key to close
    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                handleClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const handleRoleToggle = (roleValue) => {
        if (roleValue === 'All') {
            // If "All" is clicked, toggle it and clear others
            setData('target_roles', data.target_roles.includes('All') ? [] : ['All']);
        } else {
            // Remove "All" if any specific role is selected
            let newRoles = data.target_roles.filter(r => r !== 'All');
            
            if (newRoles.includes(roleValue)) {
                // Remove role
                newRoles = newRoles.filter(r => r !== roleValue);
            } else {
                // Add role
                newRoles.push(roleValue);
            }
            
            // If no roles selected, default to All
            setData('target_roles', newRoles.length > 0 ? newRoles : ['All']);
        }
    };

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!data.target_roles || data.target_roles.length === 0) {
            return;
        }
        
        post(route('notifications.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                handleClose();
                router.reload({ only: ['latestNotifications'] });
            },
        });
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    return (
        <>
            {/* Backdrop Overlay */}
            <div 
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9998] transition-opacity"
                onClick={handleClose}
            />

            {/* Modal Container - Perfectly Centered */}
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
                {/* Glassmorphism Card */}
                <div 
                    className="relative bg-white/70 backdrop-blur-3xl border border-white/40 rounded-[2rem] shadow-2xl w-full max-w-md p-8 animate-in fade-in zoom-in duration-200"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={processing}
                        className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed z-10"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5 text-slate-900" />
                    </button>

                    {/* Header */}
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                            <Bell className="w-6 h-6 text-indigo-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Create Notification</h2>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title Input */}
                        <div>
                            <label htmlFor="title" className="text-slate-900 font-semibold mb-2 block">
                                Title
                            </label>
                            <input
                                type="text"
                                id="title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                                placeholder="Enter notification title"
                                required
                                disabled={processing}
                            />
                            {errors.title && (
                                <p className="mt-2 text-sm text-red-600 font-semibold">{errors.title}</p>
                            )}
                        </div>

                        {/* Message Textarea */}
                        <div>
                            <label htmlFor="message" className="text-slate-900 font-semibold mb-2 block">
                                Message
                            </label>
                            <textarea
                                id="message"
                                value={data.message}
                                onChange={(e) => setData('message', e.target.value)}
                                rows="5"
                                className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all resize-none"
                                placeholder="Enter notification message"
                                required
                                disabled={processing}
                            />
                            {errors.message && (
                                <p className="mt-2 text-sm text-red-600 font-semibold">{errors.message}</p>
                            )}
                        </div>

                        {/* Target Roles - Multi-Select with Checkboxes */}
                        <div>
                            <label className="text-slate-900 font-semibold mb-3 block">
                                Target Audience (Select Multiple)
                            </label>
                            <div className="space-y-2 p-4 bg-white/40 border border-slate-300 rounded-xl">
                                {availableRoles.map((role) => (
                                    <label
                                        key={role.value}
                                        className="flex items-center space-x-3 cursor-pointer hover:bg-white/30 p-2 rounded-lg transition-all"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={data.target_roles.includes(role.value)}
                                            onChange={() => handleRoleToggle(role.value)}
                                            disabled={processing}
                                            className="w-5 h-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 focus:ring-2 cursor-pointer"
                                        />
                                        <span className="text-slate-900 font-semibold">{role.label}</span>
                                    </label>
                                ))}
                            </div>
                            {errors.target_roles && (
                                <p className="mt-2 text-sm text-red-600 font-semibold">{errors.target_roles}</p>
                            )}
                            {data.target_roles.length === 0 && (
                                <p className="mt-2 text-sm text-red-600 font-semibold">At least one target role must be selected.</p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-300">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={processing}
                                className="px-6 py-3 bg-white/60 hover:bg-white/70 text-slate-900 font-bold rounded-xl transition-all border border-slate-300 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={processing || data.target_roles.length === 0}
                                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                            >
                                <Send className="w-5 h-5" />
                                <span>{processing ? 'Sending...' : 'Send Notification'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
