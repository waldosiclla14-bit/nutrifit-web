# Fase 1 — Checklist de estructura (sin modificar catálogo)

**Estado:** PR-A, PR-B, PR-D y PR-E preparados (no desplegados en producción).  
**Regla:** `src/data/seed.ts`, precios, stock, SKUs, slugs de producto, carrito y checkout quedan congelados.

## Objetivo

Preparar la plataforma para contenido editorial/científico sin romper la tienda actual.

## PR-A — Baseline documental ✅ HECHO

- [x] Auditoría Fase 0.
- [x] Contraste catálogo web ↔ ERP (solo lectura).
- [x] ADR de arquitectura de contenido.
- [x] Mapa de URLs y política 301.
- [x] Inventario de slugs del blog.
- [x] Contratos TS frontend (`content`, `editorial`).
- [x] Guardrails locales (contrast, catalog-freeze, inventory).
- [x] Scaffold backend `content/` y `editorial/` no registrado (ahora sí registrado).

**Aceptación:** `tsc --noEmit` pasa en frontend y backend; `npm run build` pasa.

## PR-B — Contratos y scaffolds ✅ HECHO

- [x] `src/types/content.ts`, `src/types/editorial.ts`
- [x] `backend/src/content/*`, `backend/src/editorial/*` registrados en `AppModule`
- [x] ADR + modelo + URL map

**Aceptación:** no endpoints expuestos públicamente hasta desplegar; no migraciones aplicadas.

## PR-C — Guardrail CI opcional (PENDIENTE)

- [ ] Agregar `npm run check:catalog-freeze` a CI o a un workflow separado.
- [ ] Documentar excepción `CATALOG_CHANGE_APPROVED=1`.

**Riesgo:** bajo/medio (puede bloquear hotfix legítimo).  
**No hacer sin:** acuerdo de operación.

## PR-D — Modelo de datos aditivo (PREPARADO, requiere despliegue)

- [x] Revisar esquema Prisma real antes de crear tablas.
- [x] Agregar enums `ContentStatus`, `EvidenceLevel`, `SourceType`, `EditorialRole`.
- [x] Agregar roles editoriales al enum `Role` (SUPERADMIN, SCIENTIFIC_REVIEWER, COMPLIANCE_REVIEWER, SEO_MANAGER, PRODUCT_MANAGER, VIEWER, EDITOR).
- [x] Crear tablas: `sources`, `authors`, `ingredients`, `ingredient_sources`, `ingredient_safety`, `ingredient_products`, `knowledge_articles`, `article_sources`, `recipe_categories`, `recipes`, `recipe_ingredients`, `recipe_steps`, `recipe_products`, `recipe_sources`, `food_ingredients`, `food_nutrition`, `meal_plans`, `meal_plan_items`, `shopping_lists`, `shopping_list_items`, `seo_redirects`, `content_versions`, `content_reviews`, `ai_generations`, `ai_prompt_templates`, `regulatory_records`.
- [x] Agregar FKs a `Product.id` donde corresponda; no duplicar productos.
- [x] Migración SQL aditiva y reversible (`20261130_content_editorial`).
- [x] Migración SQL para roles del enum (`20261130_add_editorial_roles`, fuera de transacción).
- [x] `prisma validate` ✅
- [x] `prisma generate` ✅
- [x] `tsc --noEmit` backend ✅
- [ ] Ejecutar migración en producción (requiere ventana de DB y autorización explícita).

## PR-E — Backend editorial mínimo (PREPARADO, requiere despliegue)

- [x] Registrar `ContentModule` y `EditorialModule` en `AppModule`.
- [x] Endpoints admin internos: CRUD borradores, fuentes, revisiones.
- [x] Guards: rol editorial + “editor no aprueba lo propio”.
- [x] Auditoría de transiciones de estado (`content_versions`, `content_reviews`).
- [x] IA: servicio preparado (usa `AiUsageService` existente).
- [ ] Desplegar backend a Render (requiere autorización explícita).

**Aceptación:** ningún contenido se publica sin transición aprobada; API pública no expone drafts.

## PR-F — Frontend lectura pública ✅ HECHO

- [x] Ruta piloto `/enciclopedia/[slug]` con fichas en draft.
- [x] Rutas `/alimentacion/`, `/recetas/`, `/planificacion/`, `/nutricion-deportiva/`, `/guias/`, `/comparativas/`, `/seguridad/`, `/autores/`.
- [x] ISR/revalidate por tag; sin fetch directo a Supabase.
- [x] JSON-LD solo si el contenido visible lo respalda (BreadcrumbList, etc.).
- [x] `noindex` para borradores/previews (estado draft no entra al sitemap).
- [x] Sitemap incluye solo rutas públicas estáticas.
- [x] Navegación en Header y Footer.

**Aceptación:** LCP móvil no empeora en PDP/home; página funciona con Render dormido por caché.

## PR-5 — Migración controlada de blog (PENDIENTE)

- [ ] Clasificar 27 slugs por tipo (enciclopedia/guía/nutrición deportiva).
- [ ] Crear tabla/archivo de redirects 301.
- [ ] Migrar ola 1 (bajo riesgo de claims).
- [ ] Verificar Search Console, canonical, sitemap y enlaces internos.

## No hacer en Fase 1

- No cambiar precios/stock/SKUs del seed.
- No reescribir checkout.
- No abrir Supabase al frontend.
- No publicar fichas sin fuentes verificables.
- No usar IA para aprobar contenido.
- No refactor masivo de componentes admin grandes salvo bloqueo.

## Verificación mínima por PR

```bash
npm run lint
npx tsc --noEmit
npm test
cd backend && npx tsc --noEmit
cd backend && npx prisma validate
```

Para PRs con migración: prueba de rollback/forward en entorno no productivo y checklist RLS.
