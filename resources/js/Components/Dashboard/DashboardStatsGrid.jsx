import { Building2, DollarSign, GraduationCap, TrendingDown, TrendingUp, UserPlus, Users } from 'lucide-react';

function StatCard({ title, value, subtitle, Icon, gradient, borderClass = 'border-slate-200', valueClass = 'text-slate-900' }) {
    return (
        <div className={`group relative overflow-hidden rounded-xl bg-white border shadow-xs hover:shadow-md transition-all duration-200 ${borderClass}`}>
            <div className="p-3.5 sm:p-4 flex items-center gap-3">
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center shadow-xs shrink-0`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="text-[10px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">{title}</h3>
                    <p className={`text-sm sm:text-lg font-black truncate mt-0.5 ${valueClass}`}>{value}</p>
                    {subtitle && <p className="text-[10px] text-slate-400 truncate">{subtitle}</p>}
                </div>
            </div>
        </div>
    );
}

export default function DashboardStatsGrid({ isSaasAdmin, displayStats, formatCurrency }) {
    return (
        <>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                {isSaasAdmin ? (
                    <>
                        <StatCard title="Total Branches" value={displayStats.totalBranches} Icon={Building2} gradient="from-indigo-500 to-purple-600" />
                        <StatCard title="Today's Registrations" value={displayStats.todayRegistrations ?? displayStats.totalStudents} Icon={GraduationCap} gradient="from-green-500 to-emerald-600" />
                        <StatCard title="Today's Revenue" value={formatCurrency(displayStats.revenueToday ?? displayStats.totalRevenue)} Icon={DollarSign} gradient="from-yellow-500 to-orange-600" />
                        <StatCard title="Pending Payments" value={formatCurrency(displayStats.pendingPayments)} Icon={UserPlus} gradient="from-pink-500 to-rose-600" />
                    </>
                ) : (
                    <>
                        <StatCard title="Total Students" value={displayStats.totalStudents} Icon={GraduationCap} gradient="from-indigo-500 to-purple-600" />
                        <StatCard title="Revenue Today" value={formatCurrency(displayStats.revenueToday)} Icon={DollarSign} gradient="from-green-500 to-emerald-600" />
                        <StatCard title="Total Staff" value={displayStats.totalStaff} Icon={Users} gradient="from-yellow-500 to-orange-600" />
                        <StatCard title="Pending Payments" value={formatCurrency(displayStats.pendingPayments)} Icon={DollarSign} gradient="from-pink-500 to-rose-600" />
                    </>
                )}
            </div>

            {!isSaasAdmin && (
                <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-2 mt-3 sm:mt-0">
                    <StatCard
                        title="Total Expenses"
                        value={formatCurrency(displayStats.totalExpenses)}
                        subtitle="Selected time range"
                        Icon={TrendingDown}
                        gradient="from-red-500 to-rose-600"
                    />
                    <StatCard
                        title="Total Balance"
                        value={formatCurrency(displayStats.cashBalance)}
                        subtitle="Cash In Hand (Cash Revenue - Expenses)"
                        Icon={TrendingUp}
                        gradient={displayStats.cashBalance < 0 ? 'from-red-500 to-rose-600' : 'from-green-500 to-emerald-600'}
                        borderClass={displayStats.cashBalance < 0 ? 'border-red-300' : 'border-green-300'}
                        valueClass={displayStats.cashBalance < 0 ? 'text-red-600' : 'text-green-600'}
                    />
                </div>
            )}
        </>
    );
}
