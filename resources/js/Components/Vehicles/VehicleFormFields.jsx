export default function VehicleFormFields({ data, setData, errors, isSaasAdmin = false, branches = [], showComplianceFields = true }) {
    const fieldCls = 'w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all';
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isSaasAdmin && branches && branches.length > 0 && (
                <div className="md:col-span-2">
                    <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                        Branch <span className="text-red-600">*</span>
                    </label>
                    <select id="branch_id" value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)} className={fieldCls} required>
                        <option value="" className="bg-white text-slate-900">Select Branch</option>
                        {branches.map((branch) => (
                            <option key={branch.id} value={branch.id} className="bg-white text-slate-900">{branch.name}</option>
                        ))}
                    </select>
                    {errors.branch_id && <p className="mt-1 text-sm text-red-600">{errors.branch_id}</p>}
                </div>
            )}

            <div>
                <label htmlFor="vehicle_number" className="block text-sm font-bold text-slate-900 mb-2">
                    Vehicle Number <span className="text-red-600">*</span>
                </label>
                <input id="vehicle_number" type="text" value={data.vehicle_number} onChange={(e) => setData('vehicle_number', e.target.value)} className={fieldCls} placeholder="Enter vehicle number" required />
                {errors.vehicle_number && <p className="mt-1 text-sm text-red-600">{errors.vehicle_number}</p>}
            </div>

            <div>
                <label htmlFor="model" className="block text-sm font-bold text-slate-900 mb-2">
                    Model <span className="text-red-600">*</span>
                </label>
                <input id="model" type="text" value={data.model} onChange={(e) => setData('model', e.target.value)} className={fieldCls} placeholder="Enter model" required />
                {errors.model && <p className="mt-1 text-sm text-red-600">{errors.model}</p>}
            </div>

            <div>
                <label htmlFor="type" className="block text-sm font-bold text-slate-900 mb-2">
                    Type <span className="text-red-600">*</span>
                </label>
                <select id="type" value={data.type} onChange={(e) => setData('type', e.target.value)} className={fieldCls} required>
                    <option value="" className="bg-white text-slate-900">Select Type</option>
                    <option value="Manual" className="bg-white text-slate-900">Manual</option>
                    <option value="Auto" className="bg-white text-slate-900">Auto</option>
                </select>
                {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
            </div>

            {showComplianceFields && (
                <>
                    <div>
                        <label htmlFor="last_service_date" className="block text-sm font-bold text-slate-900 mb-2">Last Service Date</label>
                        <input id="last_service_date" type="date" value={data.last_service_date} onChange={(e) => setData('last_service_date', e.target.value)} max={today} className={fieldCls} />
                        {errors.last_service_date && <p className="mt-1 text-sm text-red-600">{errors.last_service_date}</p>}
                    </div>

                    <div>
                        <label htmlFor="license_issued_date" className="block text-sm font-bold text-slate-900 mb-2">License Issued Date</label>
                        <input id="license_issued_date" type="date" value={data.license_issued_date} onChange={(e) => setData('license_issued_date', e.target.value)} max={today} className={fieldCls} />
                        {errors.license_issued_date && <p className="mt-1 text-sm text-red-600">{errors.license_issued_date}</p>}
                    </div>

                    <div>
                        <label htmlFor="license_expiry" className="block text-sm font-bold text-slate-900 mb-2">License Expiry Date</label>
                        <input id="license_expiry" type="date" value={data.license_expiry} onChange={(e) => setData('license_expiry', e.target.value)} className={fieldCls} />
                        {errors.license_expiry && <p className="mt-1 text-sm text-red-600">{errors.license_expiry}</p>}
                    </div>

                    <div>
                        <label htmlFor="insurance_expiry" className="block text-sm font-bold text-slate-900 mb-2">Insurance Expiry Date</label>
                        <input id="insurance_expiry" type="date" value={data.insurance_expiry} onChange={(e) => setData('insurance_expiry', e.target.value)} className={fieldCls} />
                        {errors.insurance_expiry && <p className="mt-1 text-sm text-red-600">{errors.insurance_expiry}</p>}
                    </div>

                    <div>
                        <label htmlFor="emission_test_expiry" className="block text-sm font-bold text-slate-900 mb-2">Emission Test Expiry Date</label>
                        <input id="emission_test_expiry" type="date" value={data.emission_test_expiry} onChange={(e) => setData('emission_test_expiry', e.target.value)} className={fieldCls} />
                        {errors.emission_test_expiry && <p className="mt-1 text-sm text-red-600">{errors.emission_test_expiry}</p>}
                    </div>
                </>
            )}

            <div className="md:col-span-2">
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="is_active"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                    />
                    <label htmlFor="is_active" className="ml-2 text-sm font-bold text-slate-900">Vehicle is Active</label>
                </div>
                {errors.is_active && <p className="mt-1 text-sm text-red-600">{errors.is_active}</p>}
            </div>

            <div className="md:col-span-2">
                <label htmlFor="notes" className="block text-sm font-bold text-slate-900 mb-2">Notes</label>
                <textarea id="notes" value={data.notes} onChange={(e) => setData('notes', e.target.value)} rows={3} className={`${fieldCls} resize-none`} placeholder="Additional notes or remarks..." />
                {errors.notes && <p className="mt-1 text-sm text-red-600">{errors.notes}</p>}
            </div>
        </div>
    );
}
