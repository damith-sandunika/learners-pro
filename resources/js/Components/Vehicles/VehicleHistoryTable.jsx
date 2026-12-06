import { FileText, Fuel, Wrench } from 'lucide-react';

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

export default function VehicleHistoryTable({ expenses }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
            <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                    <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Vehicle History Log</h3>
                    <p className="text-sm text-slate-700">Fuel and Service expenses for this vehicle</p>
                </div>
            </div>

            {expenses && expenses.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Description</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {expenses.map((expense) => (
                                <tr key={expense.id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{formatDate(expense.expense_date)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            expense.category === 'Fuel'
                                                ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                                : 'bg-orange-100 text-orange-800 border border-orange-300'
                                        }`}>
                                            {expense.category === 'Fuel' ? <Fuel className="w-3 h-3 mr-1" /> : <Wrench className="w-3 h-3 mr-1" />}
                                            {expense.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{formatCurrency(expense.amount)}</td>
                                    <td className="px-6 py-4 text-sm text-slate-700">{expense.description || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-slate-200/50 backdrop-blur-sm">
                            <tr>
                                <td colSpan="2" className="px-6 py-3 text-sm font-bold text-slate-900">Total Expenses</td>
                                <td className="px-6 py-3 text-sm font-bold text-slate-900">
                                    {formatCurrency(expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0))}
                                </td>
                                <td />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No Expense History</h3>
                    <p className="text-slate-700">No fuel or service expenses recorded for this vehicle yet.</p>
                </div>
            )}
        </div>
    );
}
