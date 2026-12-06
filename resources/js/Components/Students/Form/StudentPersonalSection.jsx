export default function StudentPersonalSection({ data, setData, errors }) {
    const inputCls = 'w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none backdrop-blur-sm placeholder-slate-500';

    return (
        <div>
            <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-6 pb-2 border-b border-slate-300">
                Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="full_name" className="block text-sm font-bold text-slate-900 mb-2">
                        Full Name <span className="text-red-600">*</span>
                    </label>
                    <input type="text" id="full_name" value={data.full_name} onChange={(e) => setData('full_name', e.target.value)} className={inputCls} required />
                    {errors.full_name && <p className="mt-2 text-sm font-semibold text-red-600">{errors.full_name}</p>}
                </div>

                <div>
                    <label htmlFor="nic" className="block text-sm font-bold text-slate-900 mb-2">NIC Number</label>
                    <input type="text" id="nic" value={data.nic} onChange={(e) => setData('nic', e.target.value)} placeholder="123456789V or 123456789012" className={inputCls} />
                    {errors.nic && <p className="mt-2 text-sm font-semibold text-red-600">{errors.nic}</p>}
                </div>

                <div>
                    <label htmlFor="phone" className="block text-sm font-bold text-slate-900 mb-2">Phone Number</label>
                    <input type="text" id="phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className={inputCls} />
                    {errors.phone && <p className="mt-2 text-sm font-semibold text-red-600">{errors.phone}</p>}
                </div>

                <div>
                    <label htmlFor="email" className="block text-sm font-bold text-slate-900 mb-2">Email Address</label>
                    <input type="email" id="email" value={data.email || ''} onChange={(e) => setData('email', e.target.value)} className={inputCls} placeholder="student@example.com" />
                    {errors.email && <p className="mt-2 text-sm font-semibold text-red-600">{errors.email}</p>}
                </div>

                <div>
                    <label htmlFor="date_of_birth" className="block text-sm font-bold text-slate-900 mb-2">Date of Birth</label>
                    <input
                        type="date"
                        id="date_of_birth"
                        value={data.date_of_birth}
                        onChange={(e) => setData('date_of_birth', e.target.value)}
                        max={new Date().toISOString().split('T')[0]}
                        className={inputCls}
                    />
                    {errors.date_of_birth && <p className="mt-2 text-sm font-semibold text-red-600">{errors.date_of_birth}</p>}
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-bold text-slate-900 mb-2">
                        Password (Leave blank to keep current)
                    </label>
                    <input type="password" id="password" value={data.password} onChange={(e) => setData('password', e.target.value)} className={inputCls} placeholder="New password (optional)" />
                    {errors.password && <p className="mt-2 text-sm font-semibold text-red-600">{errors.password}</p>}
                    <p className="mt-1 text-xs font-semibold text-slate-700">Leave blank to keep current password</p>
                </div>

                <div className="md:col-span-2">
                    <label htmlFor="address" className="block text-sm font-bold text-slate-900 mb-2">Address</label>
                    <textarea id="address" value={data.address} onChange={(e) => setData('address', e.target.value)} rows={3} className={`${inputCls} resize-none`} />
                    {errors.address && <p className="mt-2 text-sm font-semibold text-red-600">{errors.address}</p>}
                </div>
            </div>
        </div>
    );
}
