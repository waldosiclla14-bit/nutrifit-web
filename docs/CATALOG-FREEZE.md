# Congelación de catálogo (propuesta operativa)

**Objetivo:** evitar cambios accidentales en el catálogo estático mientras no exista mapeo verificado web↔ERP.

## Alcance congelado

- `src/data/seed.ts`
- `src/data/blog.ts` (solo congelación parcial: no borrar slugs sin 301; contenido editable bajo revisión)
- `public/img/**` referenciado por productos
- Precios, stock, SKUs, slugs, variantes, aliases, badges comerciales

## Regla operativa

Cualquier cambio en archivos congelados requiere:

1. Motivo explícito en PR.
2. Etiqueta `catalog-exception`.
3. Verificación contra ERP o fuente confirmada.
4. Actualización de `docs/contraste-catalogo.json` si aplica.

## Guardrail CI propuesto (no activado)

Script futuro `scripts/check-catalog-freeze.mjs`:

- Falla si hay diff en rutas congeladas y no existe `CATALOG_CHANGE_APPROVED=1`.
- En CI, solo permite override con etiqueta/manual approval.
- Imprime archivos tocados y pide referencia a ticket/decisión.

## Estado actual

- **No activado.** Este documento solo define la política.
- Motivo: hoy el repo ya tiene trabajo pendiente y el catálogo puede necesitar hotfixes comerciales legítimos.
