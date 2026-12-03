# Mapa 301 propuesto — blog actual

**Estado:** borrador. **No activar redirects. No mover rutas. No cambiar sitemap/canonical.**  
**Fuente:** `src/data/blog.ts` (27 slugs).

## Regla

Cada fila es una decisión pendiente. Antes de activar un 301:

1. Confirmar intención de búsqueda real (GSC).
2. Confirmar que el destino tiene contenido equivalente o mejor.
3. Revisar claims/salud/regulatorio.
4. Implementar 301 de una sola hop.
5. Actualizar canonical, sitemap, JSON-LD y enlaces internos.

## Tabla

| Slug actual | Tipo | Destino propuesto | Estado | Prioridad | Nota |
|---|---|---|---|---|---|
| `guia-whey-protein-chile` | guía compra | `/guias/whey-protein-chile` | HOLD | media | URL fuerte; mover solo si /guias existe |
| `creatina-monohidratada-chile-guia` | ingrediente | `/enciclopedia/creatina-monohidratada` | HOLD | alta | intención clara; requiere ficha verificada |
| `ashwagandha-chile-que-es-para-que-sirve` | ingrediente | `/enciclopedia/ashwagandha` | HOLD | alta | revisar claims adaptógeno |
| `berberina-chile-que-es-para-que-sirve-como-tomar` | ingrediente | `/enciclopedia/berberina` | HOLD | alta | alto riesgo claims metabólicos |
| `shilajit-chile-que-es-beneficios-como-tomar` | ingrediente | `/enciclopedia/shilajit` | HOLD | media | evidencia limitada; prudencia |
| `magnesio-chile-que-es-para-que-sirve-como-elegir` | mineral | `/enciclopedia/magnesio` | HOLD | alta | buen candidato enciclopedia |
| `colageno-hidrolizado-chile-para-que-sirve` | ingrediente | `/enciclopedia/colageno-hidrolizado` | HOLD | media | revisar claims piel/articulaciones |
| `omega-3-chile-epa-dha-como-elegir` | nutriente | `/enciclopedia/omega-3` | HOLD | alta | diferenciar evidencia EPA/DHA |
| `vitamina-c-chile-para-que-sirve-como-elegir` | vitamina | `/enciclopedia/vitamina-c` | HOLD | alta | bajo riesgo relativo |
| `zinc-chile-para-que-sirve-como-elegir` | mineral | `/enciclopedia/zinc` | HOLD | alta | bajo riesgo relativo |
| `maca-negra-chile-para-que-sirve-como-elegir` | planta | `/enciclopedia/maca-negra` | HOLD | media | separar tradicional vs evidencia |
| `melena-de-leon-chile-para-que-sirve-como-elegir` | hongo | `/enciclopedia/melena-de-leon` | HOLD | media | alto riesgo claims cognitivos |
| `citrulina-chile-para-que-sirve-como-tomar` | rendimiento | `/enciclopedia/citrulina` | HOLD | alta | buena ola 1 |
| `arginina-chile-para-que-sirve-como-tomar` | rendimiento | `/enciclopedia/arginina` | HOLD | alta | buena ola 1 |
| `beta-alanina-chile-para-que-sirve-como-tomar` | rendimiento | `/enciclopedia/beta-alanina` | HOLD | alta | buena ola 1 |
| `bcaa-chile-para-que-sirven-como-tomar` | rendimiento | `/enciclopedia/bcaa` | HOLD | alta | buena ola 1 |
| `pre-entreno-chile-que-es-como-elegir` | guía compra | `/guias/pre-entreno-chile` | HOLD | media | no es ficha de ingrediente |
| `glutamina-chile-para-que-sirve-como-tomar` | aminoácido | `/enciclopedia/glutamina` | HOLD | alta | buena ola 1 |
| `multivitaminico-chile-para-que-sirve-como-elegir` | guía compra | `/guias/multivitaminico-chile` | HOLD | media | comparar, no enciclopedia simple |
| `proteina-vegana-chile-como-elegir` | guía compra | `/guias/proteina-vegana-chile` | HOLD | media | mantener intención comercial |
| `vitamina-d3-chile-para-que-sirve-como-elegir` | vitamina | `/enciclopedia/vitamina-d3` | HOLD | alta | cuidado con claims inmunes |
| `curcuma-chile-para-que-sirve-como-elegir` | planta | `/enciclopedia/curcuma` | HOLD | media | alto riesgo claims inflamación |
| `probioticos-chile-para-que-sirven-como-elegir` | ingrediente/categoría | `/enciclopedia/probioticos` | HOLD | media | cepa específica importa; no generalizar |
| `hierro-chile-para-que-sirve-como-elegir` | mineral | `/enciclopedia/hierro` | HOLD | media | alto riesgo; contraindicaciones claras |
| `biotina-chile-para-que-sirve-como-elegir` | vitamina | `/enciclopedia/biotina` | HOLD | media | evitar claims cosméticos absolutos |
| `electrolitos-chile-para-que-sirven-como-elegir` | hidratación | `/nutricion-deportiva/electrolitos` | HOLD | alta | también podría ser enciclopedia |
| `calcio-chile-para-que-sirve-como-elegir` | mineral | `/enciclopedia/calcio` | HOLD | media | revisar claims óseos |

## Formato de implementación futura

Cuando se autorice, el redirect debe vivir en una sola fuente (tabla `seo_redirects` o archivo generado), con pruebas:

```ts
{ from: '/blog/creatina-monohidratada-chile-guia', to: '/enciclopedia/creatina-monohidratada', status: 301 }
```

## No hacer

- No activar 301 sin página destino publicada.
- No redirigir varias URLs antiguas a un mismo destino irrelevante.
- No cambiar slugs que ya rankean solo por “limpieza”.
- No migrar claims sensibles sin revisión.
