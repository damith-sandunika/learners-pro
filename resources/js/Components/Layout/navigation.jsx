import {
    LayoutDashboard, Building2, Users, GraduationCap, DollarSign, Car, BarChart3, Calendar,
    Settings, FileText, Award, CheckSquare, Bell, Rocket, CreditCard, Database,
    Landmark, BookOpen, MessageSquare, Palette, ClipboardList
} from 'lucide-react';

export const resolveRoute = (routeName) => {
    try {
        if (typeof window !== 'undefined' && typeof window.route === 'function') return window.route(routeName);
        if (typeof route === 'function') return route(routeName);
    } catch (e) { /* fallback */ }
    const parts = routeName.split('.');
    if (parts.length > 1 && parts[1] === 'index') return `/${parts[0]}`;
    return `/${parts.join('/')}`;
};

export const isRouteActive = (r, url) => {
    try {
        if (typeof window !== 'undefined' && typeof window.route === 'function' && typeof window.route().current === 'function') {
            return window.route().current(r.replace('.index', '.*') || r);
        }
        if (typeof route === 'function' && typeof route().current === 'function') {
            return route().current(r.replace('.index', '.*') || r);
        }
    } catch (e) { /* fallback */ }
    const segment = '/' + r.split('.')[0];
    return url === segment || url.startsWith(segment + '/');
};

const REPORT_CHILDREN = [
    { name: 'Payments Report', href: '/reports/payments' },
    { name: 'Pending Payments', href: '/reports/pending' },
    { name: 'Expenses Report', href: '/reports/expenses' },
    { name: 'Branch Summary', href: '/reports/branches' },
    { name: 'Performance Report', href: '/reports/performance' },
    { name: 'Vehicle Costs', href: '/reports/vehicles' },
];

const DSR_CHILDREN = [
    { name: 'DSR Report - 01', href: '/reports/dsr/dsr-01' },
    { name: 'DSR Report - 02', href: '/reports/dsr/dsr-02' },
    { name: 'DSR Report - 03', href: '/reports/dsr/dsr-03' },
    { name: 'DSR Report - 04', href: '/reports/dsr/dsr-04' },
    { name: 'DSR Report - 05', href: '/reports/dsr/dsr-05' },
];

const ACCOUNT_CHILDREN_OWNER = [
    { name: 'Daily Cash Book', href: '/cash-books' },
    { name: 'Cash Book Logs', href: '/cash-books/logs' },
    { name: 'Petty Cash', href: '/petty-cash?tab=expenses' },
    { name: 'Petty Cash Logs', href: '/petty-cash?tab=topups' },
    { name: 'Bank Accounts', href: '/bank-accounts' },
];

const ACCOUNT_CHILDREN_STAFF = [
    { name: 'Daily Cash Book', href: '/cash-books' },
    { name: 'Cash Book Logs', href: '/cash-books/logs' },
    { name: 'Petty Cash', href: '/petty-cash?tab=expenses' },
    { name: 'Petty Cash Logs', href: '/petty-cash?tab=topups' },
];

const BRANCH_LOGS_CHILDREN = [
    { name: 'Activity & Shift Logs', href: '/branch-logs?tab=logs' },
    { name: 'Re-Open Requests', href: '/branch-logs?tab=reopen_requests' },
];

const NOTIFICATION_CHILDREN = [
    { name: 'Notification Logs', href: '/notifications' },
    { name: 'Notification Templates', href: '/notification-templates' },
    { name: 'Top-Ups History', href: '/notifications/top-ups' },
];

const SESSION_CHILDREN = [
    { name: 'All Sessions', href: '/sessions' },
    { name: 'Theory Lessons', href: '/sessions/theory' },
    { name: 'Practice Lessons', href: '/sessions/practice' },
];

const EXAM_TRIAL_CHILDREN = [
    { name: 'Written Exams', href: '/exam-trials/written' },
    { name: 'Practical Trials', href: '/exam-trials/practical' },
];

const SETTINGS_CHILDREN = [
    { name: 'Bill Print Layout', href: '/layout-settings' },
    { name: 'General Settings', href: '/settings' },
    { name: 'License Categories', href: '/license-categories' },
];

export const getNavigationItems = (user) => {
    const userRole = user?.role;

    if (user?.is_saas_admin) {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Companies', route: 'saas-admin.companies.index', icon: <Building2 /> },
            { name: 'Company Owners', route: 'saas-admin.owners', icon: <Users /> },
            { name: 'Database Control', route: 'saas-admin.databases.index', icon: <Database /> },
            { name: 'Subscriptions', route: 'saas-admin.subscriptions', icon: <CreditCard /> },
            { name: 'SMS & Top-Ups', route: 'saas-admin.sms-topups', icon: <Bell /> },
            { name: 'Deploy & Provision', route: 'saas-admin.deploy', icon: <Rocket /> },
            { name: 'SaaS Settings', route: 'saas-admin.settings', icon: <Settings /> },
        ];
    }

    if (user?.is_owner || userRole === 'owner') {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
            { name: 'Payments', route: 'payments.index', icon: <DollarSign /> },
            { name: 'Branches', route: 'branches.index', icon: <Building2 /> },
            { name: 'Staff Management', route: 'users.index', icon: <Users /> },
            { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
            { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
            { name: 'Sessions', route: 'sessions.index', icon: <Calendar />, children: SESSION_CHILDREN },
            { name: 'Exam & Trial', route: 'exam-trials.written', icon: <CheckSquare />, children: EXAM_TRIAL_CHILDREN },
            { name: 'Order Corrections', route: 'change-logs.index', icon: <FileText /> },
            { name: 'Branch Logs', route: 'branch-logs.index', icon: <ClipboardList />, children: BRANCH_LOGS_CHILDREN },
            { name: 'Reports & Analytics', route: 'reports.index', icon: <BarChart3 />, children: REPORT_CHILDREN },
            { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText />, children: DSR_CHILDREN },
            { name: 'Account Section', route: 'cash-books.index', icon: <Landmark />, children: ACCOUNT_CHILDREN_OWNER },
            { name: 'Notifications', route: 'notifications.index', icon: <Bell />, children: NOTIFICATION_CHILDREN },
            { name: 'Settings', route: 'settings.index', icon: <Settings />, children: SETTINGS_CHILDREN },
        ];
    }

    if (user?.is_manager || userRole === 'manager') {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
            { name: 'Payments', route: 'payments.index', icon: <DollarSign /> },
            { name: 'Branch Staff', route: 'users.index', icon: <Users /> },
            { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
            { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
            { name: 'Sessions', route: 'sessions.index', icon: <Calendar />, children: SESSION_CHILDREN },
            { name: 'Exam & Trial', route: 'exam-trials.written', icon: <CheckSquare />, children: EXAM_TRIAL_CHILDREN },
            { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText />, children: DSR_CHILDREN },
            { name: 'Account Section', route: 'cash-books.index', icon: <BookOpen />, children: ACCOUNT_CHILDREN_STAFF },
            { name: 'Branch Settings', route: 'branch-settings.index', icon: <Settings /> },
        ];
    }

    if (userRole === 'staff') {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
            { name: 'Payments', route: 'payments.index', icon: <DollarSign /> },
            { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
            { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
            { name: 'Sessions', route: 'sessions.index', icon: <Calendar />, children: SESSION_CHILDREN },
            { name: 'Exam & Trial', route: 'exam-trials.written', icon: <CheckSquare />, children: EXAM_TRIAL_CHILDREN },
            { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText />, children: DSR_CHILDREN },
            { name: 'Account Section', route: 'cash-books.index', icon: <BookOpen />, children: ACCOUNT_CHILDREN_STAFF },
            { name: 'Notifications', route: 'notifications.index', icon: <Bell /> },
        ];
    }

    return [
        { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
        { name: 'Notifications', route: 'notifications.index', icon: <Bell /> },
    ];
};
