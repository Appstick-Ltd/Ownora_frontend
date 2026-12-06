import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  BellRing,
  CreditCard,
  ExternalLink,
  FileText,
  Gift,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  PackageCheck,
  Users,
  X,
} from 'lucide-react';
import { ApiError, adminApi } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { BrandLogo } from './BrandLogo';
import { Modal } from './Modal';
import { useToast } from './Toast';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/monitor', label: 'Platform Monitor', icon: Activity },
    ],
  },
  {
    title: 'Users & Growth',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/referrals', label: 'Referrals', icon: Gift },
      { to: '/admin/notifications', label: 'Notifications', icon: BellRing },
    ],
  },
  {
    title: 'Billing & Content',
    items: [
      { to: '/admin/plans', label: 'Subscription Plans', icon: PackageCheck },
      { to: '/admin/subscriptions', label: 'Transactions', icon: CreditCard },
      { to: '/admin/catalog', label: 'Global Catalog', icon: Layers },
      { to: '/admin/policy', label: 'Policy & License', icon: FileText },
    ],
  },
];

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/admin/dashboard': {
    title: 'Platform Overview',
    subtitle: 'Live metrics across users, inventory, warranties, and revenue',
  },
  '/admin/monitor': {
    title: 'Platform Monitor',
    subtitle: 'Inspect live purchases, tracked assets, and warranty schedules',
  },
  '/admin/users': {
    title: 'User Directory',
    subtitle: 'Manage accounts, verification status, and plan assignments',
  },
  '/admin/referrals': {
    title: 'Referral Program',
    subtitle: 'Track referral invites, reward milestones, and program rules',
  },
  '/admin/notifications': {
    title: 'Notifications Center',
    subtitle: 'Broadcast push alerts and review platform admin alerts',
  },
  '/admin/plans': {
    title: 'Subscription Plans',
    subtitle: 'Configure pricing tiers, asset quotas, and trial windows',
  },
  '/admin/subscriptions': {
    title: 'Billing & Transactions',
    subtitle: 'Review active subscriptions, trials, and renewal events',
  },
  '/admin/catalog': {
    title: 'Global Catalog',
    subtitle: 'Manage default categories, brands, and regional VAT presets',
  },
  '/admin/policy': {
    title: 'Policy & License',
    subtitle: 'Update Privacy Policy, Terms of Service, and licensing copy',
  },
};

export function AdminLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const meta = PAGE_META[pathname] ?? {
    title: 'Ownora Admin',
    subtitle: 'Platform management console',
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getAdminNotificationUnreadCount()
      .then((count) => {
        if (active) setUnreadCount(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out of Ownora Admin.');
    navigate('/mc-portal/auth', { replace: true });
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Confirm password does not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const msg = await adminApi.changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      toast.success(msg);
      setPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : 'Failed to change password.',
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-slate-700 w-[264px] border-r border-slate-200">
      <div className="px-5 py-5 border-b border-slate-100 flex items-center justify-between">
        <BrandLogo to="/admin/dashboard" subtitle="Admin Console" />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3.5 py-5 space-y-5 overflow-y-auto">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {group.title}
            </p>
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold ring-1 ring-blue-200/70 shadow-2xs'
                      : 'text-slate-600 font-semibold hover:bg-slate-100/80 hover:text-slate-950'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-4.5 w-4.5 shrink-0 ${
                          isActive ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{label}</span>
                    </span>
                    {to === '/admin/notifications' && unreadCount > 0 ? (
                      <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="p-3.5 border-t border-slate-100 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setPasswordModalOpen(true);
          }}
          className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <span>Change Password</span>
          <KeyRound className="h-3.5 w-3.5 text-slate-400" />
        </button>

        <Link
          to="/"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950 transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
        >
          <span>Sign Out</span>
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/90 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[68px] bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-950 tracking-tight truncate">
                {meta.title}
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block truncate">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live System</span>
            </div>

            <Link
              to="/admin/notifications"
              title="Notifications & Push Broadcasts"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 ? (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              ) : null}
            </Link>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              title="Change admin password"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 px-3 py-2 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Security</span>
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="h-9 w-9 rounded-full ownora-blue-gradient text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                {(user?.name || 'A').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 max-w-[140px]">
                <p className="text-xs font-bold text-slate-950 truncate">
                  {user?.name || 'Admin'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Change Admin Password Modal */}
      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Admin Password"
        subtitle="Update your administrator account password"
        maxWidth="max-w-md"
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Current Password *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              New Password * (min 8 characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setPasswordModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-xl ownora-blue-gradient px-5 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
