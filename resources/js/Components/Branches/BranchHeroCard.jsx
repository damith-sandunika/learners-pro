import { Building2, Users, GraduationCap, Car, Phone, Mail, MapPin } from 'lucide-react';

export default function BranchHeroCard({ branch }) {
    const stats = [
        { label: 'Students', icon: GraduationCap, color: 'text-indigo-600', count: branch.students?.length || branch.students_count || 0 },
        { label: 'Staff', icon: Users, color: 'text-green-600', count: branch.users?.length || branch.users_count || 0 },
        { label: 'Vehicles', icon: Car, color: 'text-yellow-600', count: branch.vehicles?.length || branch.vehicles_count || 0 },
    ];

    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-8">
                <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-6">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm overflow-hidden">
                            {branch.image ? (
                                <img src={branch.image} className="w-full h-full object-cover" alt={branch.name} />
                            ) : (
                                <Building2 className="w-10 h-10 text-white" />
                            )}
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-2">
                                {branch.name}
                            </h1>
                            <div className="space-y-2">
                                {branch.address && (
                                    <div className="flex items-center space-x-2 text-slate-700">
                                        <MapPin className="w-4 h-4" />
                                        <span>{branch.address}</span>
                                    </div>
                                )}
                                {branch.phone && (
                                    <div className="flex items-center space-x-2 text-slate-700">
                                        <Phone className="w-4 h-4" />
                                        <span>{branch.phone}</span>
                                    </div>
                                )}
                                {branch.email && (
                                    <div className="flex items-center space-x-2 text-slate-700">
                                        <Mail className="w-4 h-4" />
                                        <span>{branch.email}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        {stats.map(({ label, icon: Icon, color, count }) => (
                            <div key={label} className="text-center p-4 rounded-lg bg-white backdrop-blur-sm border border-white/40">
                                <div className="flex items-center justify-center mb-2">
                                    <Icon className={`w-6 h-6 ${color}`} />
                                </div>
                                <p className="text-xs text-slate-700 mb-1">{label}</p>
                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">{count}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
