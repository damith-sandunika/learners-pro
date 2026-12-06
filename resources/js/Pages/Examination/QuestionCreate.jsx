import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { BookOpen, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import QuestionFormFields from '@/Components/Examination/QuestionFormFields';

export default function QuestionCreate({ quiz }) {
    const [previews, setPreviews] = useState({
        question_image: null,
        option_a_image: null,
        option_b_image: null,
        option_c_image: null,
        option_d_image: null,
    });

    const { data, setData, post, processing, errors } = useForm({
        quiz_id: quiz?.id || '',
        question_text: '',
        question_image: null,
        option_a: '',
        option_a_image: null,
        option_b: '',
        option_b_image: null,
        option_c: '',
        option_c_image: null,
        option_d: '',
        option_d_image: null,
        correct_option: '',
        explanation: '',
    });

    const handleImageChange = (field, file) => {
        if (!file) return;
        setData(field, file);
        const reader = new FileReader();
        reader.onloadend = () => setPreviews(prev => ({ ...prev, [field]: reader.result }));
        reader.readAsDataURL(file);
    };

    const handleRemoveImage = (field) => {
        setData(field, null);
        setPreviews(prev => ({ ...prev, [field]: null }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!quiz?.id) {
            alert('Quiz ID is missing. Please go back and try again.');
            return;
        }
        post(route('examination.questions.store', quiz.id), { preserveScroll: true, forceFormData: true });
    };

    const backHref = quiz ? route('examination.show', quiz.id) : route('examination.index');
    const backLink = (
        <Link href={backHref} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
            <ArrowLeft className="w-3.5 h-3.5" /><span>Back</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Add Question"
            pageSubtitle={`Add question to ${quiz?.title || 'Examination Paper'}`}
            headerActions={backLink}
        >
            <Head title="Add Question" />

            <div className="space-y-4 max-w-4xl mx-auto">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Question Information</h3>
                            <p className="text-sm text-slate-700">Add question text and images for question and options</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6" encType="multipart/form-data">
                        <QuestionFormFields
                            data={data}
                            setData={setData}
                            errors={errors}
                            previews={previews}
                            onImageChange={handleImageChange}
                            onRemoveImage={handleRemoveImage}
                        />
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link href={backHref} className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
                                {processing ? 'Adding...' : 'Add Question'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
