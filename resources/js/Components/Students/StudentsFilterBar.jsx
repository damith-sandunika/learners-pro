import { Search } from 'lucide-react';

const LICENSE_CATEGORIES = ['A', 'A1', 'B', 'B1', 'C', 'C1', 'CE', 'D', 'DE', 'G'];

export default function StudentsFilterBar({
    user,
    branches,
    search,
    setSearch,
    branchFilter,
    setBranchFilter,
    licenseCategoryFilter,
    setLicenseCategoryFilter,
    statusFilter,
    setStatusFilter,
    onSubmit,
}) {
    const fieldCls = 'w-full px-2 sm:px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs text-slate-900 focus:border-blue-500 focus:outline-none';
    const labelCls = 'hidden sm:block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <form onSubmit={onSubmit} className="p-2.5 sm:p-4">
                <div className={`grid grid-cols-6 gap-1.5 sm:gap-2.5 items-end ${user?.is_owner || user?.is_saas_admin ? 'sm:grid-cols-5' : 'sm:grid-cols-4'}`}>
                    <div className="col-span-3 sm:col-span-1">
                        <label htmlFor="search" className={labelCls}>Search (Index, Name, NIC, Phone)</label>
                        <input id="search" type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className={`${fieldCls} placeholder-slate-400`} />
                    </div>

                    {(user?.is_owner || user?.is_saas_admin) && branches && (
                        <div className="col-span-3 sm:col-span-1">
                            <label htmlFor="branch_id" className={labelCls}>Branch</label>
                            <select id="branch_id" value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className={fieldCls}>
                                <option value="">Branches</option>
                                {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                            </select>
                        </div>
                    )}

                    <div className="col-span-3 sm:col-span-1">
                        <label htmlFor="license_category" className={labelCls}>License Category</label>
                        <select id="license_category" value={licenseCategoryFilter} onChange={(e) => setLicenseCategoryFilter(e.target.value)} className={fieldCls}>
                            <option value="">Categories</option>
                            {LICENSE_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                        </select>
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                        <label htmlFor="status" className={labelCls}>Status</label>
                        <select id="status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fieldCls}>
                            <option value="">Statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="completed">Completed</option>
                            <option value="suspended">Suspended</option>
                        </select>
                    </div>

                    <div className="col-span-1">
                        <button type="submit" title="Search" className="w-full px-2 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs inline-flex items-center justify-center gap-1.5">
                            <Search className="w-3.5 h-3.5" /><span className="hidden sm:inline">Search</span>
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
