import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';
import StudentsFilterBar from '@/Components/Students/StudentsFilterBar';
import StudentsTable from '@/Components/Students/StudentsTable';

export default function Index({ students, filters, branches }) {
    const user = usePage().props.auth.user;
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [branchFilter, setBranchFilter] = useState(filters?.branch_id || '');
    const [licenseCategoryFilter, setLicenseCategoryFilter] = useState(filters?.license_category || '');
    const [sortBy, setSortBy] = useState(filters?.sort_by || 'created_at');
    const [sortOrder, setSortOrder] = useState(filters?.sort_order || 'desc');
    const [deleteStudentId, setDeleteStudentId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const fetchStudents = (overrides = {}) => {
        router.get(route('students.index'), {
            search: search || null,
            status: statusFilter || null,
            branch_id: branchFilter || null,
            license_category: licenseCategoryFilter || null,
            sort_by: sortBy,
            sort_order: sortOrder,
            ...overrides,
        }, { preserveState: true, replace: true });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchStudents();
    };

    const handleSort = (column) => {
        const newOrder = sortBy === column && sortOrder === 'asc' ? 'desc' : 'asc';
        setSortBy(column);
        setSortOrder(newOrder);
        fetchStudents({ sort_by: column, sort_order: newOrder });
    };

    const registerBtn = (
        <Link
            href={route('students.create')}
            className="inline-flex items-center px-3.5 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-xs text-white shadow-xs transition-all"
        >
            Register Student
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Students"
            pageSubtitle="Manage enrolled students, packages, balances & profiles"
            headerActions={registerBtn}
        >
            <Head title="Students" />

            <div className="space-y-4">
                <StudentsFilterBar
                    user={user}
                    branches={branches}
                    search={search}
                    setSearch={setSearch}
                    branchFilter={branchFilter}
                    setBranchFilter={setBranchFilter}
                    licenseCategoryFilter={licenseCategoryFilter}
                    setLicenseCategoryFilter={setLicenseCategoryFilter}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    onSubmit={handleSearch}
                />

                <StudentsTable
                    students={students}
                    user={user}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    onDeleteClick={(id) => {
                        setDeleteStudentId(id);
                        setShowDeleteModal(true);
                    }}
                />
            </div>

            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeleteStudentId(null);
                }}
                onConfirm={() => {
                    setDeleting(true);
                    router.delete(route('students.destroy', deleteStudentId), {
                        preserveScroll: true,
                        onSuccess: () => {
                            setShowDeleteModal(false);
                            setDeleteStudentId(null);
                            setDeleting(false);
                        },
                        onError: () => setDeleting(false),
                    });
                }}
                title="Delete Student"
                message="Are you sure you want to delete this student? All associated data (payments, sessions, documents) will be permanently deleted."
                itemName="student"
                processing={deleting}
            />
        </AuthenticatedLayout>
    );
}
