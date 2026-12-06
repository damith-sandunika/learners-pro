import { Archive, Award } from "lucide-react";

export default function LicenseIssuedTab({ student, isAdmin, formatDate, onArchive }) {
    return (
        <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6 text-center">
                {!student.is_archived ? (
                    <div className="space-y-6 py-4">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-2">
                            <Award className="w-10 h-10 text-green-600" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900">
                            License Issued Successfully!
                        </h3>
                        <p className="text-sm font-medium text-slate-500 max-w-md mx-auto">
                            The student has successfully completed all stages. You can now finish the process to remove the student from the active list. Their details will be saved for reports.
                        </p>
                        {isAdmin && (
                            <button
                                onClick={onArchive}
                                className="inline-flex items-center space-x-2 px-8 py-3.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-all duration-200 shadow-md hover:shadow-xl mt-4"
                            >
                                <Archive className="w-5 h-5" />
                                <span>Finish Now</span>
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="p-6 md:p-8 bg-slate-50 border border-slate-200 rounded-xl text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-200 mb-4">
                            <Archive className="w-8 h-8 text-slate-500" />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 mb-2">Process Completed</h3>
                        <p className="text-sm font-medium text-slate-600 mb-4 max-w-md mx-auto">
                            This student has been successfully processed and removed from the active student central list. Details are preserved for reporting.
                        </p>
                        {student.archived_at && (
                            <p className="text-xs font-bold text-slate-400">
                                Completed on: {formatDate(student.archived_at)}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
