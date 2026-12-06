import GlassInput from '@/Components/GlassInput';
import GlassSelect from '@/Components/GlassSelect';

export default function CreateCourseAndPaymentSection({
    data,
    setData,
    errors,
    isSuperAdmin,
    branches,
    licenseCategories,
    showInitialPayment,
    setShowInitialPayment,
}) {
    const toggleCategory = (categoryId, checked) => {
        const categories = [...data.license_categories];
        if (checked) {
            categories.push(categoryId);
        } else {
            const index = categories.indexOf(categoryId);
            if (index > -1) categories.splice(index, 1);
        }
        setData('license_categories', categories);
    };

    return (
        <>
            <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Course Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {isSuperAdmin && branches && branches.length > 0 && (
                        <GlassSelect
                            label="Branch"
                            name="branch_id"
                            value={data.branch_id}
                            onChange={(e) => setData('branch_id', e.target.value)}
                            options={[
                                { value: '', label: 'Select Branch' },
                                ...branches.map((branch) => ({ value: branch.id, label: branch.name })),
                            ]}
                            error={errors.branch_id}
                            required
                        />
                    )}

                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-slate-900 mb-3">
                            License Categories <span className="text-red-600">*</span>
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-white/30 rounded-lg border border-slate-300">
                            {licenseCategories?.map((category) => (
                                <label
                                    key={category.id}
                                    className="flex items-center space-x-2 cursor-pointer p-2 rounded-lg hover:bg-white/50 transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        checked={data.license_categories.includes(category.id)}
                                        onChange={(e) => toggleCategory(category.id, e.target.checked)}
                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                    />
                                    <span className="text-sm font-bold text-slate-900">
                                        {category.letter} - {category.name}
                                    </span>
                                </label>
                            ))}
                        </div>
                        {errors.license_categories && <p className="mt-1 text-sm text-red-600">{errors.license_categories}</p>}
                        {data.license_categories.length === 0 && (
                            <p className="mt-1 text-xs font-semibold text-slate-700">Select at least one license category</p>
                        )}
                    </div>

                    <GlassInput
                        label="Package Price"
                        name="package_price"
                        type="number"
                        value={data.package_price}
                        onChange={(e) => setData('package_price', e.target.value)}
                        step="0.01"
                        min="0"
                        error={errors.package_price}
                        required
                    />
                    <GlassInput
                        label="Admission Date"
                        name="admission_date"
                        type="date"
                        value={data.admission_date}
                        onChange={(e) => setData('admission_date', e.target.value)}
                        error={errors.admission_date}
                    />
                    <GlassSelect
                        label="Status"
                        name="status"
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value)}
                        options={[
                            { value: 'active', label: 'Active' },
                            { value: 'inactive', label: 'Inactive' },
                            { value: 'completed', label: 'Completed' },
                            { value: 'suspended', label: 'Suspended' },
                        ]}
                        error={errors.status}
                    />
                </div>
            </div>

            <div>
                <div className="flex items-center mb-4">
                    <input
                        type="checkbox"
                        id="show_initial_payment"
                        checked={showInitialPayment}
                        onChange={(e) => setShowInitialPayment(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500"
                    />
                    <label htmlFor="show_initial_payment" className="ml-2 text-sm font-medium text-slate-900">
                        Record Initial Payment
                    </label>
                </div>

                {showInitialPayment && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-white/10 dark:bg-gray-900/10 backdrop-blur-sm border border-white/20 dark:border-gray-700/20">
                        <GlassInput
                            label="Payment Amount"
                            name="initial_payment"
                            type="number"
                            value={data.initial_payment}
                            onChange={(e) => setData('initial_payment', e.target.value)}
                            step="0.01"
                            min="0"
                            error={errors.initial_payment}
                        />
                        <GlassInput
                            label="Payment Date"
                            name="initial_payment_date"
                            type="date"
                            value={data.initial_payment_date}
                            onChange={(e) => setData('initial_payment_date', e.target.value)}
                            error={errors.initial_payment_date}
                        />
                        <GlassInput
                            label="Remarks"
                            name="initial_payment_remarks"
                            type="text"
                            value={data.initial_payment_remarks}
                            onChange={(e) => setData('initial_payment_remarks', e.target.value)}
                            placeholder="Initial payment"
                            error={errors.initial_payment_remarks}
                        />
                    </div>
                )}
            </div>
        </>
    );
}
