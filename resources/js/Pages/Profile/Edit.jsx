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
            pageTitle="Profile & Account"
            pageSubtitle="Update your personal profile information and security password"
        >
            <Head title="Profile" />

            <div className="mx-auto max-w-4xl space-y-4">
                {!isStudent && (
                    <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>
                )}

                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                    <UpdatePasswordForm className="max-w-xl" />
                </div>

                {!isStudent && (
                    <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
