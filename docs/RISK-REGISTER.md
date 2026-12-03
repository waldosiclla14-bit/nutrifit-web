# Registro de riesgos

| ID | Riesgo | Severidad | Prob. | Señal | Mitigación | Dueño |
|---|---|---|---:|---|---|---|
| R1 | Web muestra precio/stock distinto al ERP | Crítica | Alta | contraste SKU/precio; reclamos cliente | mapeo verificado + sync ISR autorizado | Producto/Tech |
| R2 | Pedido web no entra al ERP | Crítica | Alta | `syncStatus offline`, pedidos solo WhatsApp | reproducir staging, resolver SKU→UUID en servidor | Tech |
| R3 | Contenido con claims no soportados | Crítica | Media | scan-claims, revisión editorial | fuentes obligatorias, compliance review, no publicar automático | Legal/Contenido |
| R4 | Abrir Supabase al frontend | Alta | Media | aparición `supabase-js`/anon key | mantener NestJS como única puerta | Tech |
| R5 | Migrar URLs sin 301 | Alta | Media | 404 en GSC, caída tráfico | tabla redirects, una hop, verificación post-deploy | SEO/Tech |
| R6 | Refactor grande rompe tienda | Alta | Media | PR grande, tests débiles | PRs pequeños, freeze de catálogo, smoke tests | Tech |
| R7 | IA inventa fuentes/dosis | Crítica | Media | outputs sin DOI/PMID/URL | schema + validación + revisión humana | Contenido/Tech |
| R8 | Rediseño visual inconsistente | Media | Alta | 3 paletas en docs | decisión de identidad antes de UI nueva | Dueño/Design |
| R9 | Render cold start degrada contenido dinámico | Media | Alta | TTFB alto en requests | ISR/estático para público, no SSR dependiente | Tech |
| R10 | Cambios en main sucio mezclan workstreams | Media | Alta | `git status` con dominios mezclados | PRs por dominio, cerrar rewards antes | Tech |
