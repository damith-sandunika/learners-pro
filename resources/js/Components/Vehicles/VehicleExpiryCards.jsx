import { Shield, FileText, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const getExpiryStatus = (date, label) => {
    if (!date) return null;
    const days = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border-2 border-red-500">
                <AlertCircle className="w-3 h-3 mr-1" />{label} Expired
            </span>
        );
    }
    if (days <= 7) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border-2 border-orange-500">
                <AlertCircle className="w-3 h-3 mr-1" />{label} Expires in {days} {days === 1 ? 'day' : 'days'}
            </span>
        );
    }
    if (days <= 30) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-800 border-2 border-yellow-500">
                <Clock className="w-3 h-3 mr-1" />{label} Expires in {days} days
            </span>
        );
    }
    return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border-2 border-green-500">
            <CheckCircle2 className="w-3 h-3 mr-1" />{label} Active
        </span>
    );
};

export default function VehicleExpiryCards({ vehicle }) {
    const cards = [
        { title: 'License Expiry', label: 'License', date: vehicle.license_expiry, icon: FileText, grad: 'from-blue-500 to-blue-600' },
        { title: 'Insurance Expiry', label: 'Insurance', date: vehicle.insurance_expiry, icon: Shield, grad: 'from-green-500 to-green-600' },
        { title: 'Emission Test', label: 'Emission Test', date: vehicle.emission_test_expiry, icon: CheckCircle2, grad: 'from-purple-500 to-purple-600' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cards.map(({ title, label, date, icon: Icon, grad }) => (
                <div key={title} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center shadow-sm`}>
                                <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-600">{title}</h4>
                                <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">{formatDate(date)}</p>
                            </div>
                        </div>
                    </div>
                    {getExpiryStatus(date, label)}
                </div>
            ))}
        </div>
    );
}
