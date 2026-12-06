import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useForm, router } from '@inertiajs/react';
import { X, Bell, Send } from 'lucide-react';
import NotificationFormFields from '@/Components/Notifications/NotificationFormFields';

export default function CreateNotificationModal({ isOpen, onClose }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        message: '',
        target_roles: ['All'],
    });

    const handleClose = () => {
        reset();
        onClose();
    };

    useEffect(() => {
        if (!isOpen) {
            document.body.style.overflow = 'unset';
            return;
        }
        const handleEscape = (e) => {
            if (e.key === 'Escape') handleClose();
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
            setData('target_roles', data.target_roles.includes('All') ? [] : ['All']);
            return;
        }
        let newRoles = data.target_roles.filter(r => r !== 'All');
        newRoles = newRoles.includes(roleValue)
            ? newRoles.filter(r => r !== roleValue)
            : [...newRoles, roleValue];
        setData('target_roles', newRoles.length > 0 ? newRoles : ['All']);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!data.target_roles?.length) return;
        post(route('notifications.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                handleClose();
                router.reload({ only: ['latestNotifications'] });
            },
        });
    };

    if (!isOpen) return null;

    const modalContent = (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-md p-4"
            onClick={handleClose}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
        >
            <div
                className="relative bg-white/70 backdrop-blur-2xl rounded-[2rem] shadow-2xl w-full max-w-md border border-white/40 p-8 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto flex flex-col"
                onClick={(e) => e.stopPropagation()}
                style={{ position: 'relative', zIndex: 10000 }}
            >
                <button
                    type="button"
                    onClick={handleClose}
                    disabled={processing}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed z-10"
                    aria-label="Close"
                >
                    <X className="w-5 h-5 text-slate-900" />
                </button>

                <div className="flex items-center space-x-3 mb-6 pr-8">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                        <Bell className="w-6 h-6 text-indigo-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Create Notification</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 flex-1 flex flex-col">
                    <NotificationFormFields
                        data={data}
                        setData={setData}
                        errors={errors}
                        processing={processing}
                        onRoleToggle={handleRoleToggle}
                    />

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
    );

    return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
}
