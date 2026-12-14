'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  KeyRound,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../../lib/auth-context';
import { useToast } from '../Toast';

interface ProfileMenuProps {
  context: 'admin' | 'landing';
}

export function ProfileMenu({ context }: ProfileMenuProps) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  if (!user) return null;

  const initial = (user.name || 'A').charAt(0).toUpperCase();
  const roleLabel =
    user.role.toLowerCase() === 'admin'
      ? 'SUPER_ADMIN'
      : user.role.toUpperCase();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    toast.info('Signed out successfully.');
    if (context === 'admin') {
      router.replace('/mc-portal/auth');
    }
  };

  const renderAvatar = (sizeClass: string) =>
    user.avatar ? (
      <img
        src={user.avatar}
        alt={user.name || 'Admin'}
        className={`${sizeClass} rounded-full object-cover ring-2 ring-[#11B5E3]/45 bg-white shrink-0`}
      />
    ) : (
      <div
        className={`${sizeClass} rounded-full ownora-blue-gradient text-white font-bold flex items-center justify-center ring-2 ring-[#11B5E3]/45 shrink-0`}
      >
        {initial}
      </div>
    );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label="Open profile menu"
        className="inline-flex items-center gap-1.5 rounded-full p-0.5 hover:bg-slate-100/80 transition-colors cursor-pointer"
      >
        {renderAvatar('h-9 w-9 text-sm')}
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform duration-150 ${
            menuOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {menuOpen ? (
        <div className="absolute right-0 mt-2 w-[208px] sm:mt-2.5 sm:w-[268px] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white ring-1 ring-slate-200/85 overflow-hidden z-50 drop-shadow-lg">
          {/* Identity Header */}
          <div className="p-3 sm:p-4 bg-white">
            <div className="flex items-center gap-2.5 sm:gap-3">
              {renderAvatar('h-9 w-9 sm:h-11 sm:w-11 text-sm sm:text-base')}
              <div className="min-w-0">
                <p className="text-[13px] sm:text-sm font-bold text-slate-900 truncate">
                  {user.name || 'Super Admin'}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>

            <div className="mt-2 sm:mt-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F8FC] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-[#0284C7]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>{roleLabel}</span>
              </span>
            </div>
          </div>

          {/* Menu Links */}
          <div className="divide-y divide-slate-100 border-t border-slate-100 text-[13px] sm:text-[13.5px]">
            {context === 'landing' ? (
              <Link
                href="/admin/dashboard"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0162FD] transition-colors"
              >
                <LayoutDashboard className="h-4 w-4 text-[#0284C7] shrink-0" />
                <span>Dashboard</span>
              </Link>
            ) : null}
            <Link
              href="/admin/profile"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0162FD] transition-colors"
            >
              <UserCog className="h-4 w-4 text-slate-500 shrink-0" />
              <span>Profile</span>
            </Link>

            <Link
              href="/admin/change-password"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0162FD] transition-colors"
            >
              <KeyRound className="h-4 w-4 text-slate-500 shrink-0" />
              <span>Change Password</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 font-semibold text-red-600 hover:bg-red-50/70 transition-colors cursor-pointer text-left"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
