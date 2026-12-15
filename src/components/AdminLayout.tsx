'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import gsap from 'gsap';
import {
  Activity,
  CircleHelp,
  FileText,
  History,
  Package,
  Percent,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Tags,
  Wallet,

  Bell,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Gift,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Settings,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { adminApi } from '../lib/api';
import { queryKeys } from '../lib/queries';
import { BrandLogo } from './BrandLogo';
import { useToast } from './Toast';
import { NotificationBell } from './NotificationBell';
import { ProfileMenu } from './common/ProfileMenu';
import { usePublicSiteSettingsQuery } from '../lib/queries';

interface SidebarSubItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  to?: string;
  children?: SidebarSubItem[];
}

const SIDEBAR_ITEMS: SidebarMenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    to: '/admin/dashboard',
  },
  {
    id: 'users',
    label: 'Users',
    icon: Users,
    to: '/admin/users',
  },
  {
    id: 'records',
    label: 'Purchases & Assets',
    icon: Activity,
    children: [
      { to: '/admin/purchases', label: 'All Purchases', icon: ShoppingBag },
      { to: '/admin/assets', label: 'All Assets', icon: Wallet },
      { to: '/admin/warranties', label: 'Warranties', icon: ShieldCheck },
    ],
  },
  {
    id: 'catalog',
    label: 'Catalog',
    icon: Layers,
    children: [
      { to: '/admin/categories', label: 'Categories', icon: Tags },
      { to: '/admin/brands', label: 'Brands', icon: Tag },
      { to: '/admin/taxes', label: 'Taxes / VAT', icon: Percent },
    ],
  },
  {
    id: 'subscriptions',
    label: 'Subscriptions',
    icon: CreditCard,
    children: [
      { to: '/admin/plans', label: 'Plans', icon: Package },
      { to: '/admin/subscriptions', label: 'Subscription History', icon: History },
    ],
  },
  {
    id: 'referrals',
    label: 'Referrals',
    icon: Gift,
    to: '/admin/referrals',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: Bell,
    to: '/admin/notifications',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    children: [
      { to: '/admin/settings', label: 'General Settings', icon: SlidersHorizontal },
      { to: '/admin/email-settings', label: 'Email Settings', icon: Mail },
      { to: '/admin/policy', label: 'Page Settings', icon: FileText },
      { to: '/admin/faq', label: 'FAQ', icon: CircleHelp },
    ],
  },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: site } = usePublicSiteSettingsQuery();

  const [mobileOpen, setMobileOpen] = useState(false);
  // The sidebar is always expanded (no collapse control).
  const sidebarCollapsed = false;
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    records: true,
    catalog: true,
    subscriptions: false,
    settings: false,
  });

  useEffect(() => {
    const activeGroup = SIDEBAR_ITEMS.find((item) =>
      item.children?.some(
        (child) => pathname === child.to || pathname.startsWith(`${child.to}/`),
      ),
    );
    if (activeGroup) {
      setExpandedGroups((prev) => ({ ...prev, [activeGroup.id]: true }));
    }
  }, [pathname]);

  useEffect(() => {
    const bar = topBarRef.current;
    if (!bar) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.to(bar, {
        backgroundPosition: '100% 50%',
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, bar);

    return () => ctx.revert();
  }, []);

  const queryClient = useQueryClient();
  const toast = useToast();
  // Near real-time: poll the unread count every 10s (and on tab focus).
  const { data: unreadCount = 0, isSuccess: unreadLoaded } = useQuery({
    queryKey: queryKeys.unreadCount,
    queryFn: () => adminApi.getAdminNotificationUnreadCount(),
    refetchInterval: 10 * 1000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  // When new notifications arrive: refresh the bell / inbox lists and show a toast.
  const prevUnread = useRef<number | null>(null);
  useEffect(() => {
    if (!unreadLoaded) return;
    const prev = prevUnread.current;
    prevUnread.current = unreadCount;
    if (prev !== null && unreadCount > prev) {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] });
      const added = unreadCount - prev;
      toast.info(
        added === 1 ? 'You have a new notification.' : `You have ${added} new notifications.`,
      );
    }
  }, [unreadCount, unreadLoaded, queryClient, toast]);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const renderSidebar = (isMobileDrawer = false) => {
    const isCompact = sidebarCollapsed && !isMobileDrawer;

    return (
      <div
        className={`flex flex-col h-full bg-white text-slate-700 border-r border-slate-200 transition-all duration-200 ${
          isCompact ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        {/* Top Brand + Collapse Control */}
        <div className="h-[68px] px-4 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
          {isCompact ? (
            <Link
              href="/admin/dashboard"
              className="mx-auto h-10 w-10 flex items-center justify-center"
              title={`${site?.siteName || 'Ownora'} Admin`}
            >
              <img
                src={site?.siteLogo || '/ownora-logo.png'}
                alt={site?.siteName || 'Ownora'}
                className="h-full w-full object-contain"
              />
            </Link>
          ) : (
            <BrandLogo to="/admin/dashboard" subtitle="Admin" />
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        {/* Navigation List with Tree-Line Submenus */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(item.children?.length);

            if (!hasChildren && item.to) {
              const isActive =
                pathname === item.to || pathname.startsWith(`${item.to}/`);

              return (
                <Link
                  key={item.id}
                  href={item.to}
                  onClick={() => setMobileOpen(false)}
                  title={isCompact ? item.label : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] transition-all ${
                    isCompact ? 'justify-center px-2' : ''
                  } ${
                    isActive
                      ? 'ownora-blue-gradient text-white font-semibold shadow-sm shadow-blue-600/20'
                      : 'text-slate-600 font-medium hover:bg-blue-50/70 hover:text-slate-950'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  {!isCompact ? (
                    <span className="truncate flex-1">{item.label}</span>
                  ) : null}
                </Link>
              );
            }

            const isGroupExpanded = Boolean(expandedGroups[item.id]) && !isCompact;
            const hasActiveChild = Boolean(
              item.children?.some(
                (child) =>
                  pathname === child.to || pathname.startsWith(`${child.to}/`),
              ),
            );

            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(item.id)}
                  title={isCompact ? item.label : undefined}
                  aria-expanded={isGroupExpanded}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-[13.5px] transition-all cursor-pointer ${
                    isCompact ? 'justify-center px-2' : ''
                  } ${
                    hasActiveChild
                      ? 'bg-blue-50/70 text-blue-700 font-semibold'
                      : 'text-slate-600 font-medium hover:bg-slate-100/80 hover:text-slate-950'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        hasActiveChild ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    />
                    {!isCompact ? (
                      <span className="truncate">{item.label}</span>
                    ) : null}
                  </span>

                  {!isCompact ? (
                    <span className="flex items-center gap-1.5 shrink-0">
                      {isGroupExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </span>
                  ) : null}
                </button>

                {isGroupExpanded && item.children ? (
                  <div className="relative ml-[20px] pl-4 border-l border-slate-200 space-y-0.5 py-1">
                    {item.children.map((child) => {
                      const isChildActive =
                        pathname === child.to ||
                        pathname.startsWith(`${child.to}/`);

                      return (
                        <Link
                          key={child.to}
                          href={child.to}
                          onClick={() => setMobileOpen(false)}
                          className={`relative flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] transition-all ${
                            isChildActive
                              ? 'ownora-blue-gradient text-white font-semibold shadow-sm shadow-blue-600/20'
                              : 'text-slate-600 font-medium hover:bg-blue-50/70 hover:text-slate-950'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="absolute -left-4 top-1/2 -translate-y-1/2 w-3 h-px bg-slate-200"
                          />
                          <span className="flex items-center gap-2.5 min-w-0">
                            <child.icon
                              className={`h-4 w-4 shrink-0 ${
                                isChildActive ? 'text-white' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{child.label}</span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Full-width animated top color bar */}
      <div ref={topBarRef} aria-hidden="true" className="h-[3px] w-full ownora-gradient-flow shrink-0" />
      <div className="flex flex-1 min-w-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {renderSidebar(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">{renderSidebar(true)}</div>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[68px] bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-[26px] flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Open live site"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Live Site</span>
            </Link>

            <NotificationBell />

            <div className="pl-1">
              <ProfileMenu context="admin" />
            </div>
          </div>
        </header>

        <main key={pathname} className="admin-page-in flex-1 min-w-0 p-3 sm:p-[26px] w-full">
          {children}
        </main>
      </div>
      </div>
    </div>
  );
}
