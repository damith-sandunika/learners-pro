/**
 * Delete Confirmation Modal
 * 
 * Modal for confirming deletion of records (students, etc.)
 * 
 * @package Resources\JS\Components
 */

import { X, AlertTriangle, Trash2 } from 'lucide-react';

export default function DeleteConfirmationModal({ isOpen, onClose, onConfirm, title, message, itemName, processing }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-red-300 shadow-xl max-w-md w-full mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-red-200 bg-red-50/50 backdrop-blur-xl rounded-t-2xl">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">{title || 'Confirm Deletion'}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        disabled={processing}
                        className="p-2 rounded-lg hover:bg-white/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <X className="w-5 h-5 text-slate-900" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <p className="text-base text-slate-900 mb-2">
                        {message || `Are you sure you want to delete this ${itemName || 'item'}?`}
                    </p>
                    <p className="text-sm text-red-600 font-semibold">
                        This action cannot be undone. All associated data will be permanently deleted.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-4 p-6 border-t border-red-200 bg-red-50/30 backdrop-blur-xl rounded-b-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-bold transition-all border border-white/40 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                        <Trash2 className="w-4 h-4" />
                        <span>{processing ? 'Deleting...' : 'Delete'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

