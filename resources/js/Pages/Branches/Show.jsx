import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Users, GraduationCap, Car, Edit } from 'lucide-react';
import BranchHeroCard from '@/Components/Branches/BranchHeroCard';
import BranchTabsContent from '@/Components/Branches/BranchTabsContent';
import AddVehicleModal from '@/Components/Branches/AddVehicleModal';

export default function Show({ branch }) {
    const [activeTab, setActiveTab] = useState('students');
    const [showVehicleModal, setShowVehicleModal] = useState(false);

    const tabs = [
        { id: 'students', name: 'Students', icon: GraduationCap, count: branch.students?.length || branch.students_count || 0 },
        { id: 'staff', name: 'Staff', icon: Users, count: branch.users?.length || branch.users_count || 0 },
        { id: 'vehicles', name: 'Vehicles', icon: Car, count: branch.vehicles?.length || branch.vehicles_count || 0 },
    ];

    const editLink = (
        <Link
            href={route('branches.edit', branch.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
        >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Branch</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle={branch.name}
            pageSubtitle="Branch overview, enrolled students, staff & vehicles"
            headerActions={editLink}
        >
            <Head title={`Branch: ${branch.name}`} />

            <div className="space-y-4">
                <BranchHeroCard branch={branch} />

                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="border-b border-slate-200">
                        <nav className="flex -mb-px" aria-label="Tabs">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                                            isActive
                                                ? 'border-indigo-600 text-indigo-700 bg-white/60 font-semibold'
                                                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                                        }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span>{tab.name}</span>
                                        <span className={`ml-2 px-2 py-0.5 text-xs rounded-full font-semibold ${
                                            isActive ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="p-6">
                        <BranchTabsContent
                            branch={branch}
                            activeTab={activeTab}
                            onAddVehicle={() => setShowVehicleModal(true)}
                        />
                    </div>
                </div>
            </div>

            {showVehicleModal && (
                <AddVehicleModal branchId={branch.id} onClose={() => setShowVehicleModal(false)} />
            )}
        </AuthenticatedLayout>
    );
}
