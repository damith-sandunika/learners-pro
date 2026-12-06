export default function BranchFormFields({ data, setData, errors, branchImage }) {
    const inputCls = 'w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all';

    return (
        <>
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-900 mb-2">
                    Branch Name <span className="text-red-600">*</span>
                </label>
                <input id="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className={inputCls} placeholder="Enter branch name" required />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
                <label htmlFor="address" className="block text-sm font-medium text-slate-900 mb-2">Address</label>
                <textarea id="address" value={data.address} onChange={(e) => setData('address', e.target.value)} rows={3} className={`${inputCls} resize-none`} placeholder="Enter branch address" />
                {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
            </div>

            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-900 mb-2">Phone Number</label>
                <input id="phone" type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className={inputCls} placeholder="Enter phone number" />
                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
            </div>

            <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-900 mb-2">Email Address</label>
                <input id="email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className={inputCls} placeholder="Enter email address" />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
            </div>

            <div>
                <label htmlFor="map_url" className="block text-sm font-medium text-slate-900 mb-2">Map / Directions URL</label>
                <input id="map_url" type="url" value={data.map_url} onChange={(e) => setData('map_url', e.target.value)} className={inputCls} placeholder="https://maps.google.com/..." />
                {errors.map_url && <p className="mt-1 text-sm text-red-600">{errors.map_url}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="latitude" className="block text-sm font-medium text-slate-900 mb-2">Latitude</label>
                    <input id="latitude" type="number" step="any" value={data.latitude} onChange={(e) => setData('latitude', e.target.value)} className={inputCls} placeholder="e.g. 6.9271" />
                    {errors.latitude && <p className="mt-1 text-sm text-red-600">{errors.latitude}</p>}
                </div>
                <div>
                    <label htmlFor="longitude" className="block text-sm font-medium text-slate-900 mb-2">Longitude</label>
                    <input id="longitude" type="number" step="any" value={data.longitude} onChange={(e) => setData('longitude', e.target.value)} className={inputCls} placeholder="e.g. 79.8612" />
                    {errors.longitude && <p className="mt-1 text-sm text-red-600">{errors.longitude}</p>}
                </div>
            </div>
            <p className="-mt-4 text-xs text-slate-400">💡 Google Maps open කරලා branch location එකේ right-click කරලා coordinates copy කරගන්න.</p>

            <div>
                <label htmlFor="image" className="block text-sm font-medium text-slate-900 mb-2">Branch Image</label>
                {branchImage && (
                    <div className="mb-4">
                        <p className="text-sm text-slate-600 mb-3">Current image:</p>
                        <div className="relative w-48 h-32 rounded-xl overflow-hidden border-2 border-slate-200 shadow-sm">
                            <img src={branchImage} className="w-full h-full object-cover" alt="Current branch image" onError={(e) => { e.target.style.display = 'none'; }} />
                        </div>
                        <p className="text-xs text-slate-500 mt-2 italic">Upload a new file to replace the current image.</p>
                    </div>
                )}
                <input
                    id="image"
                    type="file"
                    accept="image/*"
                    className="w-full px-4 py-3 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    onChange={(e) => setData('image', e.target.files?.[0] ?? null)}
                />
                {errors.image && <p className="mt-1 text-sm text-red-600">{errors.image}</p>}
            </div>
        </>
    );
}
