import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    // Check if user is a student
    const isStudent = user?.is_student || false;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl md:text-2xl font-bold leading-tight text-slate-900">
                    Settings - Sisira Driving Training School
                </h2>
            }
        >
            <Head title="Settings - Sisira Driving Training School" />

            <div className="py-6 md:py-12">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    {/* Update Profile Information - Hidden for Students */}
                    {!isStudent && (
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6 md:p-8">
                            <UpdateProfileInformationForm
                                mustVerifyEmail={mustVerifyEmail}
                                status={status}
                                className="max-w-xl"
                            />
                        </div>
                    )}

                    {/* Update Password - Always Visible */}
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6 md:p-8">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    {/* Delete Account - Hidden for Students */}
                    {!isStudent && (
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6 md:p-8">
                            <DeleteUserForm className="max-w-xl" />
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
