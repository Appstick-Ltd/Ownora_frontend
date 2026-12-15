import { API_BASE_URL, STORAGE_KEYS } from './config';
import {
  asBool,
  asRecord,
  asString,
  extractPaginated,
  parseAdminNotificationsResult,
  parseAdminReferralSettings,
  parseFaq,
  parseSiteSettings,
  parseAdminReferralsResult,
  parseAdminUser,
  parseAdminUserDetails,
  parseCatalogItem,
  parseDashboardCharts,
  parseDashboardStats,
  parseMonitorAsset,
  parseMonitorPurchase,
  parseMonitorWarranty,
  parsePolicyLicense,
  parseSubscriptionPlan,
  parseSubscriptionSummary,
  parseSubscriptionTransaction,
} from './format';
import type {
  AdminAssignSubscriptionPayload,
  EmailSettingsData,
  AdminDashboardCharts,
  AdminDashboardStats,
  AdminNotificationsResult,
  AdminReferralSettings,
  FaqRecord,
  SiteSettingsData,
  AdminReferralsResult,
  AdminSendNotificationPayload,
  AdminUserDetails,
  AdminUserItem,
  AuthUser,
  BaseResponse,
  CatalogItem,
  DashboardChartRange,
  LoginPayload,
  MonitorAssetItem,
  MonitorPurchaseItem,
  MonitorWarrantyItem,
  PaginatedResult,
  PolicyLicenseData,
  SubscriptionPlanItem,
  SubscriptionSummary,
  SubscriptionTransactionItem,
  UpsertSubscriptionPlanPayload,
} from './types';

export class ApiError extends Error {
  statusCode?: number;
  data?: unknown;

  constructor(message: string, statusCode?: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.data = data;
  }

  /**
   * Per-field validation errors returned by the API, keyed by field name.
   * Understands `errors`/`details`/`data` shaped as `{ field: msg | msg[] }`
   * or `[{ field|path|param, message|msg }]`.
   */
  get fieldErrors(): Record<string, string> {
    return extractFieldErrors(this.data);
  }
}

function extractFieldErrors(body: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  const root = asRecord(body);
  if (!root) return out;

  const add = (field: unknown, msg: unknown) => {
    if (typeof field !== 'string' || !field) return;
    const text = Array.isArray(msg) ? msg[0] : msg;
    if (typeof text !== 'string' || !text.trim()) return;
    // Keep the full path (`privacyPolicy.title`) and the last segment (`title`).
    for (const key of new Set([field, field.split('.').pop() ?? field])) {
      if (!out[key]) out[key] = text.trim();
    }
  };

  for (const candidate of [root.errors, root.details, root.data, root.error]) {
    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        const rec = asRecord(item);
        if (rec) {
          add(rec.field ?? rec.path ?? rec.param ?? rec.key, rec.message ?? rec.msg ?? rec.error);
        }
      }
    } else {
      const rec = asRecord(candidate);
      if (rec) {
        for (const [field, msg] of Object.entries(rec)) {
          if (typeof msg === 'string' || Array.isArray(msg)) add(field, msg);
          else {
            const nested = asRecord(msg);
            if (nested) add(field, nested.message ?? nested.msg);
          }
        }
      }
    }
  }
  return out;
}

const hasWindow = () => typeof window !== 'undefined';

export const sessionStore = {
  getRememberMe(): boolean {
    if (!hasWindow()) return false;
    return localStorage.getItem(STORAGE_KEYS.rememberMe) === 'true';
  },
  getAccessToken(): string | null {
    if (!hasWindow()) return null;
    return (
      localStorage.getItem(STORAGE_KEYS.accessToken) ||
      sessionStorage.getItem(STORAGE_KEYS.accessToken)
    );
  },
  getRefreshToken(): string | null {
    if (!hasWindow()) return null;
    return (
      localStorage.getItem(STORAGE_KEYS.refreshToken) ||
      sessionStorage.getItem(STORAGE_KEYS.refreshToken)
    );
  },
  getUser(): AuthUser | null {
    if (!hasWindow()) return null;
    const raw =
      localStorage.getItem(STORAGE_KEYS.user) ||
      sessionStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },
  saveSession(params: {
    accessToken: string;
    refreshToken?: string | null;
    user: AuthUser;
    rememberMe: boolean;
  }) {
    if (!hasWindow()) return;
    this.clear();
    const target = params.rememberMe ? localStorage : sessionStorage;
    localStorage.setItem(
      STORAGE_KEYS.rememberMe,
      params.rememberMe ? 'true' : 'false',
    );
    target.setItem(STORAGE_KEYS.accessToken, params.accessToken);
    if (params.refreshToken) {
      target.setItem(STORAGE_KEYS.refreshToken, params.refreshToken);
    }
    target.setItem(STORAGE_KEYS.user, JSON.stringify(params.user));
  },
  updateTokens(accessToken: string, refreshToken?: string | null) {
    if (!hasWindow()) return;
    const useLocal =
      localStorage.getItem(STORAGE_KEYS.accessToken) !== null ||
      this.getRememberMe();
    const target = useLocal ? localStorage : sessionStorage;
    target.setItem(STORAGE_KEYS.accessToken, accessToken);
    if (refreshToken) {
      target.setItem(STORAGE_KEYS.refreshToken, refreshToken);
    }
  },
  updateUser(user: AuthUser) {
    if (!hasWindow()) return;
    const useLocal =
      localStorage.getItem(STORAGE_KEYS.accessToken) !== null ||
      this.getRememberMe();
    const target = useLocal ? localStorage : sessionStorage;
    target.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  },
  clear() {
    if (!hasWindow()) return;
    for (const key of Object.values(STORAGE_KEYS)) {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    }
  },
};

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = sessionStore.getRefreshToken();
  if (!refreshToken) return false;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/refresh-token`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        });
        if (!res.ok) return false;
        const json = (await res.json()) as BaseResponse<Record<string, unknown>>;
        if (json.error || !json.data) return false;
        const access = asString(json.data.accessToken);
        const refresh = asString(json.data.refreshToken);
        if (!access) return false;
        sessionStore.updateTokens(access, refresh || refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>,
): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

function parseErrorMessage(body: unknown, status: number): string {
  const map = asRecord(body);
  if (map) {
    const raw = map.msg ?? map.message ?? map.error;
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
    if (Array.isArray(raw) && raw.length > 0) return String(raw[0]);
  }
  if (status === 401) return 'Session expired or invalid credentials.';
  if (status === 403) return 'Admin privileges are required.';
  if (status === 404) return 'Requested endpoint or resource was not found.';
  return `Request failed (${status}). Please try again.`;
}

async function request<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined | null>;
    requiresAuth?: boolean;
    retried?: boolean;
  } = {},
): Promise<BaseResponse<T>> {
  const {
    method = 'GET',
    body,
    query,
    requiresAuth = true,
    retried = false,
  } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  // For FormData the browser sets the multipart boundary itself.
  if (!isFormData) headers['Content-Type'] = 'application/json';

  if (requiresAuth) {
    const token = sessionStore.getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    cache: 'no-store',
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });

  if (
    response.status === 401 &&
    requiresAuth &&
    !retried &&
    path !== '/api/auth/admin/login' &&
    path !== '/api/auth/refresh-token'
  ) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return request<T>(path, { ...options, retried: true });
    }
    sessionStore.clear();
  }

  let json: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = { error: !response.ok, msg: text, data: null };
    }
  }

  const parsed = asRecord(json);
  if (!response.ok || parsed?.error === true) {
    throw new ApiError(
      parseErrorMessage(json, response.status),
      response.status,
      json,
    );
  }

  return (parsed as unknown as BaseResponse<T>) ?? {
    error: false,
    msg: 'OK',
    data: null as T,
  };
}

function normalizeAuthUser(raw: Record<string, unknown>): AuthUser {
  return {
    id: asString(raw._id ?? raw.id),
    name: asString(raw.name, 'Admin'),
    email: asString(raw.email),
    phone: asString(raw.phone ?? raw.phoneNumber) || undefined,
    role: asString(raw.role, 'user').toLowerCase(),
    avatar: asString(raw.avatar ?? raw.image) || null,
    dateOfBirth:
      asString(raw.dateOfBirth ?? raw.dob ?? raw.birthDate).slice(0, 10) || null,
    isActive: asBool(raw.isActive, true),
    isEmailVerified: asBool(raw.isEmailVerified, true),
    currency: asString(raw.currency, 'USD').toUpperCase(),
    createdAt: asString(raw.createdAt) || undefined,
  };
}

export const adminApi = {
  async adminLogin(payload: LoginPayload): Promise<{
    user: AuthUser;
    accessToken: string;
    refreshToken?: string;
  }> {
    const res = await request<Record<string, unknown>>('/api/auth/admin/login', {
      method: 'POST',
      body: payload,
      requiresAuth: false,
    });
    const data = asRecord(res.data) ?? {};
    const rawUser = asRecord(data.user ?? data.admin) ?? {};
    const user = normalizeAuthUser(rawUser);
    const accessToken = asString(data.accessToken ?? data.token);
    const refreshToken = asString(data.refreshToken) || undefined;
    if (!accessToken) {
      throw new ApiError('Invalid authentication response from server.');
    }
    return { user, accessToken, refreshToken };
  },

  async getMe(): Promise<AuthUser> {
    const res = await request<Record<string, unknown>>('/api/auth/me');
    const raw = asRecord(res.data?.user ?? res.data) ?? {};
    return normalizeAuthUser(raw);
  },

  async logout(): Promise<void> {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless of network response.
    } finally {
      sessionStore.clear();
    }
  },

  async getDashboard(): Promise<AdminDashboardStats> {
    const res = await request<unknown>('/api/admin/dashboard');
    return parseDashboardStats(res.data);
  },

  async getDashboardCharts(
    range: DashboardChartRange = '6m',
  ): Promise<AdminDashboardCharts> {
    const res = await request<unknown>('/api/admin/dashboard/charts', {
      query: { range },
    });
    return parseDashboardCharts(res.data, range);
  },

  async changeAdminPassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<string> {
    const res = await request<unknown>('/api/admin/change-password', {
      method: 'PATCH',
      body: payload,
    });
    return res.msg || 'Admin password updated successfully';
  },

  async updateProfile(payload: {
    name?: string;
    phone?: string;
    currency?: string;
    avatar?: string | null;
    dateOfBirth?: string | null;
  }): Promise<{ user: AuthUser; msg: string }> {
    // Backend expects the photo URL under `image`; optional fields that are
    // empty are omitted so an update never fails on a missing image.
    const body: Record<string, unknown> = {};
    if (payload.name !== undefined) body.name = payload.name;
    if (payload.phone) body.phone = payload.phone;
    if (payload.currency) body.currency = payload.currency;
    if (payload.avatar !== undefined) body.image = payload.avatar;
    if (payload.dateOfBirth) body.dateOfBirth = payload.dateOfBirth;

    let res: BaseResponse<Record<string, unknown>>;
    try {
      res = await request<Record<string, unknown>>('/api/profile', {
        method: 'PATCH',
        body,
      });
    } catch (err) {
      // Some backends expose the profile update as PUT instead of PATCH.
      if (err instanceof ApiError && (err.statusCode === 404 || err.statusCode === 405)) {
        res = await request<Record<string, unknown>>('/api/profile', {
          method: 'PUT',
          body,
        });
      } else {
        throw err;
      }
    }
    const raw = asRecord(res.data?.user ?? res.data);
    const prev = sessionStore.getUser();
    const updated = raw
      ? {
          ...normalizeAuthUser({ ...(prev ?? {}), ...raw }),
          // The response may omit/echo stale fields; what we just saved wins,
          // so the UI reflects the change immediately without a manual reload.
          ...(payload.avatar !== undefined ? { avatar: payload.avatar || null } : {}),
        }
      : {
          ...(prev ?? {
            id: '',
            name: payload.name || 'Admin',
            email: '',
            role: 'admin',
            isActive: true,
            isEmailVerified: true,
          }),
          ...(payload.name !== undefined ? { name: payload.name } : {}),
          ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
          ...(payload.currency !== undefined
            ? { currency: payload.currency }
            : {}),
          ...(payload.avatar !== undefined ? { avatar: payload.avatar } : {}),
          ...(payload.dateOfBirth !== undefined
            ? { dateOfBirth: payload.dateOfBirth }
            : {}),
        };
    sessionStore.updateUser(updated);
    return {
      user: updated,
      msg: res.msg || 'Profile updated successfully',
    };
  },

  async listUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: string;
    isEmailVerified?: string;
    plan?: string;
  }): Promise<PaginatedResult<AdminUserItem>> {
    const res = await request<unknown>('/api/admin/users', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        search: params.search,
        role: params.role,
        isActive: params.isActive,
        isEmailVerified: params.isEmailVerified,
        plan: params.plan,
      },
    });
    return extractPaginated(
      res.data,
      ['users', 'docs', 'items'],
      parseAdminUser,
      params.page ?? 1,
      params.limit ?? 10,
    );
  },

  async getEmailSettings(): Promise<EmailSettingsData> {
    const res = await request<Record<string, unknown>>(
      '/api/admin/email-settings',
    );
    const d = (res.data ?? {}) as Record<string, unknown>;
    return {
      isConfigured: d.isConfigured === true,
      hasApiKey: d.hasApiKey === true,
      apiKey: typeof d.apiKey === 'string' ? d.apiKey : '',
      apiKeyMasked: typeof d.apiKeyMasked === 'string' ? d.apiKeyMasked : '',
      fromName: typeof d.fromName === 'string' ? d.fromName : '',
      fromEmail: typeof d.fromEmail === 'string' ? d.fromEmail : '',
      source: typeof d.source === 'string' ? d.source : 'environment',
      updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : undefined,
    };
  },

  async updateEmailSettings(payload: {
    apiKey?: string;
    fromName: string;
    fromEmail: string;
  }): Promise<string> {
    const res = await request<unknown>('/api/admin/email-settings', {
      method: 'PUT',
      body: {
        ...(payload.apiKey ? { apiKey: payload.apiKey } : {}),
        fromName: payload.fromName,
        fromEmail: payload.fromEmail,
      },
    });
    return res.msg || 'Email settings saved';
  },

  async sendTestEmail(to: string): Promise<{ sent: boolean; message: string }> {
    const res = await request<Record<string, unknown>>(
      '/api/admin/email-settings/test',
      { method: 'POST', body: { to } },
    );
    const d = (res.data ?? {}) as Record<string, unknown>;
    return { sent: d.sent === true, message: res.msg || '' };
  },

  async getUserDetails(id: string): Promise<AdminUserDetails> {
    const res = await request<unknown>(`/api/admin/users/${id}`);
    return parseAdminUserDetails(res.data);
  },

  async updateUserStatus(id: string, isActive: boolean): Promise<string> {
    const res = await request<unknown>(`/api/admin/users/${id}/status`, {
      method: 'PATCH',
      body: { isActive },
    });
    return res.msg || (isActive ? 'User activated' : 'User suspended');
  },

  async updateUser(
    id: string,
    payload: { name?: string; email?: string },
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/users/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.msg || 'User updated';
  },

  async deleteUser(id: string): Promise<string> {
    const res = await request<unknown>(`/api/admin/users/${id}`, {
      method: 'DELETE',
    });
    return res.msg || 'User account permanently deleted';
  },

  async assignUserSubscription(
    id: string,
    payload: AdminAssignSubscriptionPayload,
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/users/${id}/subscription`, {
      method: 'PATCH',
      body: payload,
    });
    return res.msg || 'User subscription updated';
  },

  async listSubscriptionPlans(params: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: string;
    billingCycle?: string;
  }): Promise<PaginatedResult<SubscriptionPlanItem>> {
    const res = await request<unknown>('/api/admin/subscription-plans', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search,
        isActive: params.isActive,
        billingCycle: params.billingCycle,
      },
    });
    return extractPaginated(
      res.data,
      ['plans', 'docs', 'items'],
      parseSubscriptionPlan,
      params.page ?? 1,
      params.limit ?? 20,
    );
  },

  async getSubscriptionPlan(id: string): Promise<SubscriptionPlanItem> {
    const res = await request<Record<string, unknown>>(
      `/api/admin/subscription-plans/${id}`,
    );
    const map = asRecord(res.data?.plan ?? res.data) ?? {};
    return parseSubscriptionPlan(map);
  },

  async createSubscriptionPlan(
    payload: UpsertSubscriptionPlanPayload,
  ): Promise<string> {
    const res = await request<unknown>('/api/admin/subscription-plans', {
      method: 'POST',
      body: payload,
    });
    return res.msg || 'Subscription plan created';
  },

  async updateSubscriptionPlan(
    id: string,
    payload: Partial<UpsertSubscriptionPlanPayload>,
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/subscription-plans/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.msg || 'Subscription plan updated';
  },

  async deleteSubscriptionPlan(id: string): Promise<string> {
    const res = await request<unknown>(`/api/admin/subscription-plans/${id}`, {
      method: 'DELETE',
    });
    return res.msg || 'Subscription plan deleted';
  },

  async listSubscriptions(params: {
    page?: number;
    limit?: number;
    search?: string;
    event?: string;
    planSlug?: string;
    isTrial?: string;
    userId?: string;
    currency?: string;
  }): Promise<PaginatedResult<SubscriptionTransactionItem>> {
    const res = await request<unknown>('/api/admin/subscriptions', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        search: params.search,
        event: params.event,
        planSlug: params.planSlug,
        isTrial: params.isTrial,
        userId: params.userId,
        currency: params.currency,
      },
    });
    return extractPaginated(
      res.data,
      ['subscriptions', 'transactions', 'history', 'docs', 'items'],
      parseSubscriptionTransaction,
      params.page ?? 1,
      params.limit ?? 15,
    );
  },

  async getSubscriptionSummary(): Promise<SubscriptionSummary> {
    const res = await request<unknown>('/api/admin/subscriptions/summary');
    return parseSubscriptionSummary(res.data);
  },

  async getPolicyLicense(): Promise<PolicyLicenseData> {
    const res = await request<unknown>('/api/admin/policy-license');
    return parsePolicyLicense(res.data);
  },

  async updatePolicyLicense(payload: {
    version: string;
    privacyPolicy: PolicyLicenseData['privacyPolicy'];
    termsOfService: PolicyLicenseData['termsOfService'];
    license: PolicyLicenseData['license'];
  }): Promise<{ data: PolicyLicenseData; msg: string }> {
    const res = await request<unknown>('/api/admin/policy-license', {
      method: 'PUT',
      body: payload,
    });
    return {
      data: parsePolicyLicense(res.data ?? payload),
      msg: res.msg || 'Policy & License updated',
    };
  },

  async listAdminNotifications(params: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
  }): Promise<AdminNotificationsResult> {
    const res = await request<unknown>('/api/admin/notifications', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        status: params.status,
        type: params.type,
      },
    });
    return parseAdminNotificationsResult(
      res.data,
      params.page ?? 1,
      params.limit ?? 20,
    );
  },

  async getAdminNotificationUnreadCount(): Promise<number> {
    const res = await request<unknown>('/api/admin/notifications/unread-count');
    const map = asRecord(res.data);
    return Number(map?.unreadCount ?? map?.count ?? 0) || 0;
  },

  async markAdminNotificationRead(id: string): Promise<void> {
    await request(`/api/admin/notifications/${id}/read`, { method: 'PATCH' });
  },

  async markAllAdminNotificationsRead(): Promise<string> {
    const res = await request<unknown>('/api/admin/notifications/read-all', {
      method: 'PATCH',
    });
    return res.msg || 'All notifications marked as read';
  },

  async deleteAdminNotification(id: string): Promise<string> {
    const res = await request<unknown>(`/api/admin/notifications/${id}`, {
      method: 'DELETE',
    });
    return res.msg || 'Notification deleted';
  },

  async sendAdminNotification(
    payload: AdminSendNotificationPayload,
  ): Promise<string> {
    const res = await request<unknown>('/api/admin/notifications', {
      method: 'POST',
      body: payload,
    });
    return res.msg || 'Push notification queued for delivery';
  },

  async listAdminNotificationHistory(params: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
  }): Promise<AdminNotificationsResult> {
    const res = await request<unknown>('/api/admin/notifications/history', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        search: params.search,
        type: params.type,
      },
    });
    return parseAdminNotificationsResult(
      res.data,
      params.page ?? 1,
      params.limit ?? 15,
    );
  },

  async listAdminReferrals(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<AdminReferralsResult> {
    const res = await request<unknown>('/api/admin/referrals', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        search: params.search,
        status: params.status,
      },
    });
    return parseAdminReferralsResult(
      res.data,
      params.page ?? 1,
      params.limit ?? 15,
    );
  },

  async getReferralSettings(): Promise<AdminReferralSettings> {
    const res = await request<unknown>('/api/admin/referrals/settings');
    return parseAdminReferralSettings(res.data);
  },

  async updateReferralSettings(
    payload: AdminReferralSettings,
  ): Promise<{ data: AdminReferralSettings; msg: string }> {
    // The reward applies to whatever plan the user buys, so no plan slug is sent.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { rewardPlanSlug: _omit, ...body } = payload;
    const res = await request<unknown>('/api/admin/referrals/settings', {
      method: 'PUT',
      body,
    });
    return {
      data: parseAdminReferralSettings(res.data ?? payload),
      msg: res.msg || 'Referral settings updated',
    };
  },

  async updateReferralStatus(
    id: string,
    payload: {
      status: 'pending' | 'rewarded' | 'rejected';
      adminNote?: string;
    },
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/referrals/${id}/status`, {
      method: 'PATCH',
      body: payload,
    });
    return res.msg || 'Referral status updated';
  },

  /** POST /api/upload/image (multipart) → uploaded image URL. */
  async uploadImage(file: File): Promise<string> {
    const form = new FormData();
    form.append('image', file);
    const res = await request<unknown>('/api/upload/image', {
      method: 'POST',
      body: form,
    });
    const data = res.data;
    const rec = asRecord(data);
    const nested = asRecord(rec?.file ?? rec?.image);
    const url =
      typeof data === 'string'
        ? data
        : asString(
            rec?.url ??
              rec?.imageUrl ??
              rec?.path ??
              rec?.location ??
              nested?.url ??
              nested?.path,
          );
    if (!url) throw new ApiError('Upload succeeded but no image URL was returned.', 500, res);
    return url;
  },

  /** DELETE /api/upload → removes a previously uploaded file by URL. */
  async deleteUploadedFile(url: string): Promise<string> {
    const res = await request<unknown>('/api/upload', {
      method: 'DELETE',
      body: { url },
    });
    return res.msg || 'File deleted';
  },

  async listAdminCatalog(
    kind: 'categories' | 'brands' | 'taxes',
    params: { page?: number; limit?: number; search?: string; isActive?: string },
  ): Promise<PaginatedResult<CatalogItem>> {
    const res = await request<unknown>(`/api/admin/${kind}`, {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        search: params.search,
        isActive: params.isActive,
      },
    });
    return extractPaginated(
      res.data,
      [kind, 'items', 'docs'],
      parseCatalogItem,
      params.page ?? 1,
      params.limit ?? 20,
    );
  },

  async createAdminCatalogItem(
    kind: 'categories' | 'brands' | 'taxes',
    payload: Record<string, unknown>,
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/${kind}`, {
      method: 'POST',
      body: payload,
    });
    return res.msg || 'Created successfully';
  },

  async updateAdminCatalogItem(
    kind: 'categories' | 'brands' | 'taxes',
    id: string,
    payload: Record<string, unknown>,
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/${kind}/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.msg || 'Updated successfully';
  },

  async deleteAdminCatalogItem(
    kind: 'categories' | 'brands' | 'taxes',
    id: string,
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/${kind}/${id}`, {
      method: 'DELETE',
    });
    return res.msg || 'Deleted successfully';
  },

  async listAdminPurchases(params: {
    page?: number;
    limit?: number;
    search?: string;
    purchaseType?: string;
    userId?: string;
  }): Promise<PaginatedResult<MonitorPurchaseItem>> {
    const res = await request<unknown>('/api/admin/purchases', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        search: params.search,
        purchaseType: params.purchaseType,
        userId: params.userId,
      },
    });
    return extractPaginated(
      res.data,
      ['purchases', 'items', 'docs'],
      parseMonitorPurchase,
      params.page ?? 1,
      params.limit ?? 15,
    );
  },

  async listAdminAssets(params: {
    page?: number;
    limit?: number;
    search?: string;
    warrantyStatus?: string;
    userId?: string;
  }): Promise<PaginatedResult<MonitorAssetItem>> {
    const res = await request<unknown>('/api/admin/assets', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        search: params.search,
        warrantyStatus: params.warrantyStatus,
        userId: params.userId,
      },
    });
    return extractPaginated(
      res.data,
      ['assets', 'items', 'docs'],
      parseMonitorAsset,
      params.page ?? 1,
      params.limit ?? 15,
    );
  },

  async listAdminWarranties(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    expireSoonDays?: number;
    userId?: string;
  }): Promise<PaginatedResult<MonitorWarrantyItem>> {
    const res = await request<unknown>('/api/admin/warranties', {
      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 15,
        search: params.search,
        status: params.status,
        expireSoonDays: params.expireSoonDays,
        userId: params.userId,
      },
    });
    return extractPaginated(
      res.data,
      ['warranties', 'items', 'docs'],
      parseMonitorWarranty,
      params.page ?? 1,
      params.limit ?? 15,
    );
  },

  async fetchPublicSubscriptionPlans(): Promise<SubscriptionPlanItem[] | null> {
    try {
      const res = await request<unknown>('/api/public/subscription-plans', {
        requiresAuth: false,
      });
      const map = asRecord(res.data);
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(map?.plans)
          ? (map.plans as unknown[])
          : Array.isArray(map?.items)
            ? (map.items as unknown[])
            : [];
      const parsed = list
        .map((x) => asRecord(x))
        .filter((r): r is Record<string, unknown> => r !== null)
        .map(parseSubscriptionPlan)
        .filter((p) => p.isActive);
      return parsed;
    } catch {
      return null;
    }
  },

  // -------------------- Site settings & FAQ --------------------

  async getSiteSettings(): Promise<SiteSettingsData> {
    const res = await request<unknown>('/api/admin/site-settings');
    return parseSiteSettings(res.data);
  },

  async updateSiteSettings(
    payload: SiteSettingsData,
  ): Promise<{ data: SiteSettingsData; msg: string }> {
    const res = await request<unknown>('/api/admin/site-settings', {
      method: 'PUT',
      body: payload,
    });
    return {
      data: parseSiteSettings(res.data ?? payload),
      msg: res.msg || 'Site settings updated',
    };
  },

  async listFaqs(): Promise<FaqRecord[]> {
    const res = await request<unknown>('/api/admin/faqs');
    return (Array.isArray(res.data) ? res.data : [])
      .map((x) => asRecord(x))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map(parseFaq);
  },

  async createFaq(
    payload: Pick<FaqRecord, 'question' | 'answer' | 'isActive'> & {
      sortOrder?: number;
    },
  ): Promise<string> {
    const res = await request<unknown>('/api/admin/faqs', {
      method: 'POST',
      body: payload,
    });
    return res.msg || 'FAQ created';
  },

  async updateFaq(
    id: string,
    payload: Partial<Pick<FaqRecord, 'question' | 'answer' | 'isActive' | 'sortOrder'>>,
  ): Promise<string> {
    const res = await request<unknown>(`/api/admin/faqs/${id}`, {
      method: 'PATCH',
      body: payload,
    });
    return res.msg || 'FAQ updated';
  },

  async deleteFaq(id: string): Promise<string> {
    const res = await request<unknown>(`/api/admin/faqs/${id}`, {
      method: 'DELETE',
    });
    return res.msg || 'FAQ deleted';
  },

  /** Public (no login) site settings for the landing page. */
  async fetchPublicSiteSettings(): Promise<SiteSettingsData | null> {
    try {
      const res = await request<unknown>('/api/public/site-settings', {
        requiresAuth: false,
      });
      return parseSiteSettings(res.data);
    } catch {
      return null;
    }
  },

  /** Public (no login) active FAQs for the landing page. */
  async fetchPublicFaqs(): Promise<FaqRecord[] | null> {
    try {
      const res = await request<unknown>('/api/public/faqs', {
        requiresAuth: false,
      });
      return (Array.isArray(res.data) ? res.data : [])
        .map((x) => asRecord(x))
        .filter((r): r is Record<string, unknown> => r !== null)
        .map(parseFaq);
    } catch {
      return null;
    }
  },

  /** Public (no login) Privacy Policy / Terms / License for the landing site. */
  async tryFetchPolicyWithSession(): Promise<PolicyLicenseData | null> {
    try {
      const res = await request<unknown>('/api/public/policy-license', {
        requiresAuth: false,
      });
      return parsePolicyLicense(res.data);
    } catch {
      return null;
    }
  },
};
