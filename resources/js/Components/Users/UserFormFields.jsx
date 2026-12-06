import { Building2 } from 'lucide-react';

export default function UserFormFields({ data, setData, errors, availableRoles, branches, isEdit = false }) {
    const isInstructor = data.role === 'instructor';
    const fieldCls = 'w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all';

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="role" className="block text-sm font-bold text-slate-900 mb-2">
                    Role <span className="text-red-600">*</span>
                </label>
                <select id="role" value={data.role} onChange={(e) => setData('role', e.target.value)} className={fieldCls} required>
                    {availableRoles.map((role) => (
                        <option key={role.value} value={role.value} className="bg-white text-slate-900">{role.label}</option>
                    ))}
                </select>
                {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
            </div>

            <div>
                <label htmlFor="name" className="block text-sm font-bold text-slate-900 mb-2">
                    Full Name <span className="text-red-600">*</span>
                </label>
                <input id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className={fieldCls} placeholder="Enter full name" required />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            {!isInstructor && (
                <div>
                    <label htmlFor="email" className="block text-sm font-bold text-slate-900 mb-2">
                        Email Address <span className="text-red-600">*</span>
                    </label>
                    <input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className={fieldCls} placeholder="user@example.com" required />
                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                </div>
            )}

            {!isInstructor && (
                <>
                    <div>
                        <label htmlFor="password" className="block text-sm font-bold text-slate-900 mb-2">
                            {isEdit ? 'Password (Leave blank to keep current)' : <>Password <span className="text-red-600">*</span></>}
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className={fieldCls}
                            placeholder={isEdit ? 'Enter new password (min 8 characters)' : 'Minimum 8 characters'}
                            required={!isEdit}
                        />
                        {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                    </div>

                    <div>
                        <label htmlFor="password_confirmation" className="block text-sm font-bold text-slate-900 mb-2">
                            {isEdit ? 'Confirm Password' : <>Confirm Password <span className="text-red-600">*</span></>}
                        </label>
                        <input
                            id="password_confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            className={fieldCls}
                            placeholder={isEdit ? 'Confirm new password' : 'Confirm password'}
                            required={!isEdit}
                        />
                        {errors.password_confirmation && <p className="mt-1 text-sm text-red-600">{errors.password_confirmation}</p>}
                    </div>
                </>
            )}

            {branches && branches.length > 0 && data.role !== 'owner' && data.role !== 'saas_admin' && (
                <div>
                    <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                        <Building2 className="w-4 h-4 inline mr-2" />Branch
                    </label>
                    <select id="branch_id" value={data.branch_id} onChange={(e) => setData('branch_id', e.target.value)} className={fieldCls}>
                        <option value="" className="bg-white text-slate-900">Select Branch</option>
                        {branches.map((branch) => (
                            <option key={branch.id} value={branch.id} className="bg-white text-slate-900">{branch.name}</option>
                        ))}
                    </select>
                    {errors.branch_id && <p className="mt-1 text-sm text-red-600">{errors.branch_id}</p>}
                    <p className="mt-1 text-xs text-slate-600">Assign this staff member / manager to a specific branch.</p>
                </div>
            )}
        </div>
    );
}
