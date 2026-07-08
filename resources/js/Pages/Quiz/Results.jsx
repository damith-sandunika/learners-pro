import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { BookOpen, Eye, Award, Clock } from "lucide-react";
export default function Results({ results, filters }) {
    const resultsData = results?.data || [];
    return (
        <AuthenticatedLayout>
            {" "}
            <Head title="Quiz Results" />{" "}
            <div className="space-y-6 max-w-7xl mx-auto">
                {" "}
                <div className="mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
                    {" "}
                    {/* Geometric Pattern Right Side */}{" "}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        {" "}
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>{" "}
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>{" "}
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>{" "}
                        <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>{" "}
                    </div>{" "}
                    <div className="relative z-10">
                        {" "}
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                            Quiz Results
                        </h2>{" "}
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">
                            View Examination Outcomes
                        </p>{" "}
                    </div>{" "}
                </div>{" "}
                {resultsData.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                        {" "}
                        {resultsData.map((result) => {
                            if (!result || !result.id) return null;
                            const isPassed = (result?.score || 0) >= 50;
                            return (
                                <div
                                    key={result.id}
                                    className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-all"
                                >
                                    {" "}
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        {" "}
                                        <div className="flex-1">
                                            {" "}
                                            <div className="flex items-center space-x-4 mb-3">
                                                {" "}
                                                <div
                                                    className={`w-12 h-12 rounded-xl flex items-center justify-center border ${isPassed ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"}`}
                                                >
                                                    {" "}
                                                    <Award className="w-6 h-6" />{" "}
                                                </div>{" "}
                                                <div>
                                                    {" "}
                                                    <h3 className="text-lg font-black text-slate-900">
                                                        {result?.quiz?.title ||
                                                            "Examination"}
                                                    </h3>{" "}
                                                    <p className="text-sm font-semibold text-slate-500">
                                                        {" "}
                                                        {result?.student
                                                            ?.full_name ||
                                                            "Unknown Student"}{" "}
                                                        •{" "}
                                                        {result?.completed_at
                                                            ? new Date(
                                                                  result.completed_at,
                                                              ).toLocaleDateString()
                                                            : "N/A"}{" "}
                                                    </p>{" "}
                                                </div>{" "}
                                            </div>{" "}
                                            <div className="flex flex-wrap items-center gap-4 mt-4">
                                                {" "}
                                                <div className="flex items-center space-x-1.5 text-slate-600">
                                                    {" "}
                                                    <Award className="w-4 h-4" />{" "}
                                                    <span className="text-xs font-bold uppercase tracking-wider">
                                                        {" "}
                                                        Score:{" "}
                                                        <span
                                                            className={`font-black ml-1 ${isPassed ? "text-emerald-600" : "text-rose-600"}`}
                                                        >
                                                            {" "}
                                                            {(
                                                                result?.score ||
                                                                0
                                                            ).toFixed(1)}
                                                            %{" "}
                                                        </span>{" "}
                                                    </span>{" "}
                                                </div>{" "}
                                                <div className="flex items-center space-x-1.5 text-slate-600">
                                                    {" "}
                                                    <BookOpen className="w-4 h-4" />{" "}
                                                    <span className="text-xs font-bold uppercase tracking-wider">
                                                        {" "}
                                                        {result?.correct_answers ||
                                                            0}{" "}
                                                        /{" "}
                                                        {result?.total_questions ||
                                                            0}{" "}
                                                        correct{" "}
                                                    </span>{" "}
                                                </div>{" "}
                                                <div className="flex items-center space-x-1.5 text-slate-600">
                                                    {" "}
                                                    <Clock className="w-4 h-4" />{" "}
                                                    <span className="text-xs font-bold uppercase tracking-wider">
                                                        {" "}
                                                        {Math.floor(
                                                            (result?.time_taken ||
                                                                0) / 60,
                                                        )}
                                                        m{" "}
                                                        {(result?.time_taken ||
                                                            0) % 60}
                                                        s{" "}
                                                    </span>{" "}
                                                </div>{" "}
                                            </div>{" "}
                                        </div>{" "}
                                        <div className="flex items-center w-full sm:w-auto justify-end border-t sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0 border-slate-100">
                                            {" "}
                                            <Link
                                                href={route(
                                                    "quiz.result",
                                                    result.id,
                                                )}
                                                className="p-2 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-lg transition-colors border border-slate-200 hover:border-indigo-200"
                                                title="View Details"
                                            >
                                                {" "}
                                                <Eye className="w-5 h-5" />{" "}
                                            </Link>{" "}
                                        </div>{" "}
                                    </div>{" "}
                                </div>
                            );
                        })}{" "}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
                        {" "}
                        <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />{" "}
                        <h3 className="text-lg font-black text-slate-800 mb-2">
                            No Results Found
                        </h3>{" "}
                        <p className="text-sm font-semibold text-slate-500">
                            No quiz results available at this time.
                        </p>{" "}
                    </div>
                )}{" "}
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
