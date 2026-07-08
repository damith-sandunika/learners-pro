import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import { DollarSign, Calendar } from "lucide-react";
export default function Salaries({ expenses }) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };
    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };
    return (
        <AuthenticatedLayout>
            {" "}
            <Head title="My Salaries - Sisila Driving Training School" />{" "}
            <div className="space-y-6 max-w-7xl mx-auto">
                {" "}
                <div className="mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
                    {" "}
                    {/* Geometric Pattern Right Side */}{" "}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        {" "}
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>{" "}
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>{" "}
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>{" "}
                        <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>{" "}
                    </div>{" "}
                    <div className="relative z-10">
                        {" "}
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                            My Salaries
                        </h2>{" "}
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">
                            Salary History & Payments
                        </p>{" "}
                    </div>{" "}
                </div>{" "}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    {" "}
                    <div className="p-5 border-b border-slate-100 flex items-center space-x-3">
                        {" "}
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center border border-emerald-100">
                            {" "}
                            <DollarSign className="w-5 h-5 text-emerald-600" />{" "}
                        </div>{" "}
                        <div>
                            {" "}
                            <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">
                                Salary History
                            </h3>{" "}
                            <p className="text-xs font-semibold text-slate-500 mt-0.5">
                                View all your salary payments from Sisila
                                Driving Training School
                            </p>{" "}
                        </div>{" "}
                    </div>{" "}
                    <div className="overflow-x-auto">
                        {" "}
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            {" "}
                            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500">
                                {" "}
                                <tr>
                                    {" "}
                                    <th className="px-5 py-3 font-bold text-xs uppercase tracking-wider">
                                        Date
                                    </th>{" "}
                                    <th className="px-5 py-3 font-bold text-xs uppercase tracking-wider text-right">
                                        Amount
                                    </th>{" "}
                                    <th className="px-5 py-3 font-bold text-xs uppercase tracking-wider">
                                        Description
                                    </th>{" "}
                                    <th className="px-5 py-3 font-bold text-xs uppercase tracking-wider">
                                        Reference Period
                                    </th>{" "}
                                </tr>{" "}
                            </thead>{" "}
                            <tbody className="divide-y divide-slate-100">
                                {" "}
                                {expenses &&
                                expenses.data &&
                                expenses.data.length > 0 ? (
                                    expenses.data.map((expense) => (
                                        <tr
                                            key={expense.id}
                                            className="hover:bg-slate-50 transition-colors"
                                        >
                                            {" "}
                                            <td className="px-5 py-4">
                                                {" "}
                                                <div className="flex items-center space-x-2">
                                                    {" "}
                                                    <Calendar className="w-4 h-4 text-slate-400" />{" "}
                                                    <span className="font-semibold text-slate-700">
                                                        {" "}
                                                        {formatDate(
                                                            expense.expense_date,
                                                        )}{" "}
                                                    </span>{" "}
                                                </div>{" "}
                                            </td>{" "}
                                            <td className="px-5 py-4 font-black text-emerald-600 text-right">
                                                {" "}
                                                {formatCurrency(
                                                    expense.amount,
                                                )}{" "}
                                            </td>{" "}
                                            <td className="px-5 py-4 font-semibold text-slate-700">
                                                {" "}
                                                {expense.description ||
                                                    "Salary Payment"}{" "}
                                            </td>{" "}
                                            <td className="px-5 py-4 font-semibold text-slate-700">
                                                {" "}
                                                {expense.reference_period ||
                                                    "-"}{" "}
                                            </td>{" "}
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        {" "}
                                        <td
                                            colSpan="4"
                                            className="px-5 py-12 text-center"
                                        >
                                            {" "}
                                            <div className="flex flex-col items-center justify-center">
                                                {" "}
                                                <DollarSign className="w-12 h-12 text-slate-200 mb-4" />{" "}
                                                <p className="text-sm font-black text-slate-800 mb-1">
                                                    No salary records found
                                                </p>{" "}
                                                <p className="text-xs font-semibold text-slate-500">
                                                    Your salary history will
                                                    appear here once payments
                                                    are recorded.
                                                </p>{" "}
                                            </div>{" "}
                                        </td>{" "}
                                    </tr>
                                )}{" "}
                            </tbody>{" "}
                        </table>{" "}
                    </div>{" "}
                    {/* Pagination */}{" "}
                    {expenses &&
                        expenses.links &&
                        expenses.links.length > 3 && (
                            <div className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                                {" "}
                                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    {" "}
                                    Showing {expenses.from} to {expenses.to} of{" "}
                                    {expenses.total} results{" "}
                                </div>{" "}
                                <div className="flex gap-1">
                                    {" "}
                                    {expenses.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || "#"}
                                            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${link.active ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"} ${!link.url ? "opacity-50 cursor-not-allowed" : ""}`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ))}{" "}
                                </div>{" "}
                            </div>
                        )}{" "}
                </div>{" "}
            </div>{" "}
        </AuthenticatedLayout>
    );
}
