import type {
  AdminDashboardCharts,
  AdminDashboardStats,
  AdminNotificationItem,
  AdminNotificationsResult,
  AdminReferralItem,
  FaqRecord,
  SiteSettingsData,
  AdminReferralSettings,
  AdminReferralsResult,
  AdminUserDetails,
  AdminUserItem,
  CatalogItem,
  DashboardChartPoint,
  MonitorAssetItem,
  MonitorPurchaseItem,
  MonitorWarrantyItem,
  PaginatedResult,
  PolicyLicenseData,
  SubscriptionPlanItem,
  SubscriptionSummary,
  SubscriptionTransactionItem,
  UserSubscriptionSummary,
} from './types';

export function asRecord(val: unknown): Record<string, unknown> | null {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    return val as Record<string, unknown>;
  }
  return null;
}

export function asString(val: unknown, fallback = ''): string {
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  return fallback;
}

export function asNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  if (typeof val === 'string') {
    const parsed = Number(val.replace(/[^0-9.-]/g, ''));
    return Number.isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
}

export function asBool(val: unknown, fallback = false): boolean {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0;
  if (typeof val === 'string') {
    const low = val.trim().toLowerCase();
    if (low === 'true' || low === '1') return true;
    if (low === 'false' || low === '0') return false;
  }
  return fallback;
}

/** Returns an ISO currency code, ignoring numeric values (some records store a number in `currency`). */
function currencyCodeOrEmpty(val: unknown): string {
  return typeof val === 'string' && /^[A-Za-z]{3}$/.test(val.trim())
    ? val.trim().toUpperCase()
    : '';
}

/** The platform is USD-only: amounts are always shown with a dollar sign. */
export function formatMoney(amount: number, _currency = ''): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
  return `$${formatted}`;
}

export function formatDate(raw?: string | null, withTime = false): string {
  if (!raw) return '-';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  }).format(date);
}

export function extractPaginated<T>(
  raw: unknown,
  candidateKeys: string[],
  mapItem: (rec: Record<string, unknown>) => T,
  fallbackPage = 1,
  fallbackLimit = 10,
): PaginatedResult<T> {
  if (Array.isArray(raw)) {
    const items = raw
      .map((item) => asRecord(item))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map(mapItem);
    return {
      items,
      page: fallbackPage,
      limit: fallbackLimit,
      total: items.length,
      totalPages: 1,
    };
  }

  const map = asRecord(raw) ?? {};
  let rawList: unknown[] = [];

  for (const key of [...candidateKeys, 'docs', 'items', 'results', 'data']) {
    if (Array.isArray(map[key])) {
      rawList = map[key] as unknown[];
      break;
    }
  }

  if (rawList.length === 0) {
    for (const v of Object.values(map)) {
      if (Array.isArray(v)) {
        rawList = v;
        break;
      }
    }
  }

  const items = rawList
    .map((item) => asRecord(item))
    .filter((r): r is Record<string, unknown> => r !== null)
    .map(mapItem);

  const meta =
    asRecord(map.pagination) ?? asRecord(map.meta) ?? map;
  const page = Math.max(1, asNumber(meta.page, fallbackPage));
  const limit = Math.max(1, asNumber(meta.limit, fallbackLimit));
  const total = asNumber(meta.total ?? meta.totalDocs ?? meta.count, items.length);
  const computedPages = Math.max(1, Math.ceil(total / limit));
  const totalPages = Math.max(
    1,
    asNumber(meta.totalPages ?? meta.pages, computedPages),
  );

  return { items, page, limit, total, totalPages };
}

export function parseUserSubscription(
  raw: unknown,
): UserSubscriptionSummary | null {
  const map = asRecord(raw);
  if (!map) return null;
  const planObj = asRecord(map.plan ?? (asRecord(map.planId) ? map.planId : null));
  const planId = planObj
    ? asString(planObj._id ?? planObj.id)
    : asString(map.planId);
  const planName = asString(map.planName ?? planObj?.name);
  const planSlug = asString(map.planSlug ?? planObj?.slug);
  const status = asString(map.status, planName || planSlug ? 'active' : 'none').toLowerCase();

  if (!planId && !planName && !planSlug && (status === 'none' || !status)) {
    return null;
  }

  return {
    id: asString(map._id ?? map.id) || undefined,
    planId: planId || undefined,
    planName: planName || planSlug || 'Pro Plan',
    planSlug: planSlug || undefined,
    status,
    isTrial: asBool(map.isTrial, status === 'trialing'),
    autoRenew: asBool(map.autoRenew, false),
    startDate: asString(map.startDate ?? map.startedAt) || undefined,
    endDate: asString(map.endDate ?? map.expiresAt ?? map.currentPeriodEnd) || undefined,
    trialEndsAt: asString(map.trialEndsAt) || undefined,
    note: asString(map.note) || undefined,
  };
}

export function parseAdminUser(raw: Record<string, unknown>): AdminUserItem {
  const stats = asRecord(raw.stats) ?? raw;
  const sub =
    parseUserSubscription(raw.subscription ?? raw.currentSubscription ?? raw.activeSubscription);

  return {
    id: asString(raw._id ?? raw.id),
    name: asString(raw.name, 'Unnamed User'),
    email: asString(raw.email),
    role: asString(raw.role, 'user').toLowerCase(),
    avatar: asString(raw.avatar ?? raw.image) || undefined,
    isActive: asBool(raw.isActive, true),
    isEmailVerified: asBool(raw.isEmailVerified, false),
    currency: asString(raw.currency, 'USD').toUpperCase(),
    createdAt: asString(raw.createdAt) || undefined,
    lastLoginAt: asString(raw.lastLoginAt) || undefined,
    purchasesCount: asNumber(
      stats.purchasesCount ?? stats.totalPurchases ?? raw.purchasesCount,
      0,
    ),
    assetsCount: asNumber(
      stats.assetsCount ?? stats.totalAssets ?? raw.assetsCount,
      0,
    ),
    totalAssetsValue: asNumber(
      stats.totalAssetsValue ?? stats.assetsValue ?? raw.totalAssetsValue,
      0,
    ),
    subscription: sub,
  };
}

export function parseAdminUserDetails(raw: unknown): AdminUserDetails {
  const root = asRecord(raw) ?? {};
  const userRec = asRecord(root.user ?? root.profile) ?? root;
  const base = parseAdminUser({
    ...root,
    ...userRec,
    subscription:
      userRec.subscription ??
      root.currentSubscription ??
      root.subscription,
  });
  const stats = asRecord(root.stats ?? root.summary ?? userRec.stats) ?? {};
  const warranties = asRecord(root.warranties ?? stats.warranties) ?? {};
  const rawHistory = Array.isArray(root.recentSubscriptionHistory)
    ? root.recentSubscriptionHistory
    : Array.isArray(root.subscriptionHistory)
    ? root.subscriptionHistory
    : Array.isArray(root.transactions)
      ? root.transactions
      : Array.isArray(root.history)
        ? root.history
        : [];

  const dRaw = asRecord(root.subscriptionDays);
  const refBy = dRaw ? asRecord(dRaw.referredBy) : null;
  const subscriptionDays = dRaw
    ? {
        provider: typeof dRaw.provider === 'string' ? dRaw.provider : null,
        isTrial: asBool(dRaw.isTrial, false),
        totalDays: asNumber(dRaw.totalDays),
        remainingDays: asNumber(dRaw.remainingDays),
        usedDays: asNumber(dRaw.usedDays),
        planDays: asNumber(dRaw.planDays),
        carriedDays: asNumber(dRaw.carriedDays),
        rewardDays: asNumber(dRaw.rewardDays),
        bonusDays: asNumber(dRaw.bonusDays),
        referralsMade: asNumber(dRaw.referralsMade),
        referredBy: refBy
          ? {
              name: String(refBy.name ?? ''),
              email: String(refBy.email ?? ''),
            }
          : null,
      }
    : undefined;

  return {
    ...base,
    subscriptionDays,
    purchasesCount: asNumber(
      stats.purchasesCount ?? stats.totalPurchases ?? base.purchasesCount,
    ),
    assetsCount: asNumber(
      stats.assetsCount ?? stats.totalAssets ?? base.assetsCount,
    ),
    totalAssetsValue: asNumber(
      stats.totalAssetsValue ??
        stats.totalAssetValuation ??
        stats.assetsValue ??
        base.totalAssetsValue,
    ),
    totalPurchasesAmount: asNumber(
      stats.totalPurchasesAmount ??
        stats.totalPurchaseAmount ??
        stats.totalSpend ??
        root.totalPurchasesAmount,
    ),
    warrantiesActive: asNumber(
      warranties.active ?? stats.warrantiesActive ?? root.warrantiesActive,
    ),
    warrantiesExpiringSoon: asNumber(
      warranties.expiringSoon ??
        warranties.expireSoon ??
        stats.warrantiesExpiringSoon,
    ),
    warrantiesExpired: asNumber(
      warranties.expired ?? stats.warrantiesExpired,
    ),
    subscriptionHistory: rawHistory
      .map((item) => asRecord(item))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map(parseSubscriptionTransaction),
  };
}

export function parseSubscriptionPlan(
  raw: Record<string, unknown>,
): SubscriptionPlanItem {
  const rawFeatures = Array.isArray(raw.features) ? raw.features : [];
  const maxRaw = raw.maxAssets;
  const maxAssets =
    maxRaw === null || maxRaw === undefined || maxRaw === ''
      ? null
      : asNumber(maxRaw, 0);

  return {
    id: asString(raw._id ?? raw.id),
    name: asString(raw.name, 'Untitled Plan'),
    slug: asString(raw.slug),
    description: asString(raw.description),
    price: asNumber(raw.price, 0),
    currency: asString(raw.currency, 'USD').toUpperCase(),
    billingCycle: asString(raw.billingCycle, 'monthly').toLowerCase(),
    durationDays: asNumber(raw.durationDays, 30),
    trialDays: asNumber(raw.trialDays, 0),
    features: rawFeatures.map((f) => asString(f)).filter(Boolean),
    maxAssets,
    isPopular: asBool(raw.isPopular, false),
    isActive: asBool(raw.isActive, true),
    sortOrder: asNumber(raw.sortOrder, 0),
    createdAt: asString(raw.createdAt) || undefined,
  };
}

function pickUserId(
  raw: Record<string, unknown>,
  user: Record<string, unknown> | null,
): string | undefined {
  const fromObj = asString(user?._id ?? user?.id);
  if (fromObj) return fromObj;
  const direct = asString(raw.userId);
  return direct && typeof raw.userId === 'string' ? direct : undefined;
}

export function parseSubscriptionTransaction(
  raw: Record<string, unknown>,
): SubscriptionTransactionItem {
  const userObj = asRecord(raw.user ?? raw.userId);
  const planObj = asRecord(raw.plan ?? raw.planId);

  return {
    id: asString(raw._id ?? raw.id),
    userId: pickUserId(raw, userObj),
    event: asString(raw.event ?? raw.type ?? raw.action, 'subscribed').toLowerCase(),
    userName: asString(
      raw.userName ?? userObj?.name,
      'User',
    ),
    userEmail: asString(raw.userEmail ?? userObj?.email),
    planName: asString(raw.planName ?? planObj?.name, 'Subscription Plan'),
    planSlug: asString(raw.planSlug ?? planObj?.slug),
    amount: asNumber(raw.amount ?? raw.price ?? planObj?.price, 0),
    currency: asString(raw.currency ?? planObj?.currency, 'USD').toUpperCase(),
    isTrial: asBool(raw.isTrial, false),
    status: asString(raw.status, 'completed'),
    paymentMethod: asString(raw.paymentMethod) || undefined,
    transactionId: asString(raw.transactionId) || undefined,
    note: asString(raw.note) || undefined,
    startedAt: asString(raw.startedAt) || undefined,
    expiresAt: asString(raw.expiresAt) || undefined,
    createdAt: asString(raw.createdAt ?? raw.date ?? raw.updatedAt) || undefined,
  };
}

export function parseSubscriptionSummary(raw: unknown): SubscriptionSummary {
  const root = asRecord(raw) ?? {};
  const rows = Array.isArray(root.byCurrency) ? root.byCurrency : [];
  return {
    totalRecords: asNumber(root.totalRecords),
    paidCount: asNumber(root.paidCount),
    trialCount: asNumber(root.trialCount),
    cancelledCount: asNumber(root.cancelledCount),
    activeCount: asNumber(root.activeCount),
    byCurrency: rows
      .map((r) => asRecord(r))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map((r) => ({
        currency: asString(r.currency, 'USD').toUpperCase(),
        records: asNumber(r.records),
        sales: asNumber(r.sales),
        revenue: asNumber(r.revenue),
        active: asNumber(r.active),
      })),
  };
}

export function parseDashboardStats(raw: unknown): AdminDashboardStats {
  const root = asRecord(raw) ?? {};
  const users = asRecord(root.users) ?? {};
  const purchases = asRecord(root.purchases) ?? {};
  const assets = asRecord(root.assets) ?? {};
  const warranties = asRecord(root.warranties) ?? {};
  const subscriptions = asRecord(root.subscriptions ?? root.billing) ?? {};
  const revenue = asRecord(root.revenue ?? subscriptions.revenue) ?? {};
  const summary = asRecord(root.summary) ?? {};
  const recent = asRecord(root.recentActivity) ?? {};

  const recentUsersRaw = Array.isArray(recent.recentUsers)
    ? recent.recentUsers
    : Array.isArray(root.recentUsers)
      ? root.recentUsers
      : [];
  const recentTxnsRaw = Array.isArray(recent.recentSubscriptions)
    ? recent.recentSubscriptions
    : Array.isArray(root.recentTransactions)
      ? root.recentTransactions
      : Array.isArray(root.recentSubscriptions)
        ? root.recentSubscriptions
        : [];

  return {
    usersTotal: asNumber(
      users.total ?? users.count ?? root.totalUsers ?? root.usersCount,
    ),
    usersActive: asNumber(
      users.active ?? users.activeCount ?? root.activeUsers,
    ),
    usersVerified: asNumber(
      users.verified ?? users.emailVerified ?? root.verifiedUsers,
    ),
    usersNewThisMonth: asNumber(
      users.newThisMonth ?? users.recent ?? root.newUsersThisMonth,
    ),
    purchasesTotal: asNumber(
      purchases.total ?? purchases.count ?? root.totalPurchases,
    ),
    purchasesSpendTotal: asNumber(
      purchases.totalVolume ??
        summary.totalPurchaseVolume ??
        purchases.totalAmount ??
        purchases.totalSpend ??
        purchases.value ??
        root.totalPurchaseSpend,
    ),
    assetsTotal: asNumber(
      assets.total ?? assets.count ?? assets.tracked ?? root.totalAssets,
    ),
    assetsTotalValue: asNumber(
      assets.totalValuation ??
        summary.totalAssetsValuation ??
        assets.totalValue ??
        assets.totalAssetsValue ??
        assets.valuation ??
        root.totalAssetsValue,
    ),
    warrantiesActive: asNumber(
      warranties.active ?? warranties.underWarranty ?? root.activeWarranties,
    ),
    warrantiesExpiringSoon: asNumber(
      warranties.expiringSoon ?? warranties.expireSoon ?? root.expiringWarranties,
    ),
    warrantiesExpired: asNumber(
      warranties.expired ?? root.expiredWarranties,
    ),
    subscriptionsActive: asNumber(
      users.paidSubscribers ??
        summary.paidSubscribers ??
        subscriptions.active ??
        subscriptions.activeCount ??
        root.activeSubscriptions,
    ),
    subscriptionsTrialing: asNumber(
      users.trialing ??
        summary.trialingUsers ??
        subscriptions.trialing ??
        subscriptions.trials ??
        subscriptions.activeTrials ??
        root.activeTrials,
    ),
    subscriptionsCancelled: asNumber(
      summary.cancelledSubscriptions ??
        subscriptions.cancelled ??
        root.cancelledSubscriptions,
    ),
    revenueTotal: asNumber(
      revenue.totalSubscriptionRevenue ??
        summary.totalIncome ??
        revenue.total ??
        subscriptions.totalRevenue ??
        subscriptions.revenue ??
        root.subscriptionRevenue ??
        root.totalRevenue,
    ),
    currency: asString(
      revenue.currency ?? subscriptions.currency ?? root.currency,
      'USD',
    ).toUpperCase(),
    recentUsers: recentUsersRaw
      .map((item) => asRecord(item))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map(parseAdminUser),
    recentTransactions: recentTxnsRaw
      .map((item) => asRecord(item))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map(parseSubscriptionTransaction),
    raw: root,
  };
}

export const DEFAULT_POLICY_LICENSE: PolicyLicenseData = {
  version: '1.0.0',
  privacyPolicy: {
    title: 'Privacy Policy',
    summary:
      'We protect your personal inventory, receipts, warranty documents, and account credentials with encrypted transport and scoped access controls.',
    highlights: [
      'Private purchase & asset storage',
      'Single-use OTP verification',
      'No third-party sale of personal data',
    ],
  },
  termsOfService: {
    title: 'Terms of Service',
    summary:
      'By creating an account or using Ownora, you agree to keep your login credentials secure and store only authorized purchase records and receipts.',
    highlights: [
      'Accurate account information',
      'Authorized personal or business use',
      'Subject to plan limits and fair use',
    ],
  },
  license: {
    title: 'Software License',
    licenseType: 'Proprietary',
    copyright: '© 2026 Ownora. All rights reserved.',
  },
};

export function parsePolicyLicense(raw: unknown): PolicyLicenseData {
  const root = asRecord(raw);
  if (!root) return DEFAULT_POLICY_LICENSE;

  const privacy = asRecord(root.privacyPolicy) ?? {};
  const terms = asRecord(root.termsOfService ?? root.terms) ?? {};
  const license = asRecord(root.license) ?? {};

  const parseHighlights = (arr: unknown, fallback: string[]) => {
    if (!Array.isArray(arr)) return fallback;
    const cleaned = arr.map((x) => asString(x)).filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  };

  return {
    version: asString(root.version, DEFAULT_POLICY_LICENSE.version),
    updatedAt: asString(root.updatedAt) || undefined,
    privacyPolicy: {
      title: asString(privacy.title, 'Privacy Policy'),
      summary: asString(
        privacy.summary ?? privacy.description,
        DEFAULT_POLICY_LICENSE.privacyPolicy.summary,
      ),
      highlights: parseHighlights(
        privacy.highlights ?? privacy.items,
        DEFAULT_POLICY_LICENSE.privacyPolicy.highlights,
      ),
    },
    termsOfService: {
      title: asString(terms.title, 'Terms of Service'),
      summary: asString(
        terms.summary ?? terms.description,
        DEFAULT_POLICY_LICENSE.termsOfService.summary,
      ),
      highlights: parseHighlights(
        terms.highlights ?? terms.items,
        DEFAULT_POLICY_LICENSE.termsOfService.highlights,
      ),
    },
    license: {
      title: asString(license.title, 'Software License'),
      licenseType: asString(license.licenseType ?? license.type, 'Proprietary'),
      copyright: asString(
        license.copyright,
        DEFAULT_POLICY_LICENSE.license.copyright,
      ),
    },
  };
}

export function parseDashboardCharts(
  raw: unknown,
  range: string,
): AdminDashboardCharts {
  const root = asRecord(raw) ?? {};
  const charts = asRecord(root.charts) ?? root;
  const currency = asString(root.currency ?? charts.currency, 'USD').toUpperCase();

  const labelsRaw = Array.isArray(charts.labels) ? charts.labels : [];
  if (labelsRaw.length > 0) {
    const signups = Array.isArray(charts.userSignups) ? charts.userSignups : [];
    const rev = Array.isArray(charts.subscriptionRevenue)
      ? charts.subscriptionRevenue
      : [];
    const purchases = Array.isArray(charts.purchasesCreated)
      ? charts.purchasesCreated
      : [];
    const assets = Array.isArray(charts.assetsCreated)
      ? charts.assetsCreated
      : [];

    const points: DashboardChartPoint[] = labelsRaw.map((lbl, idx) => ({
      label: asString(lbl, `${idx + 1}`),
      users: asNumber(signups[idx], 0),
      revenue: asNumber(rev[idx], 0),
      purchases: asNumber(purchases[idx], 0),
      assets: asNumber(assets[idx], 0),
    }));

    return {
      range: asString(root.range, range),
      currency,
      points,
      raw: root,
    };
  }

  const userGrowth = Array.isArray(charts.userGrowth) ? charts.userGrowth : [];
  const revenueTrend = Array.isArray(charts.revenueTrend)
    ? charts.revenueTrend
    : [];
  const purchasesVsAssets = Array.isArray(charts.purchasesVsAssets)
    ? charts.purchasesVsAssets
    : [];
  const timeline = Array.isArray(charts.timeline ?? charts.series ?? charts.data)
    ? ((charts.timeline ?? charts.series ?? charts.data) as unknown[])
    : [];

  if (timeline.length > 0 && userGrowth.length === 0) {
    const points = timeline
      .map((entry) => asRecord(entry))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map((r) => ({
        label: asString(r.label ?? r.date ?? r.period ?? r.month ?? r._id, '—'),
        users: asNumber(r.users ?? r.userSignups ?? r.count, 0),
        revenue: asNumber(r.revenue ?? r.amount ?? r.subscriptionRevenue, 0),
        purchases: asNumber(r.purchases ?? r.purchasesCount, 0),
        assets: asNumber(r.assets ?? r.assetsCount, 0),
      }));
    return { range: asString(root.range, range), currency, points, raw: root };
  }

  const byLabel = new Map<string, DashboardChartPoint>();
  const ensurePoint = (lbl: string): DashboardChartPoint => {
    const clean = lbl || '—';
    let existing = byLabel.get(clean);
    if (!existing) {
      existing = { label: clean, users: 0, revenue: 0, purchases: 0, assets: 0 };
      byLabel.set(clean, existing);
    }
    return existing;
  };

  for (const rawItem of userGrowth) {
    const r = asRecord(rawItem);
    if (!r) continue;
    const pt = ensurePoint(
      asString(r.label ?? r.date ?? r.period ?? r.month ?? r._id),
    );
    pt.users = asNumber(
      r.newUsers ?? r.count ?? r.users ?? r.value ?? r.total,
      0,
    );
  }

  for (const rawItem of revenueTrend) {
    const r = asRecord(rawItem);
    if (!r) continue;
    const pt = ensurePoint(
      asString(r.label ?? r.date ?? r.period ?? r.month ?? r._id),
    );
    pt.revenue = asNumber(r.revenue ?? r.amount ?? r.value ?? r.total, 0);
  }

  for (const rawItem of purchasesVsAssets) {
    const r = asRecord(rawItem);
    if (!r) continue;
    const pt = ensurePoint(
      asString(r.label ?? r.date ?? r.period ?? r.month ?? r._id),
    );
    pt.purchases = asNumber(r.purchases ?? r.purchasesCount ?? r.purchase, 0);
    pt.assets = asNumber(r.assets ?? r.assetsCount ?? r.asset, 0);
  }

  return {
    range: asString(root.range, range),
    currency,
    points: Array.from(byLabel.values()),
    raw: root,
  };
}

export function parseAdminNotification(
  raw: Record<string, unknown>,
): AdminNotificationItem {
  const userObj = asRecord(raw.user ?? raw.userId);
  const actor = asRecord(raw.actor);
  return {
    id: asString(raw._id ?? raw.id),
    title: asString(raw.title, 'Notification'),
    message: asString(raw.message ?? raw.body),
    type: asString(raw.type, 'account').toLowerCase(),
    isRead: asBool(raw.isRead ?? raw.read, false),
    userName: asString(raw.userName ?? userObj?.name) || undefined,
    userEmail: asString(raw.userEmail ?? userObj?.email) || undefined,
    actorId: asString(actor?.id ?? actor?._id) || undefined,
    actorName: asString(actor?.name) || undefined,
    actorEmail: asString(actor?.email) || undefined,
    actorImage: asString(actor?.image ?? actor?.avatar) || undefined,
    targetAudience: asString(raw.targetAudience ?? raw.audience) || undefined,
    planSlug: asString(raw.planSlug) || undefined,
    recipientCount:
      raw.recipientCount !== undefined || raw.sentCount !== undefined
        ? asNumber(raw.recipientCount ?? raw.sentCount, 0)
        : undefined,
    createdAt: asString(raw.createdAt) || undefined,
  };
}

export function parseAdminNotificationsResult(
  raw: unknown,
  fallbackPage = 1,
  fallbackLimit = 20,
): AdminNotificationsResult {
  const pageData = extractPaginated(
    raw,
    ['notifications', 'history', 'items', 'docs'],
    parseAdminNotification,
    fallbackPage,
    fallbackLimit,
  );
  const root = asRecord(raw) ?? {};
  const counts = asRecord(root.counts) ?? {};
  const unreadCount = asNumber(
    counts.unread ?? root.unreadCount,
    pageData.items.filter((i) => !i.isRead).length,
  );
  const allCount = asNumber(counts.all ?? pageData.total, pageData.total);

  return { ...pageData, unreadCount, allCount };
}

function pickImage(direct: unknown, user: Record<string, unknown> | null): string | undefined {
  return (
    asString(
      direct ??
        user?.avatar ??
        user?.image ??
        user?.profileImage ??
        user?.profilePicture ??
        user?.photo,
    ) || undefined
  );
}

export function parseAdminReferral(
  raw: Record<string, unknown>,
): AdminReferralItem {
  const referrer = asRecord(raw.referrer ?? raw.referrerId);
  const referee = asRecord(raw.referee ?? raw.referredUser ?? raw.refereeId);

  return {
    id: asString(raw._id ?? raw.id),
    referralCode: asString(raw.referralCode ?? raw.code ?? referrer?.referralCode),
    referrerId: asString(referrer?._id ?? referrer?.id ?? raw.referrerId) || undefined,
    referrerImage: pickImage(raw.referrerImage ?? raw.referrerAvatar, referrer),
    refereeId: asString(referee?._id ?? referee?.id ?? raw.refereeId) || undefined,
    refereeImage: pickImage(raw.refereeImage ?? raw.refereeAvatar, referee),
    referrerName: asString(
      raw.referrerName ?? referrer?.name,
      asString(raw.referrerEmail ?? referrer?.email, 'Referrer'),
    ),
    referrerEmail: asString(raw.referrerEmail ?? referrer?.email) || undefined,
    refereeName: asString(
      raw.refereeName ?? raw.referredUserName ?? referee?.name,
      asString(raw.refereeEmail ?? referee?.email, 'Invited User'),
    ),
    refereeEmail: asString(raw.refereeEmail ?? referee?.email) || undefined,
    status: asString(raw.status, 'pending').toLowerCase(),
    rewardDays:
      raw.rewardDaysGranted !== undefined
        ? asNumber(raw.rewardDaysGranted, 0) +
          asNumber(raw.milestoneBonusDaysGranted, 0)
        : raw.rewardDays !== undefined || raw.rewardProDays !== undefined
          ? asNumber(raw.rewardDays ?? raw.rewardProDays, 0)
          : undefined,
    refereeBonusDays:
      raw.refereeBonusDaysGranted !== undefined
        ? asNumber(raw.refereeBonusDaysGranted, 0)
        : undefined,
    adminNote: asString(raw.adminNote) || undefined,
    createdAt: asString(raw.createdAt) || undefined,
  };
}

export function parseAdminReferralsResult(
  raw: unknown,
  fallbackPage = 1,
  fallbackLimit = 10,
): AdminReferralsResult {
  const root = asRecord(raw) ?? {};
  const pageData = extractPaginated(
    raw,
    ['referrals', 'history', 'items', 'docs'],
    parseAdminReferral,
    fallbackPage,
    fallbackLimit,
  );
  const stats = asRecord(root.stats ?? root.summary) ?? {};
  const topRaw = Array.isArray(root.topReferrers) ? root.topReferrers : [];

  return {
    ...pageData,
    totalReferrals: asNumber(
      stats.total ?? stats.totalReferrals ?? pageData.total,
      pageData.total,
    ),
    rewardedCount: asNumber(
      stats.rewardedReferrals ?? stats.rewarded ?? stats.rewardedCount,
      pageData.items.filter((i) => i.status === 'rewarded').length,
    ),
    pendingCount: asNumber(
      stats.pendingReferrals ?? stats.pending ?? stats.pendingCount,
      pageData.items.filter((i) => i.status === 'pending').length,
    ),
    rejectedCount: asNumber(stats.rejectedReferrals ?? stats.rejectedCount, 0),
    totalRewardDaysGranted: asNumber(stats.totalRewardDaysGranted, 0),
    topReferrers: topRaw
      .map((r) => asRecord(r))
      .filter((r): r is Record<string, unknown> => r !== null)
      .map((r) => {
        const userObj = asRecord(r.user ?? r.referrer) ?? r;
        return {
          userId: asString(r.userId ?? userObj._id ?? userObj.id),
          name: asString(r.name ?? userObj.name, 'User'),
          email: asString(r.email ?? userObj.email) || undefined,
          referralCode: asString(r.referralCode ?? userObj.referralCode) || undefined,
          count: asNumber(
            r.count ?? r.referralCount ?? r.referralsCount ?? r.totalReferrals,
            0,
          ),
        };
      }),
  };
}

export function parseAdminReferralSettings(raw: unknown): AdminReferralSettings {
  const root = asRecord(raw) ?? {};
  const s = asRecord(root.settings) ?? root;
  return {
    isEnabled: asBool(s.isEnabled, true),
    rewardPlanSlug: asString(s.rewardPlanSlug, 'premium-monthly'),
    referralsRequiredForReward: Math.max(
      1,
      asNumber(s.referralsRequiredForReward ?? s.referralsPerReward, 1),
    ),
    rewardProDaysPerReferral: asNumber(
      s.rewardProDaysPerReferral ?? s.rewardDaysPerReferral,
      7,
    ),
    refereeBonusDays: asNumber(
      s.refereeBonusDays ?? s.rewardForReferredUserDays,
      3,
    ),
    maxReferralsPerUser: asNumber(s.maxReferralsPerUser, 50),
    milestones: (Array.isArray(s.milestones) ? s.milestones : [])
      .map((m) => asRecord(m))
      .filter((m): m is Record<string, unknown> => m !== null)
      .map((m) => ({
        referrals: asNumber(m.referrals, 0),
        bonusDays: asNumber(m.bonusDays, 0),
      }))
      .filter((m) => m.referrals > 0 && m.bonusDays > 0),
  };
}

export function parseCatalogItem(raw: Record<string, unknown>): CatalogItem {
  return {
    id: asString(raw._id ?? raw.id),
    name: asString(raw.name, 'Untitled'),
    description: asString(raw.description) || undefined,
    image: asString(raw.image) || undefined,
    rate: raw.rate !== undefined ? asNumber(raw.rate, 0) : undefined,
    isDefault: raw.isDefault !== undefined ? asBool(raw.isDefault, false) : undefined,
    isGlobal: raw.isGlobal !== undefined ? asBool(raw.isGlobal, true) : undefined,
    isActive: asBool(raw.isActive, true),
    createdAt: asString(raw.createdAt) || undefined,
  };
}

export function parseMonitorPurchase(
  raw: Record<string, unknown>,
): MonitorPurchaseItem {
  const user = asRecord(raw.user ?? raw.userId);
  const category = asRecord(raw.category ?? raw.categoryId);
  const brand = asRecord(raw.brand ?? raw.brandId);
  return {
    id: asString(raw._id ?? raw.id),
    userId: pickUserId(raw, user),
    productName: asString(raw.productName ?? raw.name, 'Purchase'),
    userName: asString(raw.userName ?? user?.name, 'User'),
    userEmail: asString(raw.userEmail ?? user?.email) || undefined,
    categoryName: asString(raw.categoryName ?? category?.name) || undefined,
    brandName: asString(raw.brandName ?? brand?.name) || undefined,
    purchaseType: asString(raw.purchaseType, 'online').toLowerCase(),
    amount: asNumber(
      raw.totalAmount ?? raw.finalAmount ?? raw.amount ?? raw.subtotal ?? raw.unitPrice,
      0,
    ),
    currency: currencyCodeOrEmpty(raw.currencyCode ?? raw.currency),
    addToAsset: asBool(raw.addToAsset, false),
    purchaseDate: asString(raw.purchaseDate ?? raw.createdAt) || undefined,
    createdAt: asString(raw.createdAt) || undefined,
  };
}

function lastHistoryValue(history: unknown): number | undefined {
  if (!Array.isArray(history) || history.length === 0) return undefined;
  const last = asRecord(history[history.length - 1]);
  return last && last.value !== undefined ? asNumber(last.value, 0) : undefined;
}

export function parseMonitorAsset(raw: Record<string, unknown>): MonitorAssetItem {
  const user = asRecord(raw.user ?? raw.userId);
  const category = asRecord(raw.category ?? raw.categoryId);
  const warranty = asRecord(raw.warranty) ?? {};
  return {
    id: asString(raw._id ?? raw.id),
    userId: pickUserId(raw, user),
    assetName: asString(raw.assetName ?? raw.productName ?? raw.name, 'Asset'),
    userName: asString(raw.userName ?? user?.name, 'User'),
    userEmail: asString(raw.userEmail ?? user?.email) || undefined,
    categoryName: asString(raw.categoryName ?? category?.name) || undefined,
    purchaseValue: asNumber(
      raw.purchasePrice ?? raw.totalAmount ?? raw.finalAmount ?? raw.unitPrice,
      0,
    ),
    currentValue: asNumber(
      raw.currentEstimatedValue ??
        raw.estimatedValue ??
        raw.currentValue ??
        lastHistoryValue(raw.valueHistory) ??
        raw.totalAmount ??
        raw.unitPrice,
      0,
    ),
    currency: currencyCodeOrEmpty(raw.currencyCode ?? raw.currency),
    warrantyStatus: deriveWarrantyStatus(
      asString(raw.warrantyStatus ?? warranty.status) || undefined,
      asString(raw.warrantyEndDate ?? warranty.endDate) || undefined,
    ),
    warrantyEndDate:
      asString(raw.warrantyEndDate ?? warranty.endDate) || undefined,
    createdAt: asString(raw.createdAt) || undefined,
  };
}

/** The API sends only the warranty end date for assets; derive the status from it. */
function deriveWarrantyStatus(
  given: string | undefined,
  endDate: string | undefined,
): string | undefined {
  if (given) return given;
  if (!endDate) return undefined;
  const end = new Date(endDate).getTime();
  if (Number.isNaN(end)) return undefined;
  const now = Date.now();
  if (end < now) return 'expired';
  if (end <= now + 30 * 86400000) return 'expiring_soon';
  return 'active';
}

export function parseMonitorWarranty(
  raw: Record<string, unknown>,
): MonitorWarrantyItem {
  const user = asRecord(raw.user ?? raw.userId);
  const purchase = asRecord(raw.purchase ?? raw.purchaseId);
  return {
    id: asString(raw._id ?? raw.id),
    userId: pickUserId(raw, user),
    itemName: asString(
      raw.itemName ?? raw.productName ?? raw.assetName ?? purchase?.productName,
      'Warranty Item',
    ),
    userName: asString(raw.userName ?? user?.name, 'User'),
    userEmail: asString(raw.userEmail ?? user?.email) || undefined,
    status: asString(raw.status ?? raw.warrantyStatus, 'active').toLowerCase(),
    warrantyEndDate:
      asString(raw.warrantyEndDate ?? raw.endDate ?? raw.expiresAt) || undefined,
    returnEndDate: asString(raw.returnEndDate ?? raw.returnDeadline) || undefined,
    daysRemaining:
      raw.daysRemaining !== undefined ? asNumber(raw.daysRemaining, 0) : undefined,
    provider: asString(raw.provider ?? raw.warrantyProvider) || undefined,
  };
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  siteName: 'Ownora',
  siteTagline: 'Personal Purchase Vault',
  siteLogo: '',
  siteFavicon: '',
  metaTitle: '',
  metaDescription: '',
  siteDescription: '',
  siteEmail: '',
  sitePhone: '',
  siteAddress: '',
  siteFooter: '',
  clientSideUrl: '',
  facebookUrl: '',
  twitterUrl: '',
  instagramUrl: '',
  linkedinUrl: '',
  googlePlayUrl: '',
  appStoreUrl: '',
};

export function parseSiteSettings(raw: unknown): SiteSettingsData {
  const r = asRecord(raw) ?? {};
  const out = { ...DEFAULT_SITE_SETTINGS };
  (Object.keys(out) as Array<keyof SiteSettingsData>).forEach((key) => {
    out[key] = asString(r[key], DEFAULT_SITE_SETTINGS[key]);
  });
  return out;
}

export function parseFaq(raw: Record<string, unknown>): FaqRecord {
  return {
    id: asString(raw._id ?? raw.id),
    question: asString(raw.question),
    answer: asString(raw.answer),
    sortOrder: asNumber(raw.sortOrder, 0),
    isActive: asBool(raw.isActive, true),
  };
}
