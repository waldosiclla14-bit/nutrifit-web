# Modelo de contenido — propuesta aditiva

**Estado:** propuesta. No ejecutada. No modifica tablas comerciales existentes.

## Diagrama lógico

```text
Author 1───* KnowledgeArticle
Author 1───* ContentReview

Source *───* Ingredient        (ingredient_sources)
Source *───* KnowledgeArticle  (article_sources)
Source *───* Recipe            (recipe_sources)

Ingredient *───* Product       (ingredient_products, FK ERP)
Ingredient 1───* IngredientSafety
Ingredient 1───* ContentVersion (polimórfico por entityType/entityId)

Recipe *───* FoodIngredient    (recipe_ingredients)
FoodIngredient 1───* FoodNutrition
Recipe *───* Product           (recipe_products, FK ERP)

SeoRedirect                    (standalone)
AiGeneration                   (standalone, con entityType/entityId opcional)
```

## Entidades nuevas (mínimas)

### `sources`
- `id`, `title`, `institution`, `url`, `doi?`, `pmid?`, `sourceType`, `studyType?`, `publishedAt?`, `consultedAt`, `verifiedAt?`, `verifiedBy?`
- Únicos recomendados: `doi` nullable unique, `pmid` nullable unique.

### `ingredients`
- `id`, `slug unique`, `commonName`, `scientificName?`, `description`, `evidenceLevel`, `traditionalUses[]/json`, `benefitsInvestigated[]/json`, `limitations[]/json`, `status`, `publishedAt?`, timestamps.
- No contiene precio, stock, ni datos comerciales.

### `ingredient_products`
- `ingredientId`, `productId` (FK `products.id`), `relationType?` (`contains`, `related`, `alternative`).
- Clave para enlazar enciclopedia con catálogo real sin duplicarlo.

### `recipes`
- `id`, `slug unique`, `name`, `description`, `servings`, `prepMinutes?`, `cookMinutes?`, `difficulty?`, `nutritionPerServing json`, `allergens json`, `estimatedCostClp?`, `costSource?`, `costUpdatedAt?`, `status`, `publishedAt?`.

### `seo_redirects`
- `fromPath unique`, `toPath`, `statusCode` (301/308), `isActive`, `reason`.

### `content_reviews` / `content_versions`
- Trazabilidad editorial y rollback lógico. `snapshot` JSON por versión.

## Reglas de integridad

- `status=published` requiere al menos: contenido mínimo, fuentes válidas, revisión aprobada según tipo.
- `Ingredient`/`Recipe` pueden relacionarse a `Product`, pero `Product` no depende de ellos.
- Borradores nunca en sitemap.
- `AiGeneration` no puede cambiar `status` a `published`.

## Compatibilidad con esquema actual

- Reutilizar `User` para auditoría/revisor si se extiende `Role`; alternativa: tabla `editorial_users` separada para no tocar enum crítico en primera iteración.
- Reutilizar `AuditLog` solo si se agrega `entityType/entityId`; si no, crear `editorial_audit_logs`.
- Reutilizar `Category/Brand/Product` tal cual.