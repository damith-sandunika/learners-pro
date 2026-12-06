import { router, useForm } from '@inertiajs/react';
import { X } from 'lucide-react';

export default function AddVehicleModal({ branchId, onClose }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        vehicle_number: '',
        model: '',
        type: 'Manual',
        last_service_date: '',
        is_active: true,
        notes: '',
        branch_id: branchId,
    });

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('vehicles.store'), {
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
                router.reload();
            },
        });
    };

    const inputCls = 'w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent';

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm" onClick={handleClose} />
                <div className="inline-block align-bottom bg-white border border-slate-200 rounded-2xl text-left overflow-hidden shadow-sm transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="px-6 pt-6 pb-4">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold leading-6 text-slate-900">Add New Vehicle</h3>
                                <button type="button" onClick={handleClose} className="text-slate-500 hover:text-slate-700">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="mb-4">
                                <label htmlFor="vehicle_number" className="block text-sm font-medium text-slate-900 mb-2">
                                    Vehicle Number <span className="text-red-600">*</span>
                                </label>
                                <input id="vehicle_number" type="text" value={data.vehicle_number} onChange={(e) => setData('vehicle_number', e.target.value)} className={inputCls} required />
                                {errors.vehicle_number && <p className="mt-1 text-sm text-red-600">{errors.vehicle_number}</p>}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="model" className="block text-sm font-medium text-slate-900 mb-2">
                                    Model <span className="text-red-600">*</span>
                                </label>
                                <input id="model" type="text" value={data.model} onChange={(e) => setData('model', e.target.value)} className={inputCls} required />
                                {errors.model && <p className="mt-1 text-sm text-red-600">{errors.model}</p>}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="type" className="block text-sm font-medium text-slate-900 mb-2">
                                    Type <span className="text-red-600">*</span>
                                </label>
                                <select id="type" value={data.type} onChange={(e) => setData('type', e.target.value)} className={inputCls} required>
                                    <option value="Manual">Manual</option>
                                    <option value="Auto">Auto</option>
                                </select>
                                {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="last_service_date" className="block text-sm font-medium text-slate-900 mb-2">Last Service Date</label>
                                <input id="last_service_date" type="date" value={data.last_service_date} onChange={(e) => setData('last_service_date', e.target.value)} className={inputCls} />
                                {errors.last_service_date && <p className="mt-1 text-sm text-red-600">{errors.last_service_date}</p>}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="notes" className="block text-sm font-medium text-slate-900 mb-2">Notes</label>
                                <textarea id="notes" value={data.notes} onChange={(e) => setData('notes', e.target.value)} rows={3} className={`${inputCls} resize-none`} />
                                {errors.notes && <p className="mt-1 text-sm text-red-600">{errors.notes}</p>}
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-white border-t border-white/40 flex flex-row-reverse space-x-2 space-x-reverse">
                            <button type="submit" disabled={processing} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                {processing ? 'Adding...' : 'Add Vehicle'}
                            </button>
                            <button type="button" onClick={handleClose} className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all border border-white/40">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
