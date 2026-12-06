import { Calendar, Clock, Car, User } from 'lucide-react';

export default function SessionDetailsFields({ data, setData, errors, instructors, vehicles }) {
    const fieldCls = 'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold';

    return (
        <>
            <div className="mb-6">
                <label className="block text-sm font-bold text-slate-900 mb-3">Session Type</label>
                <div className="flex space-x-2">
                    {['Theory', 'Practical'].map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => type === 'Theory'
                                ? setData(d => ({ ...d, session_type: 'Theory', vehicle_id: '' }))
                                : setData('session_type', 'Practical')}
                            className={`flex-1 px-6 py-3 rounded-xl font-black transition-all ${
                                data.session_type === type
                                    ? 'bg-indigo-600 text-white shadow-md'
                                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-indigo-300'
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
                {errors.session_type && <p className="text-xs text-red-600 font-bold mt-1">{errors.session_type}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                        <Calendar className="w-4 h-4 inline mr-1 text-slate-400" />
                        Session Date <span className="text-red-600">*</span>
                    </label>
                    <input type="date" value={data.session_date} onChange={(e) => setData('session_date', e.target.value)} className={fieldCls} required />
                    {errors.session_date && <p className="text-xs text-red-600 font-bold mt-1">{errors.session_date}</p>}
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                        <User className="w-4 h-4 inline mr-1 text-slate-400" />
                        Instructor (Optional)
                    </label>
                    <select value={data.instructor_id} onChange={(e) => setData('instructor_id', e.target.value)} className={fieldCls}>
                        <option value="">Not Assigned</option>
                        {instructors?.map((instructor) => (
                            <option key={instructor.id} value={instructor.id}>{instructor.name}</option>
                        ))}
                    </select>
                    {errors.instructor_id && <p className="text-xs text-red-600 font-bold mt-1">{errors.instructor_id}</p>}
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                        <Clock className="w-4 h-4 inline mr-1 text-slate-400" />
                        Start Time <span className="text-red-600">*</span>
                    </label>
                    <input type="time" value={data.start_time} onChange={(e) => setData('start_time', e.target.value)} className={fieldCls} required />
                    {errors.start_time && <p className="text-xs text-red-600 font-bold mt-1">{errors.start_time}</p>}
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                        <Clock className="w-4 h-4 inline mr-1 text-slate-400" />
                        End Time <span className="text-red-600">*</span>
                    </label>
                    <input type="time" value={data.end_time} onChange={(e) => setData('end_time', e.target.value)} className={fieldCls} required />
                    {errors.end_time && <p className="text-xs text-red-600 font-bold mt-1">{errors.end_time}</p>}
                </div>

                {data.session_type === 'Practical' && (
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-slate-900 mb-2">
                            <Car className="w-4 h-4 inline mr-1 text-slate-400" />
                            Vehicle <span className="text-red-600">*</span>
                        </label>
                        <select value={data.vehicle_id} onChange={(e) => setData('vehicle_id', e.target.value)} className={fieldCls} required>
                            <option value="">Select Vehicle</option>
                            {vehicles?.map((vehicle) => (
                                <option key={vehicle.id} value={vehicle.id}>{vehicle.vehicle_number} - {vehicle.model}</option>
                            ))}
                        </select>
                        {errors.vehicle_id && <p className="text-xs text-red-600 font-bold mt-1">{errors.vehicle_id}</p>}
                    </div>
                )}
            </div>
        </>
    );
}
