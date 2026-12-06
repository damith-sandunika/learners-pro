import { Calendar, CheckCircle, Users } from 'lucide-react';

export default function BatchSummaryCard({
    title,
    emptyText,
    batchNoun,
    students,
    dateFormatted,
    icon: Icon,
    theme,
    isAdmin,
    onMarkResults,
}) {
    const isIndigo = theme === 'indigo';
    const headerBg = isIndigo ? 'bg-indigo-50' : 'bg-emerald-50';
    const iconBg = isIndigo ? 'bg-indigo-600' : 'bg-emerald-600';
    const circleBg = isIndigo ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600';
    const btnCls = isIndigo
        ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
        : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200';

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className={`flex items-center justify-between px-6 py-4 border-b border-slate-100 ${headerBg}`}>
                <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-base font-black text-slate-900">{title}</h2>
                        <p className="text-xs text-slate-500 font-medium">{students?.length || 0} students scheduled</p>
                    </div>
                </div>
            </div>
            <div className="p-6 text-center">
                {(!students || students.length === 0) ? (
                    <div className="py-8 text-center text-slate-400">
                        <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        <p className="text-sm font-bold">{emptyText}</p>
                    </div>
                ) : (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center space-y-4">
                        <div className={`w-16 h-16 ${circleBg} rounded-full flex items-center justify-center mb-2`}>
                            <Users className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900">
                            {students.length} Students Assigned
                        </h3>
                        <p className="text-slate-500 font-medium text-sm text-center max-w-sm">
                            A batch of {students.length} students is scheduled for the {batchNoun} on {dateFormatted}.
                        </p>
                        {isAdmin && (
                            <button
                                onClick={onMarkResults}
                                className={`mt-4 px-6 py-3 ${btnCls} text-white rounded-xl font-bold shadow-lg transition-all flex items-center gap-2`}
                            >
                                <CheckCircle className="w-5 h-5" />
                                Mark Results
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
