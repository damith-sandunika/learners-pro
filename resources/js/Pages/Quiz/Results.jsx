import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { BookOpen, Eye, Award, Clock, User, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from 'react';

export default function Results({ results, filters }) {
    const resultsData = results?.data || [];
    const [expandedStudentId, setExpandedStudentId] = useState(null);

    // Group results by student
    const groupedResults = resultsData.reduce((acc, result) => {
        const studentId = result.student?.id || 'unknown';
        if (!acc[studentId]) {
            acc[studentId] = {
                student: result.student,
                results: []
            };
        }
        acc[studentId].results.push(result);
        return acc;
    }, {});
    
    const students = Object.values(groupedResults);

    const toggleStudent = (studentId) => {
        setExpandedStudentId(expandedStudentId === studentId ? null : studentId);
    };

    return (
        <AuthenticatedLayout>
            <Head title="Quiz Results" />
            <div className="space-y-6 max-w-7xl mx-auto">
                <div className="mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
                    {/* Geometric Pattern Right Side */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                        <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                            Quiz Results
                        </h2>
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">
                            View Examination Outcomes
                        </p>
                    </div>
                </div>

                {students.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                        {students.map((group) => {
                            const student = group.student;
                            const studentResults = group.results;
                            const studentId = student?.id || 'unknown';
                            const isExpanded = expandedStudentId === studentId;
                            
                            const totalExams = studentResults.length;
                            const passedExams = studentResults.filter(r => (r.score || 0) >= 50).length;

                            return (
                                <div key={studentId} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
                                    {/* Student Header (Accordion Toggle) */}
                                    <div 
                                        onClick={() => toggleStudent(studentId)}
                                        className="p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
                                                <User className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-black text-slate-900">
                                                    {student?.full_name || "Unknown Student"}
                                                </h3>
                                                <div className="flex items-center space-x-3 mt-1 text-sm font-semibold text-slate-500">
                                                    <span>{totalExams} Exams Taken</span>
                                                    <span>•</span>
                                                    <span className="text-emerald-600">{passedExams} Passed</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3 self-end sm:self-auto">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                                {isExpanded ? 'Hide Results' : 'View Results'}
                                            </span>
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Results List */}
                                    {isExpanded && (
                                        <div className="border-t border-slate-100 bg-slate-50/50 p-5">
                                            <div className="space-y-4">
                                                {studentResults.map((result) => {
                                                    const isPassed = (result?.score || 0) >= 50;
                                                    return (
                                                        <div
                                                            key={result.id}
                                                            className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:border-indigo-200 transition-all"
                                                        >
                                                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                                                <div className="flex-1">
                                                                    <div className="flex items-center space-x-3 mb-2">
                                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${isPassed ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"}`}>
                                                                            <Award className="w-4 h-4" />
                                                                        </div>
                                                                        <div>
                                                                            <h4 className="text-md font-bold text-slate-900">
                                                                                {result?.quiz?.title || "Examination"}
                                                                            </h4>
                                                                            <p className="text-xs font-semibold text-slate-500">
                                                                                {result?.completed_at ? new Date(result.completed_at).toLocaleDateString() : "N/A"}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex flex-wrap items-center gap-4 mt-3 ml-11">
                                                                        <div className="flex items-center space-x-1.5 text-slate-600">
                                                                            <Award className="w-3.5 h-3.5" />
                                                                            <span className="text-[11px] font-bold uppercase tracking-wider">
                                                                                Score: <span className={`font-black ml-1 ${isPassed ? "text-emerald-600" : "text-rose-600"}`}>
                                                                                    {parseFloat(result?.score || 0).toFixed(1)}%
                                                                                </span>
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center space-x-1.5 text-slate-600">
                                                                            <BookOpen className="w-3.5 h-3.5" />
                                                                            <span className="text-[11px] font-bold uppercase tracking-wider">
                                                                                {result?.correct_answers || 0} / {result?.total_questions || 0} correct
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center space-x-1.5 text-slate-600">
                                                                            <Clock className="w-3.5 h-3.5" />
                                                                            <span className="text-[11px] font-bold uppercase tracking-wider">
                                                                                {Math.floor((result?.time_taken || 0) / 60)}m {(result?.time_taken || 0) % 60}s
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center justify-end w-full sm:w-auto mt-2 sm:mt-0">
                                                                    <Link
                                                                        href={route("quiz.result", result.id)}
                                                                        className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-700 rounded-lg transition-colors text-sm font-bold"
                                                                    >
                                                                        <Eye className="w-4 h-4" />
                                                                        <span>View</span>
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
                        <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                        <h3 className="text-lg font-black text-slate-800 mb-2">
                            No Results Found
                        </h3>
                        <p className="text-sm font-semibold text-slate-500">
                            No quiz results available at this time.
                        </p>
                    </div>
                )}
                {/* Pagination */}{" "}
                {results?.links && Array.isArray(results.links) && (
                    <div className="flex justify-center mt-6">
                        {" "}
                        <div className="flex gap-1">
                            {" "}
                            {results.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || "#"}
                                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${link.active ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"} ${!link.url ? "opacity-50 cursor-not-allowed" : ""}`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}{" "}
                        </div>{" "}
                    </div>
                )}{" "}
            </div>{" "}
        </AuthenticatedLayout>
    );
}
