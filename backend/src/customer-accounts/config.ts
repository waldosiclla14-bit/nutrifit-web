import { PaymentStatus, OrderStatus } from '@prisma/client';

/** Enteros CLP, nunca decimales. Configurables por entorno sin secretos. */
function envInt(name: string, fallback: number, min = 0): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min) return fallback;
  return value;
}

export function purchaseRewardAmount(): number {
  return envInt('REWARD_AMOUNT_CLP', 1000, 1);
}

export function referralRewardAmount(): number {
  return envInt('REFERRAL_REWARD_CLP', 1000, 1);
}

/** 0 = sin mínimo. El negocio debe confirmar cualquier valor distinto de 0. */
export function rewardMinimumSubtotal(): number {
  return envInt('REWARD_MIN_SUBTOTAL_CLP', 0, 0);
}

export function isDeliveredAndPaid(order: {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}): boolean {
  return (
    order.status === OrderStatus.DELIVERED && order.paymentStatus === PaymentStatus.CONFIRMED
  );
}

export function qualifiesForReward(order: {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
}): boolean {
  return isDeliveredAndPaid(order) && order.subtotal >= rewardMinimumSubtotal();
}

export function normalizeEmail(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase();
}

export function normalizeCode(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toUpperCase();
}
