'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    FileInput,
    UserRoundCog,
    UserCheck,
    LocateFixed,
    SwatchBook,
    BarChart3,
    LogOut,
    User,
    FileCheck,
    Building,
    UserCog,
    ScanEye,
    Target,
    Clock,
    Image as ImageIcon,
    Globe
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logoutAsync } from '@/store/authSlice';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Company Location', href: '/locations', icon: LocateFixed },
    { name: 'Loan Type', href: '/loan-types', icon: SwatchBook },
    { name: 'Partner Bank', href: '/partner-banks', icon: Building },
    { name: 'Sales Manager', href: '/sms', icon: UserCog },
    { name: 'Leads', href: '/leads', icon: FileInput },
    { name: 'Contact Leads', href: '/contact-leads', icon: Globe },
    { name: 'Client Login', href: '/client-logins', icon: FileCheck },
    { name: 'Users', href: '/users', icon: Users },
    { name: 'Update Password', href: '/update-password', icon: ScanEye },
    { name: 'Attendance', href: '/attendance', icon: Clock },
    { name: 'Field Visit', href: '/field-visit', icon: Target },
    { name: 'Roles', href: '/roles', icon: UserRoundCog },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Gallery Upload', href: '/gallery-admin', icon: ImageIcon },
];

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.auth);

    const handleLogout = async () => {
        await dispatch(logoutAsync());
        router.push('/login');
    };

    return (
        <div className="flex h-full overflow-y-auto flex-col bg-gray-900 text-white w-64">
            {/* <div className="flex items-center justify-center h-16 shrink-0 px-4 bg-gray-800">
                <h1 className="text-xl font-bold">Admin Panel</h1>
            </div> */}

            <nav className="flex-1 space-y-2 px-4 py-4">
                {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-gray-800',
                                isActive ? 'bg-blue-600 text-white' : 'text-gray-300'
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="shrink-0 border-t border-gray-700 p-4">
                <div className="flex items-center gap-3 px-3 py-2">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full">
                        <User className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white">{user?.name || 'User'}</p>
                        <p className="text-sm text-gray-400 truncate">{user?.email || 'user@example.com'}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 transition-all mt-2 cursor-pointer">
                    <LogOut className="w-5 h-5" />
                    Logout
                </button>
            </div>
        </div>
    );
}