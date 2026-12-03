-- Migración: agregar roles editoriales al enum Role
-- Fecha: 2026-12-01
-- IMPORTANTE: ALTER TYPE ... ADD VALUE no puede ejecutarse dentro de una
-- transacción en PostgreSQL. Ejecutar este archivo fuera de transacción
-- (por ejemplo, con psql directamente o con prisma migrate deploy --skip-edits
-- si está disponible).

ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'EDITOR';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'SCIENTIFIC_REVIEWER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'COMPLIANCE_REVIEWER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'SEO_MANAGER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'PRODUCT_MANAGER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'VIEWER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'SUPERADMIN';
