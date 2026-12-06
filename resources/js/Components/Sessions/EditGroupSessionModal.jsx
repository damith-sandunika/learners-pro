import { CheckCircle2, GraduationCap, Search, Users, X } from 'lucide-react';

export default function EditGroupSessionModal({
    show,
    editingGroup,
    editData,
    setEditData,
    editErrors,
    editProcessing,
    instructors,
    vehicles,
    theoryTasks,
    practicalTasks,
    students,
    selectedStudents,
    setSelectedStudents,
    searchQuery,
    setSearchQuery,
    onClose,
    onSubmit,
}) {
    if (!show || !editingGroup) return null;

    const filteredStudents = (students || []).filter((student) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return student.full_name?.toLowerCase().includes(q) || student.index_number?.toLowerCase().includes(q);
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white/90 backdrop-blur-2xl border border-slate-300 rounded-2xl shadow-2xl w-full max-w-2xl m-4 max-h-[92vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-300 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-slate-900">Edit Group Session</h3>
                    <button onClick={onClose} className="text-slate-600 hover:text-slate-900">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2">Session Date</label>
                            <input
                                type="date"
                                value={editData.session_date}
                                onChange={(e) => setEditData('session_date', e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                                required
                            />
                            {editErrors.session_date && <p className="text-xs text-red-600 font-bold mt-1">{editErrors.session_date}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2">Instructor (Optional)</label>
                            <select
                                value={editData.instructor_id}
                                onChange={(e) => setEditData('instructor_id', e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                            >
                                <option value="">Not Assigned</option>
                                {instructors?.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2">Start Time</label>
                            <input
                                type="time"
                                value={editData.start_time}
                                onChange={(e) => setEditData('start_time', e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2">End Time</label>
                            <input
                                type="time"
                                value={editData.end_time}
                                onChange={(e) => setEditData('end_time', e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                                required
                            />
                        </div>
                        {editingGroup.session_type === 'Practical' && (
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">Vehicle</label>
                                <select
                                    value={editData.vehicle_id}
                                    onChange={(e) => setEditData('vehicle_id', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                                    required
                                >
                                    <option value="">Select Vehicle</option>
                                    {vehicles?.map((v) => <option key={v.id} value={v.id}>{v.vehicle_number} - {v.model}</option>)}
                                </select>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">
                            <GraduationCap className="w-4 h-4 inline mr-1" />
                            Assign Tasks (Optional)
                        </label>
                        <div className="max-h-40 overflow-y-auto border border-slate-300 rounded-lg bg-slate-50 p-3 space-y-2">
                            {editingGroup.session_type === 'Theory'
                                ? (theoryTasks || []).map((task) => (
                                    <label key={task.id} className="flex items-center space-x-3 p-2 hover:bg-slate-100 rounded-lg cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={(editData.task_ids || []).includes(task.id)}
                                            onChange={(e) => {
                                                const ids = editData.task_ids || [];
                                                setEditData('task_ids', e.target.checked ? [...ids, task.id] : ids.filter((id) => id !== task.id));
                                            }}
                                            className="w-4 h-4 text-indigo-600 rounded"
                                        />
                                        <span className="text-sm font-bold text-slate-900">{task.task_name}</span>
                                    </label>
                                ))
                                : (practicalTasks || []).map((taskName, idx) => (
                                    <label key={idx} className="flex items-center space-x-3 p-2 hover:bg-slate-100 rounded-lg cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={(editData.task_names || []).includes(taskName)}
                                            onChange={(e) => {
                                                const names = editData.task_names || [];
                                                setEditData('task_names', e.target.checked ? [...names, taskName] : names.filter((n) => n !== taskName));
                                            }}
                                            className="w-4 h-4 text-indigo-600 rounded"
                                        />
                                        <span className="text-sm font-bold text-slate-900">{taskName}</span>
                                    </label>
                                ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">
                            <Users className="w-4 h-4 inline mr-1" />
                            Select Students
                        </label>
                        <div className="relative mb-3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search by Index Number or Name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                            />
                        </div>
                        <div className="max-h-48 overflow-y-auto border border-slate-300 rounded-lg bg-slate-50 p-2 space-y-2">
                            {filteredStudents.map((student) => {
                                const isSelected = selectedStudents.some((s) => s.id === student.id);
                                return (
                                    <div
                                        key={student.id}
                                        onClick={() => setSelectedStudents(isSelected ? selectedStudents.filter((s) => s.id !== student.id) : [...selectedStudents, student])}
                                        className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer border ${
                                            isSelected ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-transparent hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300'}`}>
                                            {isSelected && <CheckCircle2 className="w-3 h-3" />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">{student.full_name}</p>
                                            <p className="text-xs font-medium text-slate-500">ID: {student.index_number}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {editErrors.student_ids && <p className="text-xs text-red-600 font-bold mt-1">{editErrors.student_ids}</p>}
                    </div>

                    <div className="flex justify-end space-x-3 pt-4 border-t border-slate-300">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-bold">
                            Cancel
                        </button>
                        <button type="submit" disabled={editProcessing} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold">
                            {editProcessing ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
