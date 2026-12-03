# Plan de PRs — estructura sin tocar catálogo

Objetivo: avanzar la plataforma por PRs pequeños, reversibles y auditables. Ningún PR de esta serie modifica `seed.ts`, precios, stock, checkout ni pagos.

## PR-A — Baseline y guardrails (listo para revisión)

**Alcance**
- Docs de auditoría/estructura/decisiones.
- Contraste web↔ERP en modo lectura.
- Guardrail `check:catalog-freeze` (no obligatorio en CI aún).

**Archivos clave**
- `docs/README-AUDITORIA.md`
- `docs/FASE1-CHECKLIST.md`
- `scripts/contrast-catalog.contrast.ts`
- `scripts/check-catalog-freeze.mjs`

**Riesgo:** bajo.  
**Rollback:** revertir commit.  
**Aceptación:** `tsc` frontend/backend OK; no cambios en rutas públicas; no cambios de catálogo.

## PR-B — Contratos y scaffolds (listo para revisión)

**Alcance**
- `src/types/content.ts`, `src/types/editorial.ts`
- `backend/src/content/*`, `backend/src/editorial/*` no registrados en `AppModule`
- ADR + modelo + URL map

**Riesgo:** bajo.  
**Aceptación:** no endpoints nuevos, no migraciones, no import runtime desde módulos comerciales.

## PR-C — Guardrail CI opcional (requiere decisión)

**Alcance**
- Agregar `npm run check:catalog-freeze` a CI o a un workflow separado.
- Documentar excepción `CATALOG_CHANGE_APPROVED=1`.

**Riesgo:** bajo/medio (puede bloquear hotfix legítimo).  
**No hacer sin:** acuerdo de operación.

## PR-D — Modelo de datos aditivo (requiere autorización explícita)

**Alcance**
- Migración Prisma aditiva: sources/ingredients/recipes/reviews/redirects/versions.
- Sin tocar tablas comerciales.

**Riesgo:** medio (DB de producción).  
**Precondición:** backup/ventana, staging, revisión de enum/lockdown RLS.  
**Aceptación:** migrate up/down probado en no-prod; RLS cerrado; sin cambios en API pública.

## PR-E — CMS interno mínimo (requiere autorización)

**Alcance**
- Registrar módulos backend, endpoints admin auth+roles, auditoría.
- UI admin detrás de feature flag.

**Riesgo:** medio.  
**Aceptación:** editor no aprueba lo propio; IA no publica; drafts no indexables.

## PR-F — Piloto público /enciclopedia (requiere autorización)

**Alcance**
- 3–5 fichas verificadas, ISR, JSON-LD visible, sin claims no soportados.
- No migra blog; no toca catálogo.

**Riesgo:** medio (SEO/legal).  
**Aceptación:** revisión humana, fuentes, noindex fuera de published, CWV ok.
