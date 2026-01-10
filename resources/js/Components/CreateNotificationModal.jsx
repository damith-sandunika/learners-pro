/**
 * Create Notification Modal
 * 
 * Modal for Super Admin to create global notifications.
 * Uses React Portal to ensure proper positioning and prevent parent container interference.
 * Perfectly centered with glassmorphism design.
 * 
 * @package Resources\JS\Components
 */

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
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

    // Handle ESC key to close and prevent body scroll
    useEffect(() => {
        if (!isOpen) {
            document.body.style.overflow = 'unset';
            return;
        }

        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                handleClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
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

    // Use React Portal to render modal at document body level
    // This prevents parent container CSS (transform, overflow, etc.) from affecting positioning
    const modalContent = (
        <>
            {/* Fixed Centered Overlay - Backdrop */}
            <div 
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-md p-4"
                onClick={handleClose}
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
            >
                {/* Inner Glass Container - All Content Inside */}
                <div 
                    className="relative bg-white/70 backdrop-blur-2xl rounded-[2rem] shadow-2xl w-full max-w-md border border-white/40 p-8 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                    style={{ position: 'relative', zIndex: 10000 }}
                >
                    {/* Close Button - Inside Container */}
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={processing}
                        className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed z-10"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5 text-slate-900" />
                    </button>

                    {/* Header - Inside Container */}
                    <div className="flex items-center space-x-3 mb-6 pr-8">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                            <Bell className="w-6 h-6 text-indigo-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">Create Notification</h2>
                    </div>

                    {/* Form - Inside Container */}
                    <form onSubmit={handleSubmit} className="space-y-6 flex-1 flex flex-col">
                        {/* Title Input */}
                        <div>
                            <label htmlFor="title" className="block text-slate-900 font-semibold mb-2">
                                Title
                            </label>
                            <input
                                type="text"
                                id="title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder-slate-500"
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
                            <label htmlFor="message" className="block text-slate-900 font-semibold mb-2">
                                Message
                            </label>
                            <textarea
                                id="message"
                                value={data.message}
                                onChange={(e) => setData('message', e.target.value)}
                                rows="5"
                                className="w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all resize-none placeholder-slate-500"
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
                            <label className="block text-slate-900 font-semibold mb-3">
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

                        {/* Action Buttons - Inside Container - Sticky at Bottom */}
                        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-300 mt-auto sticky bottom-0 bg-white/70 backdrop-blur-sm pb-2">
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

    // Render modal using React Portal to document.body
    // This ensures it's not affected by parent container CSS
    return createPortal(modalContent, document.body);
}
