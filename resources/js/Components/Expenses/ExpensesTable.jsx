import { router } from '@inertiajs/react';
import { FileText, Trash2 } from 'lucide-react';

export default function ExpensesTable({ expenses, formatDate, formatCurrency, onDelete }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-200/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Branch</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Added By</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Description</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-slate-900 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {expenses.data?.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-12 text-center">
                                    <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                    <p className="text-slate-700 font-medium text-lg mb-1">No expenses found</p>
                                    <p className="text-slate-600 text-sm">Add your first expense to get started.</p>
                                </td>
                            </tr>
                        ) : (
                            expenses.data?.map((expense) => (
                                <tr key={expense.id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{formatDate(expense.expense_date)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-300">
                                            {expense.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-medium">{expense.branch?.name || '-'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{expense.created_by?.name || '-'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{formatCurrency(expense.amount)}</td>
                                    <td className="px-6 py-4 text-sm text-slate-700">{expense.description || '-'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => onDelete(expense.id)} className="text-red-600 hover:text-red-900 mr-3">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    {expenses.data?.length > 0 && (
                        <tfoot className="bg-slate-200/50">
                            <tr>
                                <td colSpan="4" className="px-6 py-3 text-sm font-bold text-slate-900">Total Expenses</td>
                                <td className="px-6 py-3 text-sm font-bold text-slate-900">
                                    {formatCurrency(expenses.data.reduce((sum, exp) => sum + parseFloat(exp.amount), 0))}
                                </td>
                                <td colSpan="2" />
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>

            {expenses.links && expenses.links.length > 3 && (
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                    <div className="text-sm text-slate-700">
                        Showing {expenses.from} to {expenses.to} of {expenses.total} expenses
                    </div>
                    <div className="flex space-x-2">
                        {expenses.links.map((link, index) => (
                            <button
                                key={index}
                                onClick={() => link.url && router.get(link.url)}
                                disabled={!link.url}
                                className={`px-3 py-1 rounded-lg text-sm font-medium ${
                                    link.active
                                        ? 'bg-indigo-600 text-white'
                                        : link.url
                                          ? 'bg-white/60 text-slate-900 border border-slate-300'
                                          : 'bg-white text-slate-400 cursor-not-allowed'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
