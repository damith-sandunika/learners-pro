import { GraduationCap, Users, Search, CheckCircle2 } from 'lucide-react';

export default function SessionStudentAndTaskPicker({
    students,
    searchQuery,
    setSearchQuery,
    selectedStudents,
    setSelectedStudents,
    data,
    setData,
    errors,
    theoryTasks,
    practicalTasks,
}) {
    const filteredStudents = students?.filter(student => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return student.full_name?.toLowerCase().includes(query) || student.index_number?.toLowerCase().includes(query);
    }) || [];

    const toggleStudent = (student, isSelected) => {
        setSelectedStudents(
            isSelected
                ? selectedStudents.filter(s => s.id !== student.id)
                : [...selectedStudents, student]
        );
    };

    const toggleTask = (field, value, checked) => {
        const current = data[field] || [];
        setData(field, checked ? [...current, value] : current.filter(v => v !== value));
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col h-full">
                <label className="block text-base font-black text-slate-900 mb-2">
                    <Users className="w-5 h-5 inline mr-2 text-indigo-600" />
                    Assign Students <span className="text-red-600">*</span>
                </label>
                <p className="text-xs font-medium text-slate-500 mb-4">Select the students who will be attending this session.</p>

                <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by Index or Name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                    />
                </div>

                <div className="flex-1 max-h-[300px] overflow-y-auto border border-slate-200 rounded-xl bg-white p-2 space-y-1 custom-scrollbar">
                    {filteredStudents.map((student) => {
                        const isSelected = selectedStudents.some(s => s.id === student.id);
                        return (
                            <div
                                key={student.id}
                                onClick={() => toggleStudent(student, isSelected)}
                                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                    isSelected ? 'bg-indigo-50 border-indigo-500' : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-300'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm leading-tight">{student.full_name}</p>
                                        {student.index_number && <p className="text-xs font-medium text-slate-500 mt-0.5">Index: {student.index_number}</p>}
                                    </div>
                                    {isSelected
                                        ? <CheckCircle2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                        : <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex-shrink-0" />}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {selectedStudents.length > 0 && (
                    <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center justify-between">
                        <p className="text-sm font-bold text-indigo-900">{selectedStudents.length} student(s) selected</p>
                        <button type="button" onClick={() => setSelectedStudents([])} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
                            Clear All
                        </button>
                    </div>
                )}
                {errors.student_ids && <p className="text-xs text-red-600 font-bold mt-2">{errors.student_ids}</p>}
            </div>

            <div className="flex flex-col h-full border-t md:border-t-0 md:border-l border-slate-200 pt-6 md:pt-0 md:pl-8">
                <label className="block text-base font-black text-slate-900 mb-2">
                    <GraduationCap className="w-5 h-5 inline mr-2 text-indigo-600" />
                    Assign Tasks (Optional)
                </label>
                <p className="text-xs font-medium text-slate-500 mb-4">
                    Selected tasks will be automatically marked as completed for all selected students in this session.
                </p>

                <div className="flex-1 max-h-[350px] overflow-y-auto border border-slate-200 rounded-xl bg-slate-50 p-3 space-y-1 custom-scrollbar">
                    {data.session_type === 'Theory' ? (
                        theoryTasks?.length > 0 ? theoryTasks.map((task) => (
                            <label key={task.id} className="flex items-center space-x-3 p-2.5 hover:bg-white rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-200">
                                <input
                                    type="checkbox"
                                    value={task.id}
                                    checked={(data.task_ids || []).includes(task.id)}
                                    onChange={(e) => toggleTask('task_ids', task.id, e.target.checked)}
                                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                />
                                <span className="text-sm font-bold text-slate-700">{task.task_name}</span>
                            </label>
                        )) : <div className="p-6 text-center text-slate-400"><p className="text-sm font-bold">No theory tasks available.</p></div>
                    ) : (
                        practicalTasks?.length > 0 ? practicalTasks.map((taskName, index) => (
                            <label key={index} className="flex items-center space-x-3 p-2.5 hover:bg-white rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-200">
                                <input
                                    type="checkbox"
                                    value={taskName}
                                    checked={(data.task_names || []).includes(taskName)}
                                    onChange={(e) => toggleTask('task_names', taskName, e.target.checked)}
                                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                />
                                <span className="text-sm font-bold text-slate-700">{taskName}</span>
                            </label>
                        )) : <div className="p-6 text-center text-slate-400"><p className="text-sm font-bold">No practical tasks available.</p></div>
                    )}
                </div>
            </div>
        </div>
    );
}
