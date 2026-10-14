'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileInput,
  User,
  LogOut,
  Clock,
  FileCheck,
  UserCircle2,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logoutAsync } from '@/store/authSlice';

const staffNavigation = [
  { name: 'Attendance', href: '/staff-attendance', icon: Clock },
  { name: 'Assigned Leads', href: '/assigned-leads', icon: LayoutDashboard },
  { name: 'Follow Up Leads', href: '/follow-up-leads', icon: FileInput },
  { name: 'Create Leads', href: '/create-leads', icon: FileCheck },
  { name: 'My Converted Leads', href: '/my-converted-leads', icon: Star },
  { name: 'Client Login', href: '/staff/client-logins', icon: FileCheck },
  { name: 'Profile', href: '/profile', icon: UserCircle2 },
];

export function StaffSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const isSupervisor = Array.isArray(user?.roles)
    ? user?.roles?.includes('SUPERVISOR')
    : user?.role === 'SUPERVISOR';

  const handleLogout = async () => {
    await dispatch(logoutAsync());
    router.push('/client-login');
  };

  return (
    <div className="flex h-full flex-col bg-gray-900 text-white w-64">
      <nav className="flex-1 space-y-2 px-4 py-4">
        {staffNavigation.map((item) => {
          if (item.name === 'Client Login' && !isSupervisor) {
            return null;
          }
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
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 transition-all mt-2 cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
}
