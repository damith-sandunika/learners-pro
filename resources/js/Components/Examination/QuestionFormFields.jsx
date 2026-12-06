import { Upload, X } from 'lucide-react';

export default function QuestionFormFields({ data, setData, errors, previews, onImageChange, onRemoveImage }) {
    const textareaCls = 'w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm resize-none';

    return (
        <>
            <div>
                <label htmlFor="question_text" className="block text-sm font-bold text-slate-900 mb-2">
                    Question Text <span className="text-red-600">*</span>
                </label>
                <textarea
                    id="question_text"
                    value={data.question_text}
                    onChange={(e) => setData('question_text', e.target.value)}
                    rows={4}
                    className={textareaCls}
                    placeholder="Enter the question text..."
                    required
                />
                {errors.question_text && <p className="mt-1 text-sm text-red-600">{errors.question_text}</p>}
            </div>

            <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Question Image (Optional)</label>
                <div className="flex items-center space-x-4">
                    {previews.question_image ? (
                        <div className="relative">
                            <img src={previews.question_image} alt="Question preview" className="max-w-md rounded-lg border-2 border-slate-300" />
                            <button type="button" onClick={() => onRemoveImage('question_image')} className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                            <div className="text-center">
                                <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                <span className="text-sm text-slate-700 font-medium">Click to upload question image</span>
                                <span className="text-xs text-slate-500 block mt-1">PNG, JPG, GIF up to 5MB</span>
                            </div>
                            <input type="file" accept="image/*" onChange={(e) => onImageChange('question_image', e.target.files[0])} className="hidden" />
                        </label>
                    )}
                </div>
                {errors.question_image && <p className="mt-1 text-sm text-red-600">{errors.question_image}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {['A', 'B', 'C', 'D'].map((option) => {
                    const key = option.toLowerCase();
                    const textKey = `option_${key}`;
                    const imgKey = `option_${key}_image`;
                    return (
                        <div key={option} className="space-y-3">
                            <label className="block text-sm font-bold text-slate-900">
                                Option {option} <span className="text-red-600">*</span>
                            </label>
                            <textarea
                                value={data[textKey]}
                                onChange={(e) => setData(textKey, e.target.value)}
                                rows={3}
                                className={textareaCls}
                                placeholder={`Enter option ${option}...`}
                                required
                            />
                            {errors[textKey] && <p className="text-sm text-red-600">{errors[textKey]}</p>}

                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Option {option} Image (Optional)</label>
                                {previews[imgKey] ? (
                                    <div className="relative">
                                        <img src={previews[imgKey]} alt={`Option ${option} preview`} className="w-full rounded-lg border-2 border-slate-300" />
                                        <button type="button" onClick={() => onRemoveImage(imgKey)} className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                                        <div className="text-center">
                                            <Upload className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                                            <span className="text-xs text-slate-700">Upload image</span>
                                        </div>
                                        <input type="file" accept="image/*" onChange={(e) => onImageChange(imgKey, e.target.files[0])} className="hidden" />
                                    </label>
                                )}
                                {errors[imgKey] && <p className="text-xs text-red-600 mt-1">{errors[imgKey]}</p>}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div>
                <label htmlFor="correct_option" className="block text-sm font-bold text-slate-900 mb-2">
                    Correct Answer <span className="text-red-600">*</span>
                </label>
                <select
                    id="correct_option"
                    value={data.correct_option}
                    onChange={(e) => setData('correct_option', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm"
                    required
                >
                    <option value="">Select Correct Answer</option>
                    {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>Option {o}</option>)}
                </select>
                {errors.correct_option && <p className="mt-1 text-sm text-red-600">{errors.correct_option}</p>}
            </div>

            <div>
                <label htmlFor="explanation" className="block text-sm font-bold text-slate-900 mb-2">Explanation (Optional)</label>
                <textarea
                    id="explanation"
                    value={data.explanation}
                    onChange={(e) => setData('explanation', e.target.value)}
                    rows={3}
                    className={textareaCls}
                    placeholder="Optional explanation for the correct answer..."
                />
                {errors.explanation && <p className="mt-1 text-sm text-red-600">{errors.explanation}</p>}
            </div>
        </>
    );
}
