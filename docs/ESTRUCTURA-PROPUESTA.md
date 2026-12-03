# Propuesta de estructura — NutriFit plataforma

**Fecha:** 29-11-2026  
**Alcance:** estructura y límites. **No modifica catálogo, precios, stock, checkout ni pagos.**  
**Base:** auditoría Fase 0 (`docs/AUDITORIA-FASE0-PLATAFORMA-2026-11-29.md`).

## 1. Principios de estructura

1. **Una sola fuente de verdad comercial.** `Product`, `ProductVariant`, `Order`, `Inventory` del ERP son la verdad. El contenido nuevo los referencia por ID/SKU verificado, nunca los duplica.
2. **Una sola puerta a la base de datos.** Supabase/Postgres queda detrás del backend NestJS. No agregar `@supabase/*` al frontend.
3. **Contenido público cacheable.** Las páginas de enciclopedia/recetas/guías deben servirse como estático/ISR; no depender de Render en request.
4. **Catálogo intocable en esta etapa.** `src/data/seed.ts`, precios, stock, slugs, imágenes y lógica de carrito/checkout no se cambian hasta tener mapeo verificado y autorización.
5. **Aditivo antes que reemplazo.** Módulos nuevos se agregan en paralelo; se migra contenido existente solo con redirección 301 y verificación.

## 2. Estado actual (resumen)

```text
src/
  app/
    (admin)/          # ERP UI
    (courier)/        # reparto
    (public)/         # tienda + blog estático
    api/              # webhook notificaciones
  components/         # por dominio, algunos muy grandes
  context/            # cart, auth cliente, favoritos
  data/               # seed.ts (catálogo), blog.ts (contenido)  ← estático
  lib/                # utilidades mezcladas por dominio
  types/
backend/src/          # NestJS por módulo
backend/prisma/       # 51 modelos, 20 migraciones
```

**Puntos de tensión:**
- `seed.ts` y `blog.ts` son contenido/catálogo compilado, no CMS.
- `components/admin/Productos.tsx` (78 KB) y otros concentran demasiada responsabilidad.
- `lib/` mezcla negocio, SEO, WhatsApp, courier, admin, IA.
- No existe capa `content/` ni `editorial/`.

## 3. Estructura objetivo (incremental)

### 3.1 Frontend

```text
src/
  app/
    (public)/
      productos/...
      blog/...                      # existente, se mantiene
      enciclopedia/
        page.tsx
        [slug]/page.tsx
      alimentacion/
        page.tsx
        [categoria]/page.tsx
        [slug]/page.tsx             # o /alimentacion/[categoria]/[slug], definir en Fase 1
      recetas/
        page.tsx
        [slug]/page.tsx
      planificacion/...
      nutricion-deportiva/...
      comparativas/...
      seguridad/...
      autores/[slug]/page.tsx
    api/
      content/
        revalidate/route.ts         # solo interno/protegido
  components/
    content/                        # NUEVO: fichas, tablas de evidencia, recetas
      IngredientProfile.tsx
      EvidenceBadge.tsx
      SourceList.tsx
      RecipeCard.tsx
      NutritionTable.tsx
    editorial/                      # NUEVO: solo admin
      ContentStatusBadge.tsx
      ReviewPanel.tsx
  lib/
    content/                        # NUEVO: fetch/cache/mapeos de contenido
      client.ts
      queries.ts
      schema.ts
    commerce/                       # futuro: separar de seed cuando haya sync
      catalog.ts
    seo/
      ...                           # existente
  types/
    content.ts                      # NUEVO: contratos de contenido
    editorial.ts                    # NUEVO
```

**Regla:** los componentes de `components/content/` no importan `seed.ts` completo; reciben props tipadas.

### 3.2 Backend

```text
backend/src/
  content/
    content.module.ts
    ingredients/
    sources/
    articles/
    recipes/
    meal-plans/
    foods/
  editorial/
    editorial.module.ts
    reviews/
    versions/
    authors/
    redirects/
  ai/                               # existente, extender
    product-draft.*                 # existente
    content-draft.*                 # futuro
  audit/                            # existente, extender entityType/entityId
```

**Regla:** `content` expone lectura; `editorial` controla estados, permisos y publicación. La IA solo crea borradores.

### 3.3 Datos / Prisma (aditivo)

```text
Prisma actual (intacto)
  Product, ProductVariant, Category, Brand, Order, Review...

Nuevo dominio editorial/contenido
  Author
  Source
  Ingredient
  IngredientSource
  IngredientSafety
  IngredientProduct        → FK Product.id
  KnowledgeArticle
  ArticleSource
  Recipe
  FoodIngredient
  FoodNutrition
  MealPlan
  SeoRedirect
  ContentVersion
  ContentReview
  AiGeneration
```

No crear tablas paralelas de productos, precios, stock o pedidos.

## 4. Límites por dominio

| Dominio | Puede | No puede |
|---|---|---|
| Tienda pública | Mostrar catálogo, carrito, WhatsApp, cuenta cliente | Publicar contenido editorial ni leer borradores |
| ERP/Admin | Gestionar comercio y operación | Exponer service_role al cliente |
| CMS/Editorial | Borradores, revisión, publicación, versiones | Modificar pedidos, pagos, stock, precios |
| IA | Generar borradores, extraer referencias, sugerir SEO | Publicar, aprobar, inventar fuentes, cambiar comercio |
| Contenido público | Leer entidades `published` | Leer drafts, datos privados, PII |

## 5. Convenciones

- **Rutas públicas:** slugs en español, minúsculas, sin acentos, estables. Cambios con 301 en `seo_redirects`.
- **Estados:** `draft | research | ai_generated | scientific_review | compliance_review | editorial_review | approved | published | archived`.
- **Roles nuevos:** separados de `ADMIN/SELLER/DELIVERY`; validar en backend y BD.
- **Nombres:** `PascalCase` componentes, `camelCase` funciones, `kebab-case` rutas, `snake_case` solo si la DB ya lo usa.
- **Archivos grandes:** partir por responsabilidad cuando pasen ~300 líneas o mezclen fetch + UI + reglas. No refactor masivo sin prueba.
- **Imports:** preferir alias `@/`; evitar dependencias circulares entre `commerce`, `content`, `editorial`.

## 6. Migración segura del contenido actual

| Origen actual | Destino | Riesgo | Control |
|---|---|---|---|
| `src/data/blog.ts` | `KnowledgeArticle`/contenido versionado | Alto | Mantener URL o 301, preservar fecha, canonical |
| `src/data/seed.ts` | No mover aún | Crítico | Solo lectura; sync solo tras mapeo verificado |
| `lib/product-faqs.ts` | contenido asociado a producto | Medio | Mantener render actual como fallback |
| `lib/category-content.ts` | bloques editoriales por categoría | Medio | Migrar por categoría, no todo junto |

## 7. Secuencia estructural recomendada

1. **Congelar catálogo.** Cero cambios de datos en `seed.ts`.
2. **Normalizar docs.** Mantener auditoría, contraste, propuesta y estructura como base.
3. **Crear contratos de tipo.** `types/content.ts`, `types/editorial.ts` (sin usar en runtime).
4. **Scaffold backend `content/editorial`.** Solo módulos vacíos + DTOs cuando haya autorización de Fase 2.
5. **Primera ruta pública nueva.** `/enciclopedia` con 3–5 fichas piloto, estáticas, con fuentes reales.
6. **CMS interno.** Después de validar el modelo con contenido real.
7. **Sync catálogo ERP.** Último, con mapeo verificado y staging.

## 8. Qué no hacer

- No mover `seed.ts` a otro formato “porque sí”.
- No crear otro admin.
- No conectar Supabase directo desde React.
- No publicar contenido científico sin fuente y revisión.
- No automatizar mapeos de producto por similitud.
- No mezclar refactor visual con migración de datos.

## 9. Entregables de estructura ya creados

- `docs/AUDITORIA-FASE0-PLATAFORMA-2026-11-29.md`
- `docs/CATALOGO-WEB-VS-ERP.md`
- `docs/contraste-catalogo.json`
- `docs/catalog-mapping-template.csv`
- `docs/PROPUESTA-MAPEADO-CATALOGO.md`
- `docs/ESTRUCTURA-PROPUESTA.md` (este documento)
- `scripts/contrast-catalog.contrast.ts`
- `scripts/build-catalog-mapping.mjs`
