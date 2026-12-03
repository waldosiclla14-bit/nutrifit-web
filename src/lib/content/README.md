# `src/lib/content` (estructura futura)

Este directorio queda reservado para la capa de **lectura de contenido** (enciclopedia, guías, recetas, planificación).

## Reglas

- No mover aquí lógica de catálogo, precios, stock, carrito, checkout ni pagos.
- No importar `src/data/seed.ts` completo desde componentes cliente.
- La lectura pública debe ser cacheable (ISR/estático) y no depender de Render en cada request.
- Toda escritura/publicación pertenece al backend/editorial, no a esta capa.
- El contenido publicado referencia productos por ID/SKU verificado; no duplica datos comerciales.

## Estado

Solo estructura. Sin implementación activa.
