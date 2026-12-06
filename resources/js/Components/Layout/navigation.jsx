import {
    LayoutDashboard, Building2, Users, GraduationCap, DollarSign, Car, BarChart3, Calendar,
    Settings, FileText, Award, CheckSquare, Bell, Rocket, CreditCard, Database,
    Landmark, BookOpen, DoorOpen, MessageSquare, Palette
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

const CASH_BOOK_CHILDREN = [
    { name: 'Daily Cash Book', href: '/cash-books' },
    { name: 'Cash Book Logs', href: '/cash-books/logs' },
];

export const getNavigationItems = (user) => {
    const userRole = user?.role;

    if (user?.is_saas_admin) {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Companies', route: 'saas-admin.companies.index', icon: <Building2 /> },
            { name: 'Database Control', route: 'saas-admin.databases.index', icon: <Database /> },
            { name: 'System Users', route: 'users.index', icon: <Users /> },
            { name: 'Subscriptions', route: 'saas-admin.subscriptions', icon: <CreditCard /> },
            { name: 'Deploy & Provision', route: 'saas-admin.deploy', icon: <Rocket /> },
            { name: 'Notifications', route: 'notifications.index', icon: <Bell /> },
            { name: 'Notification Templates', route: 'notification-templates.index', icon: <MessageSquare /> },
            { name: 'Layout & Theme', route: 'layout-settings.index', icon: <Palette /> },
            { name: 'Global Settings', route: 'settings.index', icon: <Settings /> },
        ];
    }

    if (user?.is_owner || userRole === 'owner') {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Branches', route: 'branches.index', icon: <Building2 /> },
            { name: 'Branch Open / Close', route: 'branch-shifts.index', icon: <DoorOpen /> },
            { name: 'Staff Management', route: 'users.index', icon: <Users /> },
            { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
            { name: 'License Categories', route: 'license-categories.index', icon: <Award /> },
            { name: 'Financials', route: 'payments.index', icon: <DollarSign /> },
            { name: 'Bank Accounts', route: 'bank-accounts.index', icon: <Landmark /> },
            { name: 'Cash Book', route: 'cash-books.index', icon: <BookOpen />, children: CASH_BOOK_CHILDREN },
            { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
            { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
            { name: 'Sessions', route: 'sessions.index', icon: <Calendar /> },
            { name: 'Exam & Trial', route: 'exam-trials.index', icon: <CheckSquare /> },
            { name: 'Reports & Analytics', route: 'reports.index', icon: <BarChart3 />, children: REPORT_CHILDREN },
            { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText />, children: DSR_CHILDREN },
            { name: 'Notifications', route: 'notifications.index', icon: <Bell /> },
            { name: 'Notification Templates', route: 'notification-templates.index', icon: <MessageSquare /> },
            { name: 'Layout & Theme', route: 'layout-settings.index', icon: <Palette /> },
            { name: 'Company Settings', route: 'settings.index', icon: <Settings /> },
        ];
    }

    if (user?.is_manager || userRole === 'manager') {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Branch Open / Close', route: 'branch-shifts.index', icon: <DoorOpen /> },
            { name: 'Branch Staff', route: 'users.index', icon: <Users /> },
            { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
            { name: 'License Categories', route: 'license-categories.index', icon: <Award /> },
            { name: 'Financials', route: 'payments.index', icon: <DollarSign /> },
            { name: 'Cash Book', route: 'cash-books.index', icon: <BookOpen />, children: CASH_BOOK_CHILDREN },
            { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
            { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
            { name: 'Sessions', route: 'sessions.index', icon: <Calendar /> },
            { name: 'Exam & Trial', route: 'exam-trials.index', icon: <CheckSquare /> },
            { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText />, children: DSR_CHILDREN },
            { name: 'Notifications', route: 'notifications.index', icon: <Bell /> },
        ];
    }

    if (userRole === 'staff') {
        return [
            { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
            { name: 'Branch Open / Close', route: 'branch-shifts.index', icon: <DoorOpen /> },
            { name: 'Student Central', route: 'students.index', icon: <GraduationCap /> },
            { name: 'Financials', route: 'payments.index', icon: <DollarSign /> },
            { name: 'Cash Book', route: 'cash-books.index', icon: <BookOpen />, children: CASH_BOOK_CHILDREN },
            { name: 'Expenses', route: 'expenses.index', icon: <FileText /> },
            { name: 'Vehicles', route: 'vehicles.index', icon: <Car /> },
            { name: 'Sessions', route: 'sessions.index', icon: <Calendar /> },
            { name: 'Exam & Trial', route: 'exam-trials.index', icon: <CheckSquare /> },
            { name: 'DSR Reports', route: 'dsr-reports.index', icon: <FileText />, children: DSR_CHILDREN },
            { name: 'Notifications', route: 'notifications.index', icon: <Bell /> },
        ];
    }

    return [
        { name: 'Dashboard', route: 'dashboard', icon: <LayoutDashboard /> },
        { name: 'Notifications', route: 'notifications.index', icon: <Bell /> },
    ];
};
