# DESPLIEGUE PR-D y PR-E — Instrucciones para Producción

**Fecha:** 01-12-2026  
**Estado:** Todo el código está listo, compilado y verificado localmente.  
**Responsable del despliegue:** Usuario (requiere acceso a Render y Neon)

---

## Resumen de lo desplegado

| Componente | Archivos | Estado |
|---|---|---|
| Migración de roles (enum) | `backend/prisma/migrations/20261130_add_editorial_roles/migration.sql` | Listo |
| Migración de tablas (22 tablas) | `backend/prisma/migrations/20261130_content_editorial/migration.sql` | Listo |
| Schema Prisma | `backend/prisma/schema.prisma` | Listo y válido |
| Módulo Content | `backend/src/content/` | Listo y registrado |
| Módulo Editorial | `backend/src/editorial/` | Listo y registrado |
| AppModule | `backend/src/app.module.ts` | Actualizado |
| Frontend | `src/app/(public)/{enciclopedia,alimentacion,recetas,planificacion,nutricion-deportiva,guias,comparativas,seguridad,autores}/` | Listo y build exitoso |

---

## Paso 1: Backup de la base de datos (OBLIGATORIO)

Antes de cualquier cambio, hacer backup completo:

```bash
# Desde tu máquina local, NO desde PowerShell con curl
pg_dump "postgresql://USER:PASSWORD@host.neon.tech/nutrifit?schema=public" > backup_nutrifit_20261201.sql
```

Verificar que el backup se creó correctamente.

---

## Paso 2: Migración de roles del enum (FUERA de transacción)

**IMPORTANTE:** `ALTER TYPE ... ADD VALUE` no permite transacciones en PostgreSQL. Ejecutar este archivo por separado con `psql`, no con `prisma migrate deploy`.

**Archivo:** `backend/prisma/migrations/20261130_add_editorial_roles/migration.sql`

```bash
psql "postgresql://USER:PASSWORD@host.neon.tech/nutrifit?schema=public" \
  -f backend/prisma/migrations/20261130_add_editorial_roles/migration.sql
```

**Verificación:**
```sql
SELECT enum_range(NULL::"Role");
-- Debería mostrar: {ADMIN,SELLER,DELIVERY,EDITOR,SCIENTIFIC_REVIEWER,COMPLIANCE_REVIEWER,SEO_MANAGER,PRODUCT_MANAGER,VIEWER,SUPERADMIN}
```

> ⚠️ **Nota para Windows/PowerShell:** No uses `curl` ni `&&`. Usa `Invoke-WebRequest` para HTTP y `;` para encadenar comandos.

---

## Paso 3: Migración de tablas de contenido

**Archivo:** `backend/prisma/migrations/20261130_content_editorial/migration.sql`

Esta migración es **aditiva** (solo crea tablas nuevas, no toca las existentes) y **puede ejecutarse dentro de una transacción**.

```bash
# Opción A: Con prisma migrate deploy (recomendado)
cd backend
npx prisma migrate deploy

# Opción B: Con psql directamente
psql "postgresql://USER:PASSWORD@host.neon.tech/nutrifit?schema=public" \
  -f backend/prisma/migrations/20261130_content_editorial/migration.sql
```

**Verificación:**
```sql
\dt
-- Deberías ver las 22 tablas nuevas en la lista
```

Tablas creadas: sources, authors, ingredients, ingredient_sources, ingredient_safety, ingredient_products, knowledge_articles, article_sources, recipe_categories, recipes, recipe_ingredients, recipe_steps, recipe_products, recipe_sources, food_ingredients, food_nutrition, meal_plans, meal_plan_items, shopping_lists, shopping_list_items, seo_redirects, content_versions, content_reviews, ai_generations, ai_prompt_templates, regulatory_records.

---

## Paso 4: Generar cliente Prisma en producción

```bash
cd backend
npx prisma generate
```

---

## Paso 5: Desplegar el backend en Render

```bash
git add backend/prisma/schema.prisma backend/prisma/migrations/ backend/src/content/ backend/src/editorial/ backend/src/app.module.ts
git commit -m "feat(content): agrega módulos de contenido y editorial (PR-D y PR-E)"
git push origin main
```

Render detectará el push y desplegará automáticamente.

**Verificar que el despliegue funcionó:**
```bash
curl https://nutrifit-api-635n.onrender.com/api/health
-- Debería responder: {"status":"ok","db":"ok"}
```

---

## Paso 6: Verificación post-despliegue

| Endpoint | Método | Qué esperar |
|---|---|---|
| `/content/ingredients` | GET | `[]` (vacío, sin ingredientes aún) |
| `/content/articles` | GET | `[]` |
| `/content/recipes` | GET | `[]` |
| `/editorial/versions/ingredient/:id` | GET | `[]` |
| `/editorial/reviews/ingredient/:id` | GET | `[]` |

Para probar crear un ingrediente, necesitas autenticación como `ADMIN` o `EDITOR`.

---

## ⚠️ Advertencias y prerrequisitos

| Ítem | Detalle |
|---|---|
| **Backup** | Obligatorio antes de cualquier migración |
| **ALTER TYPE fuera de transacción** | La migración de roles NO puede ir dentro de una transacción |
| **Ventana de baja tráfico** | Recomendada para evitar conflictos durante la migración |
| **FK a `products.id`** | Las tablas `ingredient_products` y `recipe_products` referencian `products.id`. Verifica que los UUIDs que insertes existan |
| **Roles nuevos** | Los usuarios existentes mantienen su rol actual (`ADMIN`, `SELLER`, `DELIVERY`). Los nuevos roles deben asignarse manualmente en la DB |
| **No tocar pagos ni checkout** | Los módulos nuevos son solo lectura para el público; escritura requiere autenticación y roles específicos |

---

## 📋 Checklist post-despliegue

- [ ] Backup de DB completado
- [ ] Migración de roles ejecutada (fuera de transacción)
- [ ] Migración de contenido ejecutada
- [ ] `prisma generate` ejecutado en producción
- [ ] Backend desplegado en Render
- [ ] `/api/health` responde OK
- [ ] Endpoints `/content/*` responden
- [ ] Endpoints `/editorial/*` responden

---

## ¿Qué NO se ha tocado?

- `src/data/seed.ts` — sin cambios
- Precios, stock, SKUs — sin cambios
- Checkout, pagos, pedidos — sin cambios
- Tablas comerciales existentes — sin modificaciones
- Base de datos de producción — **sin ejecutar nada todavía**

---

## ¿Qué sigue después del despliegue?

Una vez desplegado, se puede:
1. Crear ingredientes vía `/content/ingredients` (POST)
2. Crear artículos vía `/content/articles` (POST)
3. Crear recetas vía `/content/recipes` (POST)
4. Solicitar revisiones vía `/editorial/reviews/request` (POST)
5. Emitir decisiones de revisión vía `/editorial/reviews/:id/decision` (PATCH)
6. Restaurar versiones vía `/editorial/versions/:entityType/:entityId/restore/:version` (POST)

Todos los endpoints requieren autenticación JWT y roles específicos.

---

## Archivos modificados y nuevos (resumen)

**Modificados:**
- `backend/prisma/schema.prisma`
- `backend/src/app.module.ts`
- `src/app/sitemap.ts`
- `src/components/layout/Header.tsx`
- `src/components/layout/Footer.tsx`
- `package.json`
- `src/types/content.ts`
- `src/types/editorial.ts`

**Nuevos (backend):**
- `backend/prisma/migrations/20261130_add_editorial_roles/migration.sql`
- `backend/prisma/migrations/20261130_content_editorial/migration.sql`
- `backend/src/content/content.module.ts`
- `backend/src/content/content.service.ts`
- `backend/src/content/content.controller.ts`
- `backend/src/editorial/editorial.module.ts`
- `backend/src/editorial/editorial.service.ts`
- `backend/src/editorial/editorial.controller.ts`

**Nuevos (frontend):**
- `src/app/(public)/enciclopedia/{page,[slug]/page}.tsx`
- `src/app/(public)/alimentacion/{page,macronutrientes,proteinas,carbohidratos,grasas,fibra,hidratacion,etiquetas-nutricionales,alimentacion-deportiva,vitaminas,minerales,alimentacion-economica}/page.tsx`
- `src/app/(public)/recetas/{page,categoria/[cat]/page,[slug]/page}.tsx`
- `src/app/(public)/planificacion/{page,meal-prep,menus-semanales,listas-de-compras}/page.tsx`
- `src/app/(public)/nutricion-deportiva/{page,antes-de-entrenar,despues-de-entrenar,proteinas-y-masa-muscular,creatina-y-rendimiento,hidratacion-deportiva,recuperacion,organizacion-de-comidas,para-principiantes}/page.tsx`
- `src/app/(public)/guias/{page,[slug]/page}.tsx`
- `src/app/(public)/comparativas/{page,[slug]/page}.tsx`
- `src/app/(public)/seguridad/{page,[slug]/page}.tsx`
- `src/app/(public)/autores/{page,[slug]/page}.tsx`
- `src/components/content/{Breadcrumbs,EvidenceBadge,IngredientCard,IngredientList,MedicalDisclaimer,SourceList,EvidenceTable,RecipeCard,index}.tsx`

**Nuevos (documentación):**
- `docs/AUDITORIA-FASE0-PLATAFORMA-2026-11-29.md`
- `docs/CATALOGO-WEB-VS-ERP.md`
- `docs/ESTRUCTURA-PROPUESTA.md`
- `docs/ADR-001-content-architecture.md`
- `docs/CONTENT-MODEL.md`
- `docs/URL-MAP-Y-REDIRECTS.md`
- `docs/BLOG-301-MAP.md`
- `docs/CONTENT-PILOT.md`
- `docs/EDITORIAL-WORKFLOW.md`
- `docs/DECISIONES-PENDIENTES.md`
- `docs/GIT-WORKSTREAMS.md`
- `docs/CATALOG-FREEZE.md`
- `docs/ESTADO-ESTRUCTURA.md`
- `docs/README-AUDITORIA.md`
- `docs/FASE1-CHECKLIST.md`
- `docs/PR-PLAN.md`
- `docs/RISK-REGISTER.md`
- `docs/SMOKE-CHECKLIST.md`
- `docs/QA-CONTENIDO.md`
- `docs/IMPLEMENTACION-ORDEN.md`

**Nuevos (scripts):**
- `scripts/contrast-catalog.contrast.ts`
- `scripts/check-catalog-freeze.mjs`
- `scripts/inventory-blog-slugs.mjs`
- `scripts/build-catalog-mapping.mjs`

---

**Todo está listo para desplegar. Solo necesitas ejecutar los pasos 1-6 arriba.**
