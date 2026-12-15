export interface BaseResponse<T = unknown> {
  error: boolean;
  msg: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> extends PaginationMeta {
  items: T[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  avatar?: string | null;
  dateOfBirth?: string | null;
  isActive: boolean;
  isEmailVerified: boolean;
  currency?: string;
  createdAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AdminDashboardStats {
  usersTotal: number;
  usersActive: number;
  usersVerified: number;
  usersNewThisMonth: number;
  purchasesTotal: number;
  purchasesSpendTotal: number;
  assetsTotal: number;
  assetsTotalValue: number;
  warrantiesActive: number;
  warrantiesExpiringSoon: number;
  warrantiesExpired: number;
  subscriptionsActive: number;
  subscriptionsTrialing: number;
  subscriptionsCancelled: number;
  revenueTotal: number;
  currency: string;
  recentUsers: AdminUserItem[];
  recentTransactions: SubscriptionTransactionItem[];
  raw: Record<string, unknown>;
}

export interface UserSubscriptionSummary {
  id?: string;
  planId?: string;
  planName?: string;
  planSlug?: string;
  status: string;
  isTrial: boolean;
  autoRenew: boolean;
  startDate?: string;
  endDate?: string;
  trialEndsAt?: string;
  note?: string;
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | string;
  avatar?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  currency: string;
  createdAt?: string;
  lastLoginAt?: string;
  purchasesCount: number;
  assetsCount: number;
  totalAssetsValue: number;
  subscription?: UserSubscriptionSummary | null;
}

export interface EmailSettingsData {
  isConfigured: boolean;
  hasApiKey: boolean;
  apiKey: string;
  apiKeyMasked: string;
  fromName: string;
  fromEmail: string;
  source: 'admin-panel' | 'environment' | string;
  updatedAt?: string;
}

export interface AdminUserDetails extends AdminUserItem {
  totalPurchasesAmount: number;
  warrantiesActive: number;
  warrantiesExpiringSoon: number;
  warrantiesExpired: number;
  subscriptionHistory: SubscriptionTransactionItem[];
  subscriptionDays?: AdminSubscriptionDays;
}

export interface AdminSubscriptionDays {
  provider: string | null;
  isTrial: boolean;
  totalDays: number;
  remainingDays: number;
  usedDays: number;
  planDays: number;
  carriedDays: number;
  rewardDays: number;
  bonusDays: number;
  referralsMade: number;
  referredBy: { name: string; email: string } | null;
}

export interface AdminAssignSubscriptionPayload {
  planId: string;
  status: 'trialing' | 'active' | 'cancelled' | 'expired';
  durationDays?: number;
  isTrial: boolean;
  autoRenew: boolean;
  note?: string;
}

export type BillingCycle =
  | 'free'
  | 'monthly'
  | 'quarterly'
  | 'half_yearly'
  | 'yearly'
  | 'lifetime';

export interface SubscriptionPlanItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: BillingCycle | string;
  durationDays: number;
  trialDays: number;
  features: string[];
  maxAssets: number | null;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
}

export interface UpsertSubscriptionPlanPayload {
  name: string;
  slug?: string;
  description?: string;
  price: number;
  currency: string;
  billingCycle: BillingCycle;
  durationDays: number;
  trialDays: number;
  features: string[];
  maxAssets: number | null;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
}

export type SubscriptionEvent =
  | 'trial_started'
  | 'subscribed'
  | 'renewed'
  | 'cancelled'
  | 'admin_assigned';

export interface SubscriptionTransactionItem {
  id: string;
  userId?: string;
  event: SubscriptionEvent | string;
  userName: string;
  userEmail: string;
  planName: string;
  planSlug: string;
  amount: number;
  currency: string;
  isTrial: boolean;
  status: string;
  paymentMethod?: string;
  transactionId?: string;
  note?: string;
  startedAt?: string;
  expiresAt?: string;
  createdAt?: string;
}

export interface SubscriptionCurrencySummary {
  currency: string;
  records: number;
  sales: number;
  revenue: number;
  active: number;
}

export interface SubscriptionSummary {
  totalRecords: number;
  paidCount: number;
  trialCount: number;
  cancelledCount: number;
  activeCount: number;
  byCurrency: SubscriptionCurrencySummary[];
}

export interface PolicySection {
  title: string;
  summary: string;
  highlights: string[];
}

export interface LicenseSection {
  title: string;
  licenseType: string;
  copyright: string;
}

export interface PolicyLicenseData {
  version: string;
  updatedAt?: string;
  privacyPolicy: PolicySection;
  termsOfService: PolicySection;
  license: LicenseSection;
}

export type DashboardChartRange = '7d' | '30d' | '6m' | '1y';

export interface DashboardChartPoint {
  label: string;
  users: number;
  revenue: number;
  purchases: number;
  assets: number;
}

export interface AdminDashboardCharts {
  range: DashboardChartRange | string;
  currency: string;
  points: DashboardChartPoint[];
  raw: Record<string, unknown>;
}

export interface AdminNotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'warranty' | 'service' | 'purchase' | 'account' | string;
  isRead: boolean;
  userName?: string;
  userEmail?: string;
  /** The user this alert is about (admin inbox), when known. */
  actorId?: string;
  actorName?: string;
  actorEmail?: string;
  actorImage?: string;
  targetAudience?: string;
  planSlug?: string;
  recipientCount?: number;
  createdAt?: string;
}

export interface AdminNotificationsResult extends PaginatedResult<AdminNotificationItem> {
  unreadCount: number;
  allCount: number;
}

export interface AdminSendNotificationPayload {
  title: string;
  message: string;
  type: 'warranty' | 'service' | 'purchase' | 'account';
  planSlug?: string;
  userIds?: string[];
  emails?: string[];
  imageUrl?: string;
  sendEmail?: boolean;
  forceDeliver?: boolean;
}

export interface AdminReferralItem {
  id: string;
  referralCode: string;
  referrerId?: string;
  referrerName: string;
  referrerEmail?: string;
  referrerImage?: string;
  refereeId?: string;
  refereeName: string;
  refereeEmail?: string;
  refereeImage?: string;
  status: 'pending' | 'rewarded' | 'rejected' | string;
  rewardDays?: number;
  refereeBonusDays?: number;
  adminNote?: string;
  createdAt?: string;
}

export interface AdminReferralsResult extends PaginatedResult<AdminReferralItem> {
  totalReferrals: number;
  rewardedCount: number;
  pendingCount: number;
  rejectedCount: number;
  totalRewardDaysGranted: number;
  topReferrers: {
    userId: string;
    name: string;
    email?: string;
    referralCode?: string;
    count: number;
  }[];
}

export interface AdminReferralSettings {
  isEnabled: boolean;
  rewardPlanSlug: string;
  /** How many successful referrals are needed to earn one reward (1 = every referral). */
  referralsRequiredForReward: number;
  rewardProDaysPerReferral: number;
  refereeBonusDays: number;
  maxReferralsPerUser: number;
  milestones: { referrals: number; bonusDays: number }[];
}

export interface CatalogItem {
  id: string;
  name: string;
  description?: string;
  image?: string;
  rate?: number;
  isDefault?: boolean;
  isGlobal?: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface MonitorPurchaseItem {
  id: string;
  userId?: string;
  productName: string;
  userName: string;
  userEmail?: string;
  categoryName?: string;
  brandName?: string;
  purchaseType: string;
  amount: number;
  currency: string;
  addToAsset: boolean;
  purchaseDate?: string;
  createdAt?: string;
}

export interface MonitorAssetItem {
  id: string;
  userId?: string;
  assetName: string;
  userName: string;
  userEmail?: string;
  categoryName?: string;
  purchaseValue: number;
  currentValue: number;
  currency: string;
  warrantyStatus?: string;
  warrantyEndDate?: string;
  createdAt?: string;
}

export interface MonitorWarrantyItem {
  id: string;
  userId?: string;
  itemName: string;
  userName: string;
  userEmail?: string;
  status: string;
  warrantyEndDate?: string;
  returnEndDate?: string;
  daysRemaining?: number;
  provider?: string;
}

export interface SiteSettingsData {
  siteName: string;
  siteTagline: string;
  siteLogo: string;
  siteFavicon: string;
  metaTitle: string;
  metaDescription: string;
  siteDescription: string;
  siteEmail: string;
  sitePhone: string;
  siteAddress: string;
  siteFooter: string;
  clientSideUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  googlePlayUrl: string;
  appStoreUrl: string;
}

export interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isActive: boolean;
}
