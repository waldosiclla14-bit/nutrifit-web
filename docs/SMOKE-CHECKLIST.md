# Smoke checklist (pre/post cambio estructural)

Ejecutar cuando un PR toque rutas, layout, datos públicos, SEO o build. No requiere tocar catálogo.

## Tienda pública

- [ ] Home carga sin error de consola bloqueante.
- [ ] `/productos` lista productos.
- [ ] PDP abre y muestra precio, imagen, CTA.
- [ ] Carrito agrega/quita ítems.
- [ ] Checkout abre WhatsApp con mensaje completo.
- [ ] No se muestran precios/stock inventados.

## SEO técnico

- [ ] `robots.txt` responde.
- [ ] `sitemap.xml` responde y no incluye rutas privadas.
- [ ] Canonical presente en páginas públicas.
- [ ] JSON-LD válido en PDP/blog.
- [ ] Rutas privadas con noindex.

## Admin/operación

- [ ] Login admin funciona.
- [ ] `/admin` carga tras sesión válida.
- [ ] POS carga.
- [ ] No se exponen borradores/editorial sin auth.

## Build/calidad

- [ ] `npx tsc --noEmit`
- [ ] `npm test` (o justificar fallo externo conocido)
- [ ] `npm run build`
- [ ] `cd backend && npx tsc --noEmit`
