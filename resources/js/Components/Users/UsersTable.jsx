import { Link } from '@inertiajs/react';
import { Users, Edit, Trash2 } from 'lucide-react';

const formatRole = (role) => {
    if (!role) return 'Staff';
    return role.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

const ROLE_COLORS = {
    super_admin: 'bg-purple-100 text-purple-800 border border-purple-300',
    branch_admin: 'bg-blue-100 text-blue-800 border border-blue-300',
    instructor: 'bg-green-100 text-green-800 border border-green-300',
    receptionist: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
};

export default function UsersTable({ users, currentUser, onDelete }) {
    const thCls = 'px-3 py-2 md:px-6 md:py-3 text-left text-xs text-slate-900 uppercase tracking-wider font-bold';

    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-200/50 backdrop-blur-sm">
                        <tr>
                            <th className={thCls}>Name</th>
                            <th className={thCls}>Email</th>
                            {currentUser?.is_saas_admin && <th className={thCls}>Branch</th>}
                            <th className={thCls}>Role</th>
                            <th className="px-3 py-2 md:px-6 md:py-3 text-right text-xs text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {users.data?.length > 0 ? (
                            users.data.map((staffUser) => (
                                <tr key={staffUser.id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm font-medium text-slate-900">{staffUser.name}</td>
                                    <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">
                                        {staffUser.role === 'instructor' ? <span className="text-slate-400 italic">N/A</span> : staffUser.email}
                                    </td>
                                    {currentUser?.is_saas_admin && (
                                        <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">{staffUser.branch?.name || '-'}</td>
                                    )}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${ROLE_COLORS[staffUser.role] || 'bg-gray-100 text-gray-800 border border-gray-300'}`}>
                                            {formatRole(staffUser.role)}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-right text-xs md:text-sm font-medium">
                                        <div className="flex items-center justify-end space-x-2">
                                            <Link href={route('users.edit', staffUser.id)} className="text-indigo-600 hover:text-indigo-700">
                                                <Edit className="w-4 h-4" />
                                            </Link>
                                            {currentUser?.is_saas_admin && (
                                                <button onClick={() => onDelete(staffUser.id)} className="text-red-600 hover:text-red-700">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={currentUser?.is_saas_admin ? 5 : 4} className="px-3 py-8 md:px-6 md:py-12 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <Users className="w-16 h-16 text-slate-400 mb-4" />
                                        <p className="text-slate-700 font-medium text-lg mb-1">No staff members found</p>
                                        <p className="text-slate-600 text-sm">Add a staff member to get started.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {users.links && users.links.length > 3 && (
                <div className="px-3 py-3 md:px-6 md:py-4 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-700">Showing {users.from} to {users.to} of {users.total} results</div>
                        <div className="flex space-x-2">
                            {users.links.map((link, index) => (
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
