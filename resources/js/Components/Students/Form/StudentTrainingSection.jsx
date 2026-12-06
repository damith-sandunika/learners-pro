export default function StudentTrainingSection({ data, setData, errors, licenseCategories }) {
    const inputCls = 'w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm';

    const toggleCategory = (categoryId, checked) => {
        if (checked) {
            setData('license_categories', [...data.license_categories, categoryId]);
        } else {
            setData('license_categories', data.license_categories.filter(id => id !== categoryId));
        }
    };

    return (
        <div>
            <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-6 pb-2 border-b border-slate-300">
                Registration & Training Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="index_number" className="block text-sm font-bold text-slate-900 mb-2">Index Number</label>
                    <input type="text" id="index_number" value={data.index_number} onChange={(e) => setData('index_number', e.target.value)} className={inputCls} placeholder="Auto-generated or manual" />
                    {errors.index_number && <p className="mt-2 text-sm font-semibold text-red-600">{errors.index_number}</p>}
                </div>

                <div>
                    <label htmlFor="medical_report_number" className="block text-sm font-bold text-slate-900 mb-2">Medical Report Number</label>
                    <input type="text" id="medical_report_number" value={data.medical_report_number} onChange={(e) => setData('medical_report_number', e.target.value)} className={inputCls} placeholder="Medical report reference number" />
                    {errors.medical_report_number && <p className="mt-2 text-sm font-semibold text-red-600">{errors.medical_report_number}</p>}
                </div>

                <div>
                    <label htmlFor="bc_number" className="block text-sm font-bold text-slate-900 mb-2">BC Number</label>
                    <input type="text" id="bc_number" value={data.bc_number} onChange={(e) => setData('bc_number', e.target.value)} className={inputCls} placeholder="Birth Certificate number" />
                    {errors.bc_number && <p className="mt-2 text-sm font-semibold text-red-600">{errors.bc_number}</p>}
                </div>

                <div>
                    <label htmlFor="training_time_period" className="block text-sm font-bold text-slate-900 mb-2">Training Time Period (Days)</label>
                    <input
                        type="number"
                        id="training_time_period"
                        value={data.training_time_period}
                        onChange={(e) => setData('training_time_period', parseInt(e.target.value) || 0)}
                        min="0"
                        className={inputCls}
                        placeholder="Number of training days"
                    />
                    {errors.training_time_period && <p className="mt-2 text-sm font-semibold text-red-600">{errors.training_time_period}</p>}
                    <p className="mt-1 text-xs font-semibold text-slate-700">Required before scheduling trial date.</p>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-900 mb-2">License Categories</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-lg bg-white border border-slate-300 backdrop-blur-sm">
                        {licenseCategories.map((category) => (
                            <div key={category.id} className="flex items-center">
                                <input
                                    type="checkbox"
                                    id={`category-${category.id}`}
                                    checked={data.license_categories.includes(category.id)}
                                    onChange={(e) => toggleCategory(category.id, e.target.checked)}
                                    className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                />
                                <label htmlFor={`category-${category.id}`} className="ml-2 text-sm font-medium text-slate-900 cursor-pointer">
                                    {category.letter} - {category.name}
                                </label>
                            </div>
                        ))}
                    </div>
                    {errors.license_categories && <p className="mt-2 text-sm font-semibold text-red-600">{errors.license_categories}</p>}
                </div>

                <div>
                    <label htmlFor="package_price" className="block text-sm font-bold text-slate-900 mb-2">
                        Package Price <span className="text-red-600">*</span>
                    </label>
                    <input type="number" id="package_price" value={data.package_price} onChange={(e) => setData('package_price', e.target.value)} step="0.01" min="0" className={inputCls} required />
                    {errors.package_price && <p className="mt-2 text-sm font-semibold text-red-600">{errors.package_price}</p>}
                </div>

                <div>
                    <label htmlFor="admission_date" className="block text-sm font-bold text-slate-900 mb-2">Admission Date</label>
                    <input type="date" id="admission_date" value={data.admission_date} onChange={(e) => setData('admission_date', e.target.value)} className={inputCls} />
                    {errors.admission_date && <p className="mt-2 text-sm font-semibold text-red-600">{errors.admission_date}</p>}
                </div>

                <div>
                    <label htmlFor="status" className="block text-sm font-bold text-slate-900 mb-2">Status</label>
                    <select id="status" value={data.status} onChange={(e) => setData('status', e.target.value)} className={inputCls}>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="completed">Completed</option>
                        <option value="suspended">Suspended</option>
                    </select>
                    {errors.status && <p className="mt-2 text-sm font-semibold text-red-600">{errors.status}</p>}
                </div>
            </div>
        </div>
    );
}
