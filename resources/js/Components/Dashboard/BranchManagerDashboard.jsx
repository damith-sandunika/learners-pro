import {
    GraduationCap, Wallet, CreditCard, TrendingDown, BookOpen, Users
} from 'lucide-react';

function BranchKpiCard({ title, value, subtitle, Icon, accent }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition-all flex items-center gap-3.5">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider truncate">{title}</p>
                <p className="text-base sm:text-lg font-black text-slate-900 truncate mt-0.5">{value}</p>
                {subtitle && <p className="text-[10px] text-slate-400 truncate">{subtitle}</p>}
            </div>
        </div>
    );
}

export default function BranchManagerDashboard({ displayStats, formatCurrency }) {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <BranchKpiCard title="Branch Students" value={displayStats.totalStudents} Icon={GraduationCap} accent="bg-indigo-50 text-indigo-600" />
            <BranchKpiCard title="Today's Collection" value={formatCurrency(displayStats.revenueToday)} Icon={Wallet} accent="bg-emerald-50 text-emerald-600" />
            <BranchKpiCard title="Pending Balances" value={formatCurrency(displayStats.pendingPayments)} Icon={CreditCard} accent="bg-rose-50 text-rose-600" />
            <BranchKpiCard title="Branch Expenses" value={formatCurrency(displayStats.totalExpenses)} subtitle="Selected period" Icon={TrendingDown} accent="bg-amber-50 text-amber-600" />
            <BranchKpiCard title="Net Cash Balance" value={formatCurrency(displayStats.cashBalance)} subtitle="Revenue minus expenses" Icon={BookOpen} accent="bg-sky-50 text-sky-600" />
            <BranchKpiCard title="Branch Staff" value={displayStats.totalStaff} Icon={Users} accent="bg-violet-50 text-violet-600" />
        </div>
    );
}
