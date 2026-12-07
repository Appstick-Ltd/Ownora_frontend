export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api-purchasetrack.appstick.com.bd'
).replace(/\/+$/, '');

export const STORAGE_KEYS = {
  accessToken: 'ownora_admin_access_token',
  refreshToken: 'ownora_admin_refresh_token',
  user: 'ownora_admin_user',
  rememberMe: 'ownora_admin_remember_me',
} as const;
