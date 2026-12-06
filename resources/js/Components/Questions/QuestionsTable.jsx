import { Link, router } from '@inertiajs/react';
import { Trash2, BookOpen } from 'lucide-react';

export default function QuestionsTable({ questions, onDelete }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-200/50 backdrop-blur-sm">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Question</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Options</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Correct Answer</th>
                            <th className="px-6 py-3 text-right text-xs font-bold text-slate-900 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {questions.data && questions.data.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <BookOpen className="w-16 h-16 text-slate-400 mb-4" />
                                        <p className="text-slate-700 font-medium text-lg mb-1">No questions found</p>
                                        <p className="text-slate-600 text-sm mb-3">Create your first theory quiz question to get started.</p>
                                        <Link href={route('questions.create')} className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl">
                                            <BookOpen className="w-4 h-4" />
                                            <span>Add First Question</span>
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            questions.data?.map((question) => (
                                <tr key={question.id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-medium text-slate-900">{question.question_text}</p>
                                        {question.explanation && (
                                            <p className="text-xs text-slate-600 mt-1 italic">Explanation: {question.explanation}</p>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1 text-sm text-slate-700">
                                            <div><span className="font-bold text-slate-900">A:</span> {question.option_a}</div>
                                            <div><span className="font-bold text-slate-900">B:</span> {question.option_b}</div>
                                            <div><span className="font-bold text-slate-900">C:</span> {question.option_c}</div>
                                            <div><span className="font-bold text-slate-900">D:</span> {question.option_d}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                            {question.correct_option}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => onDelete(question.id)} className="text-red-600 hover:text-red-900">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {questions.links && questions.links.length > 3 && (
                <div className="px-6 py-4 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-700">Showing {questions.from} to {questions.to} of {questions.total} questions</div>
                        <div className="flex space-x-2">
                            {questions.links.map((link, index) => (
                                <button
                                    key={index}
                                    onClick={() => link.url && router.get(link.url)}
                                    disabled={!link.url}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                                        link.active
                                            ? 'bg-indigo-600 text-white'
                                            : link.url
                                                ? 'bg-white/60 text-slate-900 border border-slate-300 hover:bg-white/80'
                                                : 'bg-white text-slate-400 cursor-not-allowed'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
