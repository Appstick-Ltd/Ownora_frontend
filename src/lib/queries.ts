import { useQuery } from '@tanstack/react-query';
import { adminApi } from './api';
import type { DashboardChartRange } from './types';

export const queryKeys = {
  publicPlans: ['public', 'subscription-plans'] as const,
  publicPolicy: ['public', 'policy-license'] as const,
  dashboard: ['admin', 'dashboard'] as const,
  dashboardCharts: (range: DashboardChartRange) =>
    ['admin', 'dashboard', 'charts', range] as const,
  unreadCount: ['admin', 'notifications', 'unread-count'] as const,
  notifications: (params: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
  }) => ['admin', 'notifications', 'inbox', params] as const,
  notificationHistory: (params: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
  }) => ['admin', 'notifications', 'history', params] as const,
  users: (params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: string;
    isEmailVerified?: string;
    plan?: string;
  }) => ['admin', 'users', params] as const,
  userDetails: (id: string) => ['admin', 'users', 'detail', id] as const,
  plans: (params: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: string;
    billingCycle?: string;
  }) => ['admin', 'plans', params] as const,
  subscriptions: (params: {
    page?: number;
    limit?: number;
    search?: string;
    event?: string;
    planSlug?: string;
    isTrial?: string;
  }) => ['admin', 'subscriptions', params] as const,
  referrals: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) => ['admin', 'referrals', params] as const,
  referralSettings: ['admin', 'referrals', 'settings'] as const,
  catalog: (
    kind: 'categories' | 'brands' | 'taxes',
    params: { page?: number; limit?: number; search?: string; isActive?: string },
  ) => ['admin', 'catalog', kind, params] as const,
  purchases: (params: {
    page?: number;
    limit?: number;
    search?: string;
    purchaseType?: string;
  }) => ['admin', 'monitor', 'purchases', params] as const,
  assets: (params: {
    page?: number;
    limit?: number;
    search?: string;
    warrantyStatus?: string;
  }) => ['admin', 'monitor', 'assets', params] as const,
  warranties: (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    expireSoonDays?: number;
  }) => ['admin', 'monitor', 'warranties', params] as const,
  policy: ['admin', 'policy-license'] as const,
};

export function usePublicSubscriptionPlansQuery() {
  return useQuery({
    queryKey: queryKeys.publicPlans,
    queryFn: () => adminApi.fetchPublicSubscriptionPlans(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function usePublicPolicyQuery() {
  return useQuery({
    queryKey: queryKeys.publicPolicy,
    queryFn: () => adminApi.tryFetchPolicyWithSession(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
