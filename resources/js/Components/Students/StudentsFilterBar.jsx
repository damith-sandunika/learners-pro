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
    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all';
    const labelCls = 'block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <form onSubmit={onSubmit} className="p-3.5 sm:p-4">
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${user?.is_owner || user?.is_saas_admin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
                    <div>
                        <label htmlFor="search" className={labelCls}>Search (Index, Name, NIC, Phone)</label>
                        <input
                            type="text"
                            id="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search students..."
                            className={`${fieldCls} placeholder-slate-400`}
                        />
                    </div>

                    {(user?.is_owner || user?.is_saas_admin) && branches && (
                        <div>
                            <label htmlFor="branch_id" className={labelCls}>Branch</label>
                            <select id="branch_id" value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className={fieldCls}>
                                <option value="">All Branches</option>
                                {branches.map((branch) => (
                                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label htmlFor="license_category" className={labelCls}>License Category</label>
                        <select id="license_category" value={licenseCategoryFilter} onChange={(e) => setLicenseCategoryFilter(e.target.value)} className={fieldCls}>
                            <option value="">All Categories</option>
                            {LICENSE_CATEGORIES.map((category) => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="status" className={labelCls}>Status</label>
                        <select id="status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fieldCls}>
                            <option value="">All Statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="completed">Completed</option>
                            <option value="suspended">Suspended</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            type="submit"
                            className="w-full px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                        >
                            Search
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
