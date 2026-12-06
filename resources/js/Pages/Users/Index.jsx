import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import UsersTable from '@/Components/Users/UsersTable';

export default function Index({ users, filters, branches }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [search, setSearch] = useState(filters?.search || '');
    const [roleFilter, setRoleFilter] = useState(filters?.role || '');
    const [branchFilter, setBranchFilter] = useState(filters?.branch_id || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('users.index'), {
            search: search || null,
            role: roleFilter || null,
            branch_id: branchFilter || null,
        }, { preserveState: true, replace: true });
    };

    const handleDelete = (userId) => {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            router.delete(route('users.destroy', userId), { preserveScroll: true });
        }
    };

    const addBtn = (
        <Link
            href={route('users.create')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
        >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Staff</span>
        </Link>
    );

    const fieldCls = 'w-full px-2 sm:px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs text-slate-900';
    const labelCls = 'hidden sm:block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <AuthenticatedLayout
            pageTitle="Staff Management"
            pageSubtitle="Manage branch managers, office staff & driving instructors"
            headerActions={addBtn}
        >
            <Head title="Staff Management" />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <form onSubmit={handleSearch} className="p-2.5 sm:p-4">
                        <div className={`grid gap-1.5 sm:gap-2.5 items-end ${(user?.is_saas_admin || user?.is_owner) ? 'grid-cols-6 sm:grid-cols-4' : 'grid-cols-5 sm:grid-cols-3'}`}>
                            <div className="col-span-2 sm:col-span-1">
                                <label htmlFor="search" className={labelCls}>Search (Name, Email)</label>
                                <input id="search" type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className={`${fieldCls} placeholder-slate-400`} />
                            </div>
                            {(user?.is_saas_admin || user?.is_owner) && branches && (
                                <div className="col-span-2 sm:col-span-1">
                                    <label htmlFor="branch_id" className={labelCls}>Branch</label>
                                    <select id="branch_id" value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className={fieldCls}>
                                        <option value="">Branches</option>
                                        {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                                    </select>
                                </div>
                            )}
                            <div className={(user?.is_saas_admin || user?.is_owner) ? 'col-span-1' : 'col-span-2 sm:col-span-1'}>
                                <label htmlFor="role" className={labelCls}>Role</label>
                                <select id="role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={fieldCls}>
                                    <option value="">Roles</option>
                                    <option value="saas_admin">Super Admin</option>
                                    <option value="owner">Company Owner</option>
                                    <option value="manager">Branch Manager</option>
                                    <option value="staff">Staff</option>
                                    <option value="instructor">Teacher / Instructor</option>
                                </select>
                            </div>
                            <div className="col-span-1 flex items-end">
                                <button type="submit" title="Search" className="w-full px-2 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs inline-flex items-center justify-center gap-1.5">
                                    <Search className="w-3.5 h-3.5" /><span className="hidden sm:inline">Search</span>
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                <UsersTable users={users} currentUser={user} onDelete={handleDelete} />
            </div>
        </AuthenticatedLayout>
    );
}
