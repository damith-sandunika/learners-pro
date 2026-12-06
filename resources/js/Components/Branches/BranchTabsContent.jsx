import { Link } from '@inertiajs/react';
import { Users, GraduationCap, Car, Plus } from 'lucide-react';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', {
        style: 'currency',
        currency: 'LKR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function BranchTabsContent({ branch, activeTab, onAddVehicle }) {
    if (activeTab === 'students') {
        if (!branch.students?.length) {
            return (
                <div className="text-center py-12">
                    <GraduationCap className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-700">No students found in this branch.</p>
                </div>
            );
        }
        return (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-200/50 backdrop-blur-sm">
                        <tr>
                            {['Name', 'NIC', 'Phone', 'Status', 'Balance'].map(h => (
                                <th key={h} className="px-6 py-3 text-left text-xs text-slate-900 uppercase tracking-wider font-bold">{h}</th>
                            ))}
                            <th className="px-6 py-3 text-right text-xs text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {branch.students.map((student) => (
                            <tr key={student.id} className="hover:bg-white/60 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{student.full_name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{student.nic || '-'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{student.phone || '-'}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        student.status === 'active' ? 'bg-green-100 text-green-800 border border-green-300' :
                                        student.status === 'completed' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                                        'bg-gray-100 text-gray-800 border border-gray-300'
                                    }`}>
                                        {student.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">{formatCurrency(student.balance || 0)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <Link href={route('students.show', student.id)} className="text-blue-600 hover:text-blue-700">View</Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    if (activeTab === 'staff') {
        if (!branch.users?.length) {
            return (
                <div className="text-center py-12">
                    <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-700">No staff members found in this branch.</p>
                </div>
            );
        }
        return (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-200/50 backdrop-blur-sm">
                        <tr>
                            {['Name', 'Email', 'Role', 'Status'].map(h => (
                                <th key={h} className="px-6 py-3 text-left text-xs text-slate-900 uppercase tracking-wider font-bold">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {branch.users.map((user) => (
                            <tr key={user.id} className="hover:bg-white/60 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{user.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">
                                        {user.is_saas_admin ? 'Super Admin' : (user.role || 'Staff')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-300">
                                        Active
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-4 flex justify-end">
                <button
                    onClick={onAddVehicle}
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Vehicle</span>
                </button>
            </div>
            {branch.vehicles?.length ? (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                            <tr>
                                {['Vehicle Number', 'Model', 'Type', 'Last Service', 'Status'].map(h => (
                                    <th key={h} className="px-6 py-3 text-left text-xs text-slate-900 uppercase tracking-wider font-bold">{h}</th>
                                ))}
                                <th className="px-6 py-3 text-right text-xs text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {branch.vehicles.map((vehicle) => (
                                <tr key={vehicle.id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{vehicle.vehicle_number}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{vehicle.model}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{vehicle.type}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{formatDate(vehicle.last_service_date)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                            vehicle.is_active
                                                ? 'bg-green-100 text-green-800 border border-green-300'
                                                : 'bg-red-100 text-red-800 border border-red-300'
                                        }`}>
                                            {vehicle.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <Link href={route('vehicles.show', vehicle.id)} className="text-blue-600 hover:text-blue-700">View</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-12">
                    <Car className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-700">No vehicles found in this branch.</p>
                </div>
            )}
        </div>
    );
}
