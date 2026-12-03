# Estado de la preparación estructural

**Fecha:** 01-12-2026  
**Alcance:** estructura/documentación/guardrails + PR-D y PR-E preparados (no ejecutados en producción).

## Hecho

- Auditoría Fase 0 completa: `docs/AUDITORIA-FASE0-PLATAFORMA-2026-11-29.md`.
- Contraste web↔ERP en lectura: 0/36 SKU en común (`docs/CATALOGO-WEB-VS-ERP.md`).
- Arquitectura propuesta: NestJS editorial + Next ISR público, sin Supabase directo en frontend.
- Contratos TS: `src/types/content.ts`, `src/types/editorial.ts`.
- Scaffold y módulos backend registrados: `backend/src/content/`, `backend/src/editorial/`.
- Guardrails: `npm run contrast:catalog`, `npm run check:catalog-freeze`, `npm run inventory:blog-slugs`.
- Mapas: URL objetivo, 301 blog en HOLD, inventario de 27 slugs.
- Plan: PR-A..PR-F, riesgos, smoke checklist, decisiones pendientes.
- Guardrails locales verificados: `check:catalog-freeze` OK.

## PR-D — Migración aditiva de DB (PREPARADO, no ejecutado en producción)

**Archivos:**
- `backend/prisma/schema.prisma` — 22 modelos nuevos + 4 enums + roles editoriales en `Role`.
- `backend/prisma/migrations/20261130_content_editorial/migration.sql` — SQL aditivo y reversible.
- `backend/prisma/migrations/20261130_add_editorial_roles/migration.sql` — ALTER TYPE Role (fuera de transacción).

**Verificación:**
- `prisma validate` ✅
- `prisma generate` ✅
- `tsc --noEmit` backend ✅

**Tablas nuevas (22):** sources, authors, ingredients, ingredient_sources, ingredient_safety, ingredient_products, knowledge_articles, article_sources, recipe_categories, recipes, recipe_ingredients, recipe_steps, recipe_products, recipe_sources, food_ingredients, food_nutrition, meal_plans, meal_plan_items, shopping_lists, shopping_list_items, seo_redirects, content_versions, content_reviews, ai_generations, ai_prompt_templates, regulatory_records.

**Reversible:** sí (DROP TABLE en orden inverso + DROP TYPE de enums).

**⚠️ Prerrequisitos antes de ejecutar en producción:**
1. Backup de la base de datos.
2. Ejecutar `20261130_add_editorial_roles` FUERA de transacción (ALTER TYPE no permite transacciones).
3. Ejecutar `20261130_content_editorial` (aditiva, dentro de transacción es segura).
4. Ventana de bajo tráfico recomendada.

## PR-E — CMS interno / endpoints backend (PREPARADO, no ejecutado en producción)

**Archivos:**
- `backend/src/content/content.module.ts` — registrado en AppModule.
- `backend/src/content/content.service.ts` — CRUD ingredientes, artículos, recetas, versiones, publicación.
- `backend/src/content/content.controller.ts` — endpoints GET/POST/PATCH /content/*.
- `backend/src/editorial/editorial.module.ts` — registrado en AppModule.
- `backend/src/editorial/editorial.service.ts` — revisiones, versiones, restauración, regla editor ≠ aprobador.
- `backend/src/editorial/editorial.controller.ts` — endpoints POST/GET/PATCH /editorial/*.
- `backend/src/app.module.ts` — ContentModule y EditorialModule registrados.

**Reglas de negocio implementadas:**
- Editor no puede aprobar su propio contenido (usa `authorId` para artículos).
- IA no puede aprobar ni publicar (solo genera borradores).
- Publicación requiere estado `approved` y al menos una fuente verificable.
- Todas las transiciones de estado quedan auditadas en `content_versions` y `content_reviews`.

**Verificación:**
- `tsc --noEmit` backend ✅
- `tsc --noEmit` frontend ✅
- `npm run build` ✅

## No hecho (a propósito, a espera de despliegue)

- No se ejecutaron migraciones en la base de datos de producción.
- No se aplicó `prisma migrate deploy` en Render.
- Los módulos están registrados pero los endpoints no están expuestos públicamente hasta que se aplique la migración y se haga deploy.

## Siguiente paso (requiere tu decisión)

Ejecutar en producción:
1. Backup de DB.
2. `prisma migrate deploy` (con la migración de roles fuera de transacción).
3. `prisma generate` en el entorno de producción.
4. Deploy del backend a Render.
5. Verificar endpoints `/content/*` y `/editorial/*`.

¿Autorizas el despliegue de PR-D y PR-E en producción?
