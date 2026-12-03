# Mapa de URLs y redirecciones

**Estado:** propuesto. No crear rutas públicas nuevas ni migrar contenido sin autorización.

## 1. URLs públicas objetivo

| Área | Ruta | Indexable | Notas |
|---|---|---:|---|
| Enciclopedia | `/enciclopedia` | sí | Listado principal |
| Ingrediente | `/enciclopedia/[slug]` | sí | Ficha estructurada |
| Alimentación | `/alimentacion` | sí | Hub |
| Categoría alimentación | `/alimentacion/[categoria]` | sí | Macros, hidratación, etc. |
| Artículo alimentación | `/alimentacion/[categoria]/[slug]` | sí | Solo si hay contenido suficiente |
| Recetas | `/recetas` | sí | Listado con filtros |
| Categoría recetas | `/recetas/categoria/[slug]` | sí | Opcional si hay volumen |
| Receta | `/recetas/[slug]` | sí | Schema Recipe |
| Planificación | `/planificacion` | sí | Hub |
| Subárea planificación | `/planificacion/[slug]` | sí | meal-prep, menús, listas |
| Nutrición deportiva | `/nutricion-deportiva` | sí | Hub |
| Guía deportiva | `/nutricion-deportiva/[slug]` | sí | |
| Comparativas | `/comparativas/[slug]` | sí | Solo comparativas con criterio verificable |
| Seguridad/regulatorio | `/seguridad/[slug]` | sí | Contenido prudente, revisado |
| Autores | `/autores/[slug]` | sí | Solo autores reales/activos |

## 2. Rutas privadas/no indexables

- `/admin`, `/pos`, `/reparto`, `/api`, `/erp` — ya bloqueadas.
- `/mi-cuenta`, `/iniciar-sesion`, `/registro`, `/recuperar-acceso`, `/reset-password`, `/verificar-correo` — noindex.
- Cualquier preview de borrador: `noindex, nofollow`, auth obligatoria.

## 3. Reglas de redirect

1. **Cambio de slug o ruta:** 301 permanente, una sola hop.
2. **Alias histórico:** centralizar en tabla `seo_redirects` (futuro) o capa única; no dispersar en componentes.
3. **Contenido migrado desde blog:** conservar `lastmod` real, mapear URL vieja → nueva, actualizar sitemap/canonical/enlaces internos.
4. **No redirigir a páginas irrelevantes.** Si no hay equivalente, 410 o página explicativa útil según caso.
5. **No indexar parámetros de filtro.** Canonical a la ruta limpia o a landing indexable.

## 4. Mapa inicial blog → futuro (solo cuando se migre)

| Actual | Posible destino | Acción |
|---|---|---|
| `/blog/[slug]` guía ingrediente | `/enciclopedia/[slug]` o `/guias/[slug]` | 301 + actualizar JSON-LD |
| `/blog/[slug]` receta/nutrición | `/recetas/[slug]` o `/alimentacion/...` | 301 + Schema Recipe/Article |
| `/blog` | `/blog` o hub de contenidos | decidir antes de migrar; no romper |

**No ejecutar este mapeo aún.** Primero inventariar los 27 slugs y su tipo real.

## 5. Checklist antes de publicar una ruta nueva

- [ ] Slug estable y canónico.
- [ ] Metadata única (`title`, `description`, canonical).
- [ ] JSON-LD acorde al contenido visible.
- [ ] En sitemap solo si `published`.
- [ ] Enlazado interno desde hub/categoría/producto relacionado.
- [ ] 301 si reemplaza URL anterior.
- [ ] Sin claims no verificables.
