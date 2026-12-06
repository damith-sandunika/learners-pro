import { Link } from '@inertiajs/react';
import { GraduationCap, Trash2, User } from 'lucide-react';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const STATUS_COLORS = {
    active: 'bg-green-100 text-green-800 border border-green-300',
    inactive: 'bg-gray-100 text-gray-800 border border-gray-300',
    completed: 'bg-blue-100 text-blue-800 border border-blue-300',
    suspended: 'bg-red-100 text-red-800 border border-red-300',
};

export default function StudentsTable({ students, user, sortBy, sortOrder, onSort, onDeleteClick }) {
    const sortArrow = (col) => (sortBy === col ? <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span> : null);
    const sortTh = 'px-3 py-2.5 text-left text-[11px] text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors font-bold whitespace-nowrap';
    const plainTh = 'px-3 py-2.5 text-left text-[11px] text-slate-600 uppercase tracking-wider font-bold whitespace-nowrap';

    return (
        <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className={sortTh} onClick={() => onSort('full_name')}><div className="flex items-center">Name{sortArrow('full_name')}</div></th>
                            <th className={plainTh}>NIC</th>
                            <th className={plainTh}>Phone</th>
                            {(user?.is_owner || user?.is_saas_admin) && <th className={plainTh}>Branch</th>}
                            <th className={sortTh} onClick={() => onSort('license_category')}><div className="flex items-center">Category{sortArrow('license_category')}</div></th>
                            <th className={sortTh} onClick={() => onSort('package_price')}><div className="flex items-center">Package{sortArrow('package_price')}</div></th>
                            <th className={sortTh} onClick={() => onSort('balance')}><div className="flex items-center">Balance{sortArrow('balance')}</div></th>
                            <th className={plainTh}>Payment</th>
                            <th className={sortTh} onClick={() => onSort('status')}><div className="flex items-center">Status{sortArrow('status')}</div></th>
                            <th className="px-3 py-2.5 text-right text-[11px] text-slate-600 uppercase tracking-wider font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-100">
                        {students.data.length === 0 ? (
                            <tr>
                                <td colSpan={(user?.is_owner || user?.is_saas_admin) ? 10 : 9} className="px-4 py-10 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <GraduationCap className="w-10 h-10 text-slate-300 mb-2" />
                                        <p className="text-slate-700 font-bold text-sm mb-0.5">No students found</p>
                                        <p className="text-slate-500 text-xs">Register a new student to get started.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            students.data.map((student) => {
                                const profilePicUrl = student.profile_picture ? `/storage/${student.profile_picture}` : null;
                                return (
                                    <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="px-3 py-2.5 whitespace-nowrap">
                                            <div className="flex items-center gap-2.5">
                                                {profilePicUrl && (
                                                    <img
                                                        src={profilePicUrl}
                                                        alt={student.full_name}
                                                        className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                                                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                                    />
                                                )}
                                                <div className={`${profilePicUrl ? 'hidden' : 'flex'} items-center justify-center w-7 h-7 rounded-full bg-slate-100 border border-slate-200 shrink-0`}>
                                                    <User className="w-4 h-4 text-slate-500" />
                                                </div>
                                                <div className="font-semibold text-slate-900">{student.full_name}</div>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">{student.nic || '-'}</td>
                                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">{student.phone || '-'}</td>
                                        {(user?.is_owner || user?.is_saas_admin) && (
                                            <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">{student.branch?.name || '-'}</td>
                                        )}
                                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-700 font-medium">{student.license_category || '-'}</td>
                                        <td className="px-3 py-2.5 whitespace-nowrap text-slate-900 font-semibold">{formatCurrency(student.package_price)}</td>
                                        <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm">
                                            <span className={`text-sm font-medium ${student.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                                {formatCurrency(student.balance)}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm">
                                            {student.balance <= 0 ? (
                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-300">Paid</span>
                                            ) : (
                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-300">Balance Pending</span>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[student.status] || STATUS_COLORS.inactive}`}>
                                                {student.status}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-right text-xs md:text-sm font-medium">
                                            <div className="flex items-center justify-end space-x-2">
                                                <Link href={route('students.show', student.id)} className="text-blue-600 hover:text-blue-700 font-bold">
                                                    {user?.is_instructor ? 'View Profile' : 'View'}
                                                </Link>
                                                {!(user?.is_instructor) && (
                                                    <>
                                                        <span className="text-slate-400">|</span>
                                                        <Link href={route('students.edit', student.id)} className="text-indigo-600 hover:text-indigo-700 font-bold">Edit</Link>
                                                        {(user?.is_super_admin || user?.is_branch_manager) && (
                                                            <>
                                                                <span className="text-slate-400">|</span>
                                                                <button
                                                                    onClick={() => onDeleteClick(student.id)}
                                                                    className="text-red-600 hover:text-red-700 font-bold inline-flex items-center space-x-1"
                                                                >
                                                                    <Trash2 className="w-3 h-3" />
                                                                    <span>Delete</span>
                                                                </button>
                                                            </>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {students.links && students.links.length > 3 && (
                <div className="px-6 py-4 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-700">
                            Showing {students.from} to {students.to} of {students.total} results
                        </div>
                        <div className="flex space-x-2">
                            {students.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    className={`px-3 py-2 text-sm rounded-lg transition-all ${
                                        link.active ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white/60 text-slate-700 hover:bg-white/80 border border-white/40'
                                    } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
