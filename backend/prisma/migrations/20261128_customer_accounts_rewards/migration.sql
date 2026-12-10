-- Cuentas de clientes, saldo NutriFit, referidos y recompensas.
-- Los importes son SIEMPRE CLP enteros (INTEGER). RLS queda activo en las
-- tablas nuevas gracias al event trigger de 20261002_enable_rls_lockdown.

-- ── Enums ────────────────────────────────────────────────────────────────
CREATE TYPE "CustomerAccountStatus" AS ENUM ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED');
CREATE TYPE "AccountTokenType" AS ENUM ('VERIFY_EMAIL', 'RESET_PASSWORD');
CREATE TYPE "BalanceMovementType" AS ENUM ('ORDER_SPEND', 'ORDER_RELEASE', 'PURCHASE_REWARD', 'REFERRAL_REWARD', 'REVERSAL', 'ADMIN_ADJUSTMENT');
CREATE TYPE "BalanceActorType" AS ENUM ('CUSTOMER', 'SYSTEM', 'STAFF');
CREATE TYPE "ReferralStatus" AS ENUM ('REGISTERED', 'PENDING_PURCHASE', 'REWARD_ACCRUED', 'REVERSED');
CREATE TYPE "RewardType" AS ENUM ('PURCHASE', 'REFERRAL');
CREATE TYPE "RewardStatus" AS ENUM ('ACTIVE', 'REVERSED');

-- ── Columnas nuevas en tablas existentes ────────────────────────────────
ALTER TABLE "orders"
  ADD COLUMN "customerAccountId" TEXT,
  ADD COLUMN "balanceApplied" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "referralCode" TEXT,
  ADD COLUMN "referrerAccountId" TEXT,
  ADD COLUMN "rewardSettledAt" TIMESTAMP(3);

ALTER TABLE "audit_logs"
  ADD COLUMN "actorType" TEXT DEFAULT 'STAFF',
  ADD COLUMN "actorCustomerId" TEXT;

-- ── Cuentas ──────────────────────────────────────────────────────────────
CREATE TABLE "customer_accounts" (
  "id" TEXT NOT NULL,
  "customerId" TEXT,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "status" "CustomerAccountStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
  "emailVerifiedAt" TIMESTAMP(3),
  "balance" INTEGER NOT NULL DEFAULT 0,
  "referralCode" TEXT NOT NULL,
  "tokenVersion" INTEGER NOT NULL DEFAULT 0,
  "referredByAccountId" TEXT,
  "lastLoginAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "customer_accounts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "customer_accounts_email_key" UNIQUE ("email"),
  CONSTRAINT "customer_accounts_referralCode_key" UNIQUE ("referralCode"),
  CONSTRAINT "customer_accounts_customerId_key" UNIQUE ("customerId"),
  CONSTRAINT "customer_accounts_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "customer_accounts_referredByAccountId_fkey" FOREIGN KEY ("referredByAccountId") REFERENCES "customer_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "customer_accounts_status_idx" ON "customer_accounts"("status");
CREATE INDEX "customer_accounts_referredByAccountId_idx" ON "customer_accounts"("referredByAccountId");

-- ── Tokens de un solo uso (hash SHA-256, nunca en claro) ────────────────
CREATE TABLE "account_tokens" (
  "id" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "type" "AccountTokenType" NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "account_tokens_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "account_tokens_tokenHash_key" UNIQUE ("tokenHash"),
  CONSTRAINT "account_tokens_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "customer_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "account_tokens_accountId_type_idx" ON "account_tokens"("accountId", "type");
CREATE INDEX "account_tokens_expiresAt_idx" ON "account_tokens"("expiresAt");

-- ── Historial de saldo (inmutable; la idempotencia evita dobles créditos) ─
CREATE TABLE "balance_movements" (
  "id" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "type" "BalanceMovementType" NOT NULL,
  "reason" TEXT NOT NULL,
  "orderId" TEXT,
  "idempotencyKey" TEXT,
  "actorType" "BalanceActorType" NOT NULL DEFAULT 'SYSTEM',
  "actorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "balance_movements_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "balance_movements_idempotencyKey_key" UNIQUE ("idempotencyKey"),
  CONSTRAINT "balance_movements_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "customer_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "balance_movements_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "balance_movements_accountId_createdAt_idx" ON "balance_movements"("accountId", "createdAt");
CREATE INDEX "balance_movements_orderId_idx" ON "balance_movements"("orderId");

-- ── Atribución de referidos (congelada, no editable) ────────────────────
CREATE TABLE "referrals" (
  "id" TEXT NOT NULL,
  "referrerAccountId" TEXT NOT NULL,
  "referredAccountId" TEXT,
  "codeUsed" TEXT NOT NULL,
  "status" "ReferralStatus" NOT NULL DEFAULT 'REGISTERED',
  "sourceOrderId" TEXT,
  "qualifyingOrderId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "registeredAt" TIMESTAMP(3),
  "rewardedAt" TIMESTAMP(3),
  "reversedAt" TIMESTAMP(3),

  CONSTRAINT "referrals_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "referrals_referredAccountId_key" UNIQUE ("referredAccountId"),
  CONSTRAINT "referrals_qualifyingOrderId_key" UNIQUE ("qualifyingOrderId"),
  CONSTRAINT "referrals_referrerAccountId_fkey" FOREIGN KEY ("referrerAccountId") REFERENCES "customer_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "referrals_referredAccountId_fkey" FOREIGN KEY ("referredAccountId") REFERENCES "customer_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "referrals_sourceOrderId_fkey" FOREIGN KEY ("sourceOrderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "referrals_qualifyingOrderId_fkey" FOREIGN KEY ("qualifyingOrderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "referrals_referrerAccountId_status_idx" ON "referrals"("referrerAccountId", "status");
CREATE INDEX "referrals_codeUsed_idx" ON "referrals"("codeUsed");

-- ── Créditos de recompensa (idempotentes por pedido + tipo) ─────────────
CREATE TABLE "reward_credits" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "accountId" TEXT NOT NULL,
  "type" "RewardType" NOT NULL,
  "amount" INTEGER NOT NULL,
  "status" "RewardStatus" NOT NULL DEFAULT 'ACTIVE',
  "reversalOfId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reversedAt" TIMESTAMP(3),

  CONSTRAINT "reward_credits_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "reward_credits_orderId_type_key" UNIQUE ("orderId", "type"),
  CONSTRAINT "reward_credits_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "reward_credits_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "customer_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "reward_credits_reversalOfId_fkey" FOREIGN KEY ("reversalOfId") REFERENCES "reward_credits"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "reward_credits_accountId_createdAt_idx" ON "reward_credits"("accountId", "createdAt");

-- ── FK de vuelta a orders / auditoría ───────────────────────────────────
ALTER TABLE "orders"
  ADD CONSTRAINT "orders_customerAccountId_fkey" FOREIGN KEY ("customerAccountId") REFERENCES "customer_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "orders_referrerAccountId_fkey" FOREIGN KEY ("referrerAccountId") REFERENCES "customer_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "audit_logs"
  ADD CONSTRAINT "audit_logs_actorCustomerId_fkey" FOREIGN KEY ("actorCustomerId") REFERENCES "customer_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "orders_customerAccountId_idx" ON "orders"("customerAccountId");
CREATE INDEX "orders_referralCode_idx" ON "orders"("referralCode");
CREATE INDEX "audit_logs_actorCustomerId_idx" ON "audit_logs"("actorCustomerId");
