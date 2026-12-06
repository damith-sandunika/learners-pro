import { BookOpen, Building2, Calendar, Car, User, Wallet, X } from 'lucide-react';

export default function AddExpenseModal({
    show,
    isSaasAdmin,
    branches,
    categories,
    filteredVehicles,
    filteredStaff,
    pettyCashBalance = 0,
    hasOpenCashBook = false,
    data,
    setData,
    errors,
    processing,
    onClose,
    onSubmit,
}) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-black/30" onClick={onClose} />
                <div className="inline-block align-bottom bg-white border border-slate-200 rounded-2xl shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full text-left">
                    <div className="px-6 pt-6 pb-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Add Expense</h3>
                            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={onSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="expense_date" className="block text-sm font-bold text-slate-900 mb-2">
                                    Date <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="date"
                                    id="expense_date"
                                    value={data.expense_date}
                                    onChange={(e) => setData('expense_date', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                                    required
                                />
                                {errors.expense_date && <p className="mt-1 text-sm text-red-600">{errors.expense_date}</p>}
                            </div>

                            {isSaasAdmin && branches && (
                                <div>
                                    <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                                        <Building2 className="w-4 h-4 inline mr-2" />
                                        Branch <span className="text-red-600">*</span>
                                    </label>
                                    <select
                                        id="branch_id"
                                        value={data.branch_id}
                                        onChange={(e) => setData('branch_id', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                                        required
                                    >
                                        <option value="">Select Branch</option>
                                        {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                    {errors.branch_id && <p className="mt-1 text-sm text-red-600">{errors.branch_id}</p>}
                                </div>
                            )}

                            <div>
                                <label htmlFor="category" className="block text-sm font-bold text-slate-900 mb-2">
                                    Category <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="category"
                                    value={data.category}
                                    onChange={(e) => {
                                        setData('category', e.target.value);
                                        setData('vehicle_id', '');
                                        setData('staff_id', '');
                                        setData('reference_period', '');
                                    }}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories?.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                                {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
                            </div>

                            {(data.category === 'Fuel' || data.category === 'Service') && (
                                <div>
                                    <label htmlFor="vehicle_id" className="block text-sm font-bold text-slate-900 mb-2">
                                        <Car className="w-4 h-4 inline mr-2" />
                                        Vehicle <span className="text-red-600">*</span>
                                    </label>
                                    <select
                                        id="vehicle_id"
                                        value={data.vehicle_id}
                                        onChange={(e) => setData('vehicle_id', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                                        required
                                    >
                                        <option value="">Select Vehicle</option>
                                        {filteredVehicles.map((v) => <option key={v.id} value={v.id}>{v.vehicle_number} - {v.model}</option>)}
                                    </select>
                                    {errors.vehicle_id && <p className="mt-1 text-sm text-red-600">{errors.vehicle_id}</p>}
                                </div>
                            )}

                            {data.category === 'Salary' && (
                                <div>
                                    <label htmlFor="staff_id" className="block text-sm font-bold text-slate-900 mb-2">
                                        <User className="w-4 h-4 inline mr-2" />
                                        Staff Member <span className="text-red-600">*</span>
                                    </label>
                                    <select
                                        id="staff_id"
                                        value={data.staff_id}
                                        onChange={(e) => setData('staff_id', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                                        required
                                    >
                                        <option value="">Select Staff Member</option>
                                        {filteredStaff.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.email})</option>)}
                                    </select>
                                    {errors.staff_id && <p className="mt-1 text-sm text-red-600">{errors.staff_id}</p>}
                                </div>
                            )}

                            {(data.category === 'Rent' || data.category === 'Bills') && (
                                <div>
                                    <label htmlFor="reference_period" className="block text-sm font-bold text-slate-900 mb-2">
                                        <Calendar className="w-4 h-4 inline mr-2" />
                                        Reference Period <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="month"
                                        id="reference_period"
                                        value={data.reference_period}
                                        onChange={(e) => setData('reference_period', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                                        required
                                    />
                                </div>
                            )}

                            <div>
                                <label htmlFor="amount" className="block text-sm font-bold text-slate-900 mb-2">
                                    Amount <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="number"
                                    id="amount"
                                    step="0.01"
                                    min="0"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                                    placeholder="0.00"
                                    required
                                />
                                {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    Payment Source <span className="text-red-600">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setData('payment_source', 'cash_book')}
                                        className={`p-3 rounded-xl border text-left transition ${
                                            (data.payment_source || 'cash_book') === 'cash_book'
                                                ? 'bg-indigo-50 border-indigo-500 text-indigo-900 shadow-xs'
                                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5 text-xs font-extrabold">
                                            <BookOpen className="w-4 h-4 text-indigo-600" />
                                            <span>Cash Book Session</span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                            {hasOpenCashBook ? 'Deduct from open drawer' : 'No open cash book'}
                                        </p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setData('payment_source', 'petty_cash')}
                                        className={`p-3 rounded-xl border text-left transition ${
                                            data.payment_source === 'petty_cash'
                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5 text-xs font-extrabold">
                                            <Wallet className="w-4 h-4 text-emerald-600" />
                                            <span>Petty Cash</span>
                                        </div>
                                        <p className="text-[11px] text-emerald-700 font-bold mt-0.5">
                                            Avail: LKR {Number(pettyCashBalance || 0).toLocaleString()}
                                        </p>
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="description" className="block text-sm font-bold text-slate-900 mb-2">Description</label>
                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 resize-none"
                                    placeholder="Optional description..."
                                />
                            </div>

                            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                                <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-medium">
                                    Cancel
                                </button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50">
                                    {processing ? 'Adding...' : 'Add Expense'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
