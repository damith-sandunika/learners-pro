import { Eye, EyeOff, FileText, XCircle } from "lucide-react";

export default function CredentialsModal({
    student,
    plainPassword,
    showPassword,
    setShowPassword,
    onClose,
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 md:p-4">
            <div className="rounded-2xl bg-white border-2 border-indigo-300 shadow-2xl p-4 md:p-8 max-w-md w-full max-h-[95vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-4 md:mb-6">
                    <h3 className="text-xl md:text-2xl font-bold text-slate-900">🔑 Student Credentials</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-all">
                        <XCircle className="w-5 h-5 text-slate-600" />
                    </button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">Username</label>
                        <div className="flex items-center space-x-2">
                            <p className="text-sm md:text-lg font-bold text-slate-900 flex-1 bg-white/50 px-3 py-2 rounded-lg border border-slate-300 break-all">
                                {student.username}
                            </p>
                            <button
                                onClick={() => navigator.clipboard.writeText(student.username)}
                                className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                title="Copy Username"
                            >
                                <FileText className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">Password</label>
                        <div className="flex items-center space-x-2">
                            <p className="text-sm md:text-lg font-bold text-slate-900 flex-1 bg-white/50 px-3 py-2 rounded-lg border border-slate-300 break-all">
                                {showPassword ? plainPassword || "Not available" : "••••••••"}
                            </p>
                            <button
                                onClick={() => setShowPassword(!showPassword)}
                                className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                title={showPassword ? "Hide Password" : "Show Password"}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            {showPassword && plainPassword && (
                                <button
                                    onClick={() => navigator.clipboard.writeText(plainPassword)}
                                    className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                    title="Copy Password"
                                >
                                    <FileText className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>
                    {student.email && (
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2">Email (Login)</label>
                            <p className="text-xs md:text-sm font-bold text-slate-900 bg-white/50 px-3 py-2 rounded-lg border border-slate-300 break-all">
                                {student.email}
                            </p>
                        </div>
                    )}
                </div>
                <div className="mt-6 pt-6 border-t border-slate-300">
                    <p className="text-xs font-bold text-slate-900 text-center">
                        ⚠️ Save these credentials securely. Password cannot be retrieved later.
                    </p>
                </div>
            </div>
        </div>
    );
}
