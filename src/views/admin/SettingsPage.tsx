'use client';

import { useState } from 'react';
import { KeyRound, ShieldCheck, UserCog } from 'lucide-react';
import { ChangePasswordPage } from './ChangePasswordPage';
import { PolicyLicensePage } from './PolicyLicensePage';
import { ProfilePage } from './ProfilePage';

type SettingsTab = 'profile' | 'security' | 'policy';

const TABS: { id: SettingsTab; label: string; icon: typeof UserCog }[] = [
  { id: 'profile', label: 'Admin Profile', icon: UserCog },
  { id: 'security', label: 'Security & Password', icon: KeyRound },
  { id: 'policy', label: 'Policy & License', icon: ShieldCheck },
];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-950">
            Admin Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your administrator profile, security credentials, and platform policy content.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'ownora-blue-gradient text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'profile' ? <ProfilePage embedded /> : null}
      {activeTab === 'security' ? <ChangePasswordPage embedded /> : null}
      {activeTab === 'policy' ? <PolicyLicensePage embedded /> : null}
    </div>
  );
}
