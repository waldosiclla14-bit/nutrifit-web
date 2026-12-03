# ADR-001 — Arquitectura de contenido

- **Estado:** propuesto
- **Fecha:** 29-11-2026
- **Alcance:** enciclopedia, guías, recetas, planificación, nutrición deportiva, autores, comparativas, SEO editorial

## Contexto

NutriFit ya tiene tienda/ERP funcionando (Next.js + NestJS + Prisma + PostgreSQL/Supabase). El contenido actual vive en código (`src/data/blog.ts`, `seed.ts`) y no soporta borradores, revisión, versiones ni publicación controlada.

El encargo pide CMS, IA supervisada, RLS y SEO. El repo, sin embargo, usa RLS como **lockdown** (`anon/authenticated` sin acceso) y no usa `@supabase/*` en frontend.

## Decisión

1. **Escritura y administración por NestJS.** Los módulos `content/` y `editorial/` serán la única puerta de escritura.
2. **Lectura pública por Next.js con ISR/estático.** Las páginas públicas de contenido deben cachearse; no depender de Render en cada request.
3. **Sin Supabase directo en frontend.** No agregar `supabase-js` ni exponer claves `anon/service_role`.
4. **Comercio intacto.** Productos, precios, stock, pedidos y checkout no se duplican. El contenido referencia `Product.id`/`ProductVariant.id`.
5. **Publicación controlada.** Solo contenido `published` entra a sitemap/JSON-LD. Borradores y privados llevan `noindex` y requieren auth.

## Consecuencias

**Positivas**
- Mantiene el modelo de seguridad actual.
- Evita cold-start de Render en páginas públicas.
- Permite auditoría, roles y revisión antes de publicar.
- Reutiliza auth/auditoría/cuotas IA existentes.

**Negativas / costos**
- Requiere capa de revalidación (`revalidateTag`/webhook interno) cuando se publica contenido.
- Requiere migraciones aditivas y trabajo editorial real (fuentes, revisión).
- El catálogo actual seguirá estático hasta un paso separado autorizado.

## Alternativas rechazadas

- **Supabase JS + RLS público en frontend:** rechazado; contradice el lockdown RLS y abre segunda puerta a datos.
- **Segundo CMS externo:** rechazado por ahora; duplica auth, modelo y despliegue.
- **Todo estático en TS/MDX para siempre:** rechazado para operación editorial; válido solo como piloto MVP.
