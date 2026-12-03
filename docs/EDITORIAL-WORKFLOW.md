# Workflow editorial propuesto

**Estado:** propuesta. No activo hasta tener CMS, roles y tablas.

## Estados

```text
draft → research → ai_generated → scientific_review → compliance_review → editorial_review → approved → published
                                                                                                   ↘ archived
```

## Reglas

- **Editor no aprueba lo propio.** El aprobador debe ser otro usuario con rol permitido.
- **IA no publica.** La IA solo genera `ai_generated` o borradores; un humano revisa.
- **Fuente obligatoria.** Ninguna ficha de ingrediente/receta pasa a `scientific_review` sin `sourceIds`.
- **Claims sensibles.** Salud, enfermedad, prevención, tratamiento, dosis terapéutica → `compliance_review` obligatorio.
- **Publicado = visible.** Solo `published` entra en sitemap, JSON-LD, indexación y listados públicos.
- **Cambios post-publicación.** Crear nueva versión; no sobrescribir sin historial.

## Roles mínimos

| Rol | Puede | No puede |
|---|---|---|
| editor | crear/editar borradores | aprobar propio, publicar |
| scientific_reviewer | revisar evidencia, pedir cambios, aprobar revisión científica | publicar sin flujo completo |
| compliance_reviewer | revisar claims/regulatorio | saltarse evidencia |
| seo_manager | metadata, enlazado, redirects | aprobar evidencia científica |
| admin/superadmin | configurar, publicar según política | omitir auditoría |

## Checklist por contenido

- [ ] Título y slug claros.
- [ ] Resumen answer-first.
- [ ] Evidencia graduada (fuerte/moderada/limitada/preliminar/tradicional/insuficiente).
- [ ] Fuentes verificables con URL/DOI/PMID cuando existan.
- [ ] Contraindicaciones/interacciones/precaución cuando aplique.
- [ ] Sin promesas médicas ni resultados garantizados.
- [ ] Revisión humana registrada.
- [ ] Metadata SEO + canonical + JSON-LD adecuado.
- [ ] Enlaces internos a productos/contenidos relacionados solo si son relevantes.
