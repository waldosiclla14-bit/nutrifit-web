'use client';

import { apiFetch, ApiError } from '@/lib/api';

/** Cookie cosmética para el guard de UX del proxy. La sesión real es HttpOnly. */
export const CUSTOMER_SESSION_COOKIE = 'nf_customer_session';

export type CustomerUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | string;
  referralCode: string;
  referredByCode: string | null;
  referralStatus: string | null;
  createdAt: string;
};

export type CustomerSession = { user: CustomerUser; balance: number };

export type BalanceMovement = {
  id: string;
  amount: number;
  type: string;
  reason: string;
  orderId: string | null;
  createdAt: string;
};

export type ReferralSummary = {
  referralCode: string;
  count: number;
  registered: number;
  pendingPurchase: number;
  rewarded: number;
  reversed: number;
  invitations: Array<{
    status: 'REGISTERED' | 'PENDING_PURCHASE' | 'REWARD_ACCRUED' | 'REVERSED' | string;
    createdAt: string;
    rewardedAt: string | null;
  }>;
};

export function setCustomerSessionCookie() {
  if (typeof window === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `${CUSTOMER_SESSION_COOKIE}=1; path=/; max-age=2592000; samesite=lax${secure}`;
}

export function clearCustomerSessionCookie() {
  if (typeof window === 'undefined') return;
  document.cookie = `${CUSTOMER_SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export async function fetchCustomerSession(): Promise<CustomerSession | null> {
  try {
    const data = await apiFetch<CustomerSession>('/customer-auth/me', { method: 'POST' });
    if (data?.user?.emailVerified) setCustomerSessionCookie();
    return data;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      clearCustomerSessionCookie();
      return null;
    }
    throw err;
  }
}

export async function registerCustomer(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  referralCode?: string;
}) {
  return apiFetch<{ ok: boolean; message: string; devVerificationToken?: string }>(
    '/customer-auth/register',
    { method: 'POST', body: input },
  );
}

export async function verifyCustomerEmail(token: string) {
  return apiFetch<{ ok: boolean; message: string }>('/customer-auth/verify-email', {
    method: 'POST',
    body: { token },
  });
}

export async function resendVerification(email: string) {
  return apiFetch<{ ok: boolean; message?: string }>('/customer-auth/resend-verification', {
    method: 'POST',
    body: { email },
  });
}

export async function loginCustomer(email: string, password: string) {
  const result = await apiFetch<{ ok: boolean; user: CustomerUser }>('/customer-auth/login', {
    method: 'POST',
    body: { email, password },
  });
  setCustomerSessionCookie();
  return result;
}

export async function logoutCustomer() {
  try {
    await apiFetch('/customer-auth/logout', { method: 'POST' });
  } finally {
    clearCustomerSessionCookie();
  }
}

export async function requestPasswordReset(email: string) {
  return apiFetch<{ ok: boolean; message: string }>('/customer-auth/forgot-password', {
    method: 'POST',
    body: { email },
  });
}

export async function resetCustomerPassword(token: string, password: string) {
  return apiFetch<{ ok: boolean; message: string }>('/customer-auth/reset-password', {
    method: 'POST',
    body: { token, password },
  });
}

export async function changeCustomerPassword(currentPassword: string, newPassword: string) {
  return apiFetch<{ ok: boolean; message: string }>('/customer-auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}

export async function validateReferralCode(code: string) {
  return apiFetch<{ code: string; referrerName: string }>('/customer-auth/validate-code', {
    method: 'POST',
    body: { code },
  });
}

export async function fetchCustomerBalance() {
  return apiFetch<{ balance: number }>('/customer-account/balance', { method: 'POST' });
}

export async function fetchBalanceMovements(limit = 50) {
  return apiFetch<{ movements: BalanceMovement[] }>('/customer-account/movements', {
    method: 'POST',
    body: { limit },
  });
}

export type CustomerOrder = {
  id: string;
  orderNumber: string | null;
  status: string;
  paymentStatus: string;
  total: number;
  balanceApplied: number;
  createdAt: string;
  updatedAt: string;
};

export async function fetchCustomerOrders(limit = 20) {
  return apiFetch<{ orders: CustomerOrder[] }>('/customer-account/orders', {
    method: 'POST',
    body: { limit },
  });
}

export async function fetchReferralSummary() {
  return apiFetch<ReferralSummary>('/customer-account/referrals', { method: 'POST' });
}

export async function updateCustomerProfile(name: string) {
  return apiFetch<CustomerSession>('/customer-account/profile', {
    method: 'POST',
    body: { name },
  });
}

/** Enlace público para compartir. Respeta el dominio canónico del proyecto. */
export function referralLink(code: string): string {
  const base =
    typeof window !== 'undefined'
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_SITE_URL || 'https://nutrifitsuplementos.cl').replace(/\/+$/, '');
  return `${base}/registro?ref=${encodeURIComponent(code)}`;
}

/** Abre WhatsApp sin número de destino para que el cliente elija a su amigo. */
export function referralWhatsAppLink(code: string): string {
  const text = `¡Hola! Únete a NutriFit con mi código ${code}. Cuando completes tu primera compra pagada y entregada, ambos reciben $1.000 de saldo NutriFit. ${referralLink(code)}`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}
