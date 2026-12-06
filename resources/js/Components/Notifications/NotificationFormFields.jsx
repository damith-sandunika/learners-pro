const AVAILABLE_ROLES = [
    { value: 'All', label: 'All' },
    { value: 'Staff', label: 'Staff' },
    { value: 'Super Admin', label: 'Super Admin' },
    { value: 'Branch Manager', label: 'Branch Manager' },
    { value: 'Instructor', label: 'Instructor' },
    { value: 'Receptionist', label: 'Receptionist' },
    { value: 'Students', label: 'Students' },
];

export default function NotificationFormFields({ data, setData, errors, processing, onRoleToggle }) {
    const inputCls = 'w-full px-4 py-3 bg-white/40 border border-slate-300 text-slate-900 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all placeholder-slate-500';

    return (
        <>
            <div>
                <label htmlFor="title" className="block text-slate-900 font-semibold mb-2">Title</label>
                <input
                    type="text"
                    id="title"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    className={inputCls}
                    placeholder="Enter notification title"
                    required
                    disabled={processing}
                />
                {errors.title && <p className="mt-2 text-sm text-red-600 font-semibold">{errors.title}</p>}
            </div>

            <div>
                <label htmlFor="message" className="block text-slate-900 font-semibold mb-2">Message</label>
                <textarea
                    id="message"
                    value={data.message}
                    onChange={(e) => setData('message', e.target.value)}
                    rows="5"
                    className={`${inputCls} resize-none`}
                    placeholder="Enter notification message"
                    required
                    disabled={processing}
                />
                {errors.message && <p className="mt-2 text-sm text-red-600 font-semibold">{errors.message}</p>}
            </div>

            <div>
                <label className="block text-slate-900 font-semibold mb-3">Target Audience (Select Multiple)</label>
                <div className="space-y-2 p-4 bg-white/40 border border-slate-300 rounded-xl">
                    {AVAILABLE_ROLES.map((role) => (
                        <label key={role.value} className="flex items-center space-x-3 cursor-pointer hover:bg-white/30 p-2 rounded-lg transition-all">
                            <input
                                type="checkbox"
                                checked={data.target_roles.includes(role.value)}
                                onChange={() => onRoleToggle(role.value)}
                                disabled={processing}
                                className="w-5 h-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 focus:ring-2 cursor-pointer"
                            />
                            <span className="text-slate-900 font-semibold">{role.label}</span>
                        </label>
                    ))}
                </div>
                {errors.target_roles && <p className="mt-2 text-sm text-red-600 font-semibold">{errors.target_roles}</p>}
                {data.target_roles.length === 0 && (
                    <p className="mt-2 text-sm text-red-600 font-semibold">At least one target role must be selected.</p>
                )}
            </div>
        </>
    );
}
