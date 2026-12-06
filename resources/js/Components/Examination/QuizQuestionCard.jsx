import { Link } from '@inertiajs/react';
import { Edit, Trash2 } from 'lucide-react';

export default function QuizQuestionCard({ question, index, onDelete }) {
    return (
        <div className="rounded-lg bg-white backdrop-blur-sm border border-slate-300 p-4 hover:bg-white/60 transition-all">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                        <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                            {index + 1}
                        </span>
                        <div className="flex-1">
                            <p className="text-slate-900 font-medium">{question.question_text}</p>
                            {question.question_image && (
                                <img
                                    src={`/storage/${question.question_image}`}
                                    alt="Question"
                                    className="mt-2 max-w-md rounded-lg border-2 border-slate-400 shadow-md"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                        {['A', 'B', 'C', 'D'].map((option) => {
                            const optionKey = option.toLowerCase();
                            const optionText = question[`option_${optionKey}`] || `Option ${option} text missing`;
                            const optionImage = question[`option_${optionKey}_image`];
                            const isCorrect = question.correct_option === option;

                            return (
                                <div key={option} className={`p-3 rounded-lg border-2 ${isCorrect ? 'bg-green-50 border-green-500' : 'bg-white/50 border-slate-300'}`}>
                                    <div className="flex items-start space-x-2">
                                        <span className={`font-bold ${isCorrect ? 'text-green-700' : 'text-slate-700'}`}>{option}:</span>
                                        <div className="flex-1">
                                            <p className={`text-sm ${isCorrect ? 'text-green-900 font-semibold' : 'text-slate-900'}`}>{optionText}</p>
                                            {optionImage && (
                                                <img
                                                    src={`/storage/${optionImage}`}
                                                    alt={`Option ${option}`}
                                                    className="mt-2 max-w-xs rounded-lg border-2 border-slate-400 shadow-md"
                                                    onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                    <Link href={route('examination.questions.edit', question.id)} className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all" title="Edit Question">
                        <Edit className="w-4 h-4" />
                    </Link>
                    <button onClick={() => onDelete(question.id)} className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all" title="Delete Question">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
