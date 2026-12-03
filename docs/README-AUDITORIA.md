# Índice de auditoría y estructura

Punto de entrada para la Fase 0 / preparación de Fase 1. No implica cambios en catálogo ni checkout.

## Leer en este orden

1. `docs/AUDITORIA-FASE0-PLATAFORMA-2026-11-29.md` — estado real del repo, riesgos, contradicciones del encargo.
2. `docs/CATALOGO-WEB-VS-ERP.md` — 0 SKU en común, riesgo de pedidos web no entrando al ERP.
3. `docs/ESTRUCTURA-PROPUESTA.md` — estructura objetivo por dominios.
4. `docs/ADR-001-content-architecture.md` — decisión: NestJS + Next ISR, sin Supabase directo en frontend.
5. `docs/CONTENT-MODEL.md` — entidades aditivas propuestas.
6. `docs/URL-MAP-Y-REDIRECTS.md` + `docs/BLOG-301-MAP.md` — rutas futuras y migración controlada.
7. `docs/FASE1-CHECKLIST.md` — PRs y criterios de aceptación.
8. `docs/CATALOG-FREEZE.md` — política para no tocar catálogo por accidente.
9. `docs/ESTADO-ESTRUCTURA.md` — resumen de lo hecho, PR-D/PR-E preparados.

## Artefactos generados

- `scripts/contrast-catalog.contrast.ts` — `npm run contrast:catalog`
- `docs/contraste-catalogo.json`
- `scripts/build-catalog-mapping.mjs`
- `docs/catalog-mapping-template.csv`
- `docs/PROPUESTA-MAPEADO-CATALOGO.md`
- `scripts/check-catalog-freeze.mjs`
- `scripts/inventory-blog-slugs.mjs`
- `docs/blog-slugs.generated.md`

## Backend preparado (PR-D y PR-E)

- `backend/prisma/schema.prisma` — 22 modelos nuevos + 4 enums + roles editoriales.
- `backend/prisma/migrations/20261130_add_editorial_roles/` — ALTER TYPE Role.
- `backend/prisma/migrations/20261130_content_editorial/` — 22 tablas nuevas.
- `backend/src/content/` — content.module.ts, content.service.ts, content.controller.ts.
- `backend/src/editorial/` — editorial.module.ts, editorial.service.ts, editorial.controller.ts.
- `backend/src/app.module.ts` — ContentModule y EditorialModule registrados.

## Decisiones pendientes del dueño

- Identidad visual: ¿mantener actual o migrar a dark `#080A09` + `#1F8A52` + Barlow Condensed?
- ¿Autorizar despliegue de PR-D/PR-E en producción (migración de DB + endpoints backend)?
- ¿Cerrar primero trabajo pendiente en `main` (rewards/customer-accounts)?
- Alcance inicial: 10–15 fichas verificadas vs cobertura amplia.
- Quién será revisor científico/regulatorio humano.
