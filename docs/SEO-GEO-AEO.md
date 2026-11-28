# SEO · GEO · AEO — NutriFit Suplementos (Chile)

> Análisis, comparación con competidores y adaptaciones implementadas para
> aparecer en Google y en buscadores generativos (ChatGPT, Perplexity, Gemini,
> Copilot). Fecha: 2026-11-27 · Dominio canónico: `https://nutrifitsuplementos.cl`

---

## 1. Resumen ejecutivo

NutriFit ya tiene una **base técnica de SEO muy por encima del promedio** de una
tienda pequeña: metadata única por página, canonical, sitemap, robots, JSON-LD
de `Organization`, `OnlineStore`, `Product`, `BreadcrumbList`, `CollectionPage`
y `BlogPosting`, redirecciones 308 de slugs antiguos y páginas de categoría
reales.

Lo que faltaba era la capa que hoy decide las respuestas de IA y las búsquedas
conversacionales:

1. **Contenido que responde preguntas** (no solo fichas de producto).
2. **Landings por intención** ("suplementos para fuerza", "para masa muscular").
3. **Señales explícitas para crawlers de IA** (`llms.txt`, robots dedicado).
4. **Formato citable**: respuesta directa, tablas, dosis y pasos verificables.

Eso es exactamente lo que se implementó en este cambio.

**Nota de honestidad:** no existe una fórmula que garantice aparecer "en GPT".
ChatGPT Search se apoya en su propio índice y en Bing; Perplexity usa su crawler;
Google AI Overviews se alimenta del índice de Google. La estrategia correcta es
la misma en los tres casos: contenido claro, entidad consistente, indexación en
Bing y Google, y páginas fáciles de citar.

---

## 2. Diagnóstico de partida

### Lo que ya estaba bien

| Área | Estado |
|---|---|
| Dominio canónico y 301 de hosts legacy | ✅ |
| Metadata por página con template `%s \| NutriFit` | ✅ |
| Canonical en home, catálogo, categoría, producto y blog | ✅ (catálogo maneja `?q=` con noindex) |
| Sitemap con productos, categorías, blog e imágenes | ✅ |
| JSON-LD de producto con `Offer`, envío y devoluciones | ✅ |
| Breadcrumbs visibles + JSON-LD | ✅ |
| Slugs antiguos con redirección 308 | ✅ |
| Blog con artículos y schema `Article` | ✅ (mejorado) |

### Brechas detectadas

| Prioridad | Brecha | Impacto |
|---|---|---|
| **Crítica** | Contenido muy corto: 3 artículos de ~300 palabras. No compite por consultas informativas. | No aparece en "cuánta proteína tomar", "cómo saber si es original", "precio whey". |
| **Crítica** | Sin landings por objetivo: `/productos?goal=` canoniza al catálogo, así que nunca posiciona. | Se pierden búsquedas de alta intención. |
| **Alta** | Sin `llms.txt` ni señales explícitas para crawlers de IA. | Menor probabilidad de ser rastreado y citado por asistentes. |
| **Alta** | Artículos sin enlaces a productos ni a otras guías. | Sin transferencia de autoridad ni ruta de conversión. |
| **Alta** | Sin FAQ visible ni "respuesta rápida" en artículos. | Difícil de extraer como cita en AI Overviews. |
| **Media** | `Organization` sin `sameAs` a Google Maps/reseñas ni `knowsAbout`. | Entidad más débil para el Knowledge Graph. |
| **Media** | Blog sin schema `CollectionPage`/`ItemList`. | Menos contexto para el índice. |
| **Media** | Productos sin reseñas `Review` individuales (solo `aggregateRating`). | Menos riqueza y confianza. |
| **Baja** | Falta contenido en fichas de producto (FAQ por producto). | Oportunidad de long-tail. |

---

## 3. Investigación y comparación de competidores

Consultas analizadas en el SERP chileno (DuckDuckGo/Bing, noviembre 2026).

| Competidor | Qué rankea | Qué hace bien | Qué podemos hacer mejor |
|---|---|---|---|
| **Lordxfit** (`lordxfit.cl`) | "precio whey protein chile 2026", "mejor creatina chile", "pre entreno chile" | Páginas "money" largas con tablas de precio, guías enlazadas desde el menú, productos embebidos, CTA WhatsApp | Ellos apuntan a todo Chile. Nosotros somos **especialistas en entrega Metro Santiago**, con precios de entrada más bajos ($16.000 whey). |
| **Chile Suplementos** (`chilesuplementos.cl`) | "cómo saber si un suplemento es original" | Guía dedicada de autenticidad + fichas | Nuestra guía suma checklist, boleta, pago contra entrega y sello NutriFit. |
| **All Nutrition / Whey.cl / Global Nutrition** | "whey protein chile", categorías | Catálogos grandes y marcas premium | Catálogo más chico pero precio directo y entrega local en 24–48 h. |
| **NutriChile** (`nutrichile.cl`) | "comparar proteína whey" | Comparador de precios | No competimos en comparación de mercado; competimos en confianza + entrega. |
| **Falabella / MercadoLibre** | Marca + producto | Autoridad de dominio | Superables en precio y asesoría; no en autoridad. Usar contenido long-tail. |

Ejemplo real de SERP revisado el 27-11-2026: `whey protein precio chile 2026 suplementos`
devolvió `lordxfit.cl` (guía de precio casi gemela a la nuestra),
`nutritionzone.cl` (guía por objetivo con citas ISSN), `whey.cl` (ranking de 25
productos) y farmacias grandes. Al abrir esas páginas, `whey.cl` destaca por
publicar **precio por 100 g de proteína real**, declarar su conflicto de interés
y enumerar desventajas de cada producto. Ahí no competimos por volumen, sino
por verificabilidad: calcular la métrica desde nuestras fichas y decir
explícitamente cuándo un dato no existe.

También se revisó el SERP de `creatina monohidratada precio chile 2026`.
`whey.cl` habla de «cuánta creatina real trae cada porción y cuánto cuesta el
mes, desde $3.784»; `guiadedeportes.cl` ordena por costo por gramo (rango de
$20 a $37/g) y `lordxfit.cl` compara precio por dosis. Es decir: el mercado ya
educó a los usuarios a comparar gramos reales, no pote. Por eso la guía de
creatina ahora publica el costo por gramo y el costo mensual a 5 g/día con los
datos de nuestras fichas, usando la misma regla de «No declarado» que en whey.

En autenticidad (`suplementos originales chile como saber si es falso`) rankean
guías de `chilesuplementos.cl`, `topvitamine.com`, `latinovital.com` y
`supplementcheck.app`. El ISP publica su Registro Nacional de Trámites en
`https://www.ispch.cl/rnt/`: se agregó como fuente oficial opcional, sin afirmar
que todo suplemento deba estar registrado ni que el RNT garantice originalidad.

En local (`suplementos deportivos santiago entrega metro`) el homepage de
NutriFit ya aparece en el primer lugar; `suplesbiosport.cl` destaca «a pasos
del Metro Tobalaba». `/entrega-metro` aún no aparece en el top 10, probablemente
por no estar indexada: el trabajo queda en resubmitir el sitemap tras el deploy.

### Lectura estratégica

Los competidores ganan con **contenido informativo + comercial** ("precio",
"mejor", "cómo"). NutriFit tenía solo fichas de producto. La ventaja defendible
es el **modo de entrega (Metro)**, que ningún grande comunica bien, y la
**garantía de originalidad**. Por eso la estrategia se centra en:

- Preguntas de **precio** (alta intención, comparables).
- Preguntas de **autenticidad** (confianza, nos diferencia).
- Preguntas de **uso/dosis** (volumen, alimentan AI Overviews).
- Búsquedas **locales** ("Santiago", "Metro").

---

## 4. Mapa de preguntas → página

Estas son las consultas objetivo (Google y formulaciones conversacionales para
ChatGPT/Perplexity) y la URL que debe responderlas.

### Precio y compra

| Pregunta (Google / ChatGPT) | URL objetivo |
|---|---|
| ¿Cuánto cuesta la whey protein en Chile? | `/blog/precio-whey-protein-chile-2026` |
| ¿Cuánto cuesta 1 kilo de proteína? | `/blog/precio-whey-protein-chile-2026` |
| ¿Cuál es la proteína más barata en Chile? | `/blog/precio-whey-protein-chile-2026` |
| ¿Es más barato comprar proteína en Mercado Libre? | `/blog/precio-whey-protein-chile-2026` |
| ¿Cuánto cuesta la creatina al mes en Chile? | `/blog/creatina-guia-completa` |
| ¿Cuánto cuesta el gramo de creatina? | `/blog/creatina-guia-completa` |
| ¿Dónde comprar suplementos originales en Santiago? | `/blog/donde-comprar-suplementos-santiago` |
| ¿Hay suplementos con entrega en Metro? | `/blog/donde-comprar-suplementos-santiago` + `/entrega-metro` |
| ¿Cuánto cuesta la entrega en Metro? | `/entrega-metro` |
| ¿Cuánto demora la entrega? | `/entrega-metro` + `/legal` |

### Autenticidad y confianza

| Pregunta | URL objetivo |
|---|---|
| ¿Cómo saber si un suplemento es original? | `/blog/como-saber-si-un-suplemento-es-original` |
| ¿Cómo verifico el lote de una whey? | `/blog/como-saber-si-un-suplemento-es-original` |
| ¿Cómo sé si la creatina es original? | `/blog/como-saber-si-un-suplemento-es-original` |
| ¿Cómo verifico el registro sanitario en el ISP? | `/blog/como-saber-si-un-suplemento-es-original` |
| ¿Los suplementos de Marketplace son originales? | `/blog/como-saber-si-un-suplemento-es-original` |
| ¿Los productos de NutriFit son originales? | `/sobre-nosotros` + fichas |

### Uso, dosis y comparativas

| Pregunta | URL objetivo |
|---|---|
| ¿Cuánta proteína debo tomar al día? | `/blog/cuanta-proteina-tomar-al-dia` |
| ¿Cuánta proteína por kilo de peso? | `/blog/cuanta-proteina-tomar-al-dia` |
| ¿Cuántos gramos de proteína para ganar músculo? | `/blog/cuanta-proteina-tomar-al-dia` |
| ¿Whey o creatina: cuál elegir primero? | `/blog/whey-o-creatina-cual-elegir` |
| ¿Se pueden tomar proteína y creatina juntas? | `/blog/whey-o-creatina-cual-elegir` |
| ¿Qué proteína elegir: whey, caseína o vegana? | `/blog/que-proteina-elegir` |
| ¿Cómo tomar creatina? ¿Dosis? | `/blog/creatina-guia-completa` |
| ¿La creatina daña los riñones? | `/blog/creatina-guia-completa` |
| ¿Cómo armar un stack de suplementos? | `/blog/stack-suplementos` |

### Por objetivo (nuevas landings)

| Pregunta | URL objetivo |
|---|---|
| ¿Qué suplementos sirven para ganar masa muscular? | `/productos/objetivo/ganancia-muscular` |
| ¿Qué tomar para fuerza? | `/productos/objetivo/fuerza` |
| ¿Qué suplementos mejoran el rendimiento? | `/productos/objetivo/rendimiento` |
| ¿Suplementos para energía? | `/productos/objetivo/energia` |
| ¿Proteína vegana en Chile? | `/productos/objetivo/vegano` |
| ¿Suplementos para control de peso? | `/productos/objetivo/control-peso` |
| ¿Omega 3 y adaptógenos para bienestar? | `/productos/objetivo/bienestar` |

### Por marca (nuevas landings)

| Pregunta | URL objetivo |
|---|---|
| ¿Qué productos FNL hay en Chile? | `/marcas/fnl` |
| ¿Dónde comprar FullEnergic? | `/marcas/fullenergic` |
| ¿Qué suplementos Rain venden? | `/marcas/rain` |
| ¿Natural Medix en Chile? | `/marcas/natural-medix` |
| ¿Qué marcas de suplementos hay? | `/marcas` |

### Por confianza (nueva landing)

| Pregunta | URL objetivo |
|---|---|
| ¿NutriFit es confiable? | `/opiniones` |
| ¿Qué opiniones tienen? ¿Son reales? | `/opiniones` |
| ¿Cómo sé que son compras verificadas? | `/opiniones` |
| ¿Dónde están las reseñas en Google? | `/opiniones` |

---

## 5. Cambios implementados

### 5.1 Infraestructura para IA (`llms.txt`)

| Archivo | Qué hace |
|---|---|
| `src/lib/llms.ts` | Genera el índice y el contenido completo desde el catálogo real. |
| `src/app/llms.txt/route.ts` | Publica `/llms.txt`: qué es NutriFit, datos del negocio, categorías, objetivos, guías y bestsellers. |
| `src/app/llms-full.txt/route.ts` | Publica `/llms-full.txt`: todas las guías en texto plano, citables por modelos. |

`llms.txt` sigue la convención de [llmstxt.org](https://llmstxt.org). No es un
estándar oficial de Google ni OpenAI, pero sí una señal útil y de bajo costo.

### 5.2 Robots para buscadores de IA

`src/app/robots.ts` ahora declara explícitamente `GPTBot`, `OAI-SearchBot`,
`ChatGPT-User`, `PerplexityBot`, `Perplexity-User`, `ClaudeBot`,
`Claude-SearchBot`, `Claude-User`, `Google-Extended`, `Applebot-Extended`,
`Bingbot`, `CCBot` y `meta-externalagent`, todos con `Allow: /` y el mismo
bloqueo de paneles internos (`/admin`, `/pos`, `/api`, `/erp`).

### 5.3 Contenido answer-first (8 guías)

`src/data/blog.ts` se reescribió con 8 artículos. Cada uno tiene:

- `summary`: respuesta directa en 2–3 frases (lo que citan los motores).
- Cuerpo con `h2`, listas y **tablas** de precios/dosis.
- `faq`: 2–3 preguntas conversacionales visibles.
- `products`: enlaces a productos reales del catálogo.
- `related`: enlaces a otras guías (red de contenido).
- `keywords` y `updated` (fecha de revisión para `dateModified`).

Artículos nuevos: precio whey 2026, autenticidad de suplementos, cuánta proteína
al día, whey vs creatina, y dónde comprar en Santiago. Se enriquecieron los tres
existentes.

### 5.4 Plantilla de artículo mejorada

`src/app/(public)/blog/[slug]/page.tsx`:

- Bloque **"Respuesta rápida"** al inicio.
- Render de tablas.
- Sección **Preguntas frecuentes** visible.
- **"Productos de esta guía"** con imagen, precio y link a la ficha.
- Caja de autor/entidad (E-E-A-T) con aviso de contenido educativo.
- Artículos relacionados.
- CTA a catálogo y WhatsApp.
- JSON-LD `Article` con `abstract`, `keywords`, `dateModified`, `image` y
  `publisher`; `BreadcrumbList`.

### 5.5 Hub de guías

`src/app/(public)/blog/page.tsx`: añade `CollectionPage` + `ItemList` JSON-LD,
intro con palabras clave y accesos directos a las preguntas principales.

### 5.6 Landings por objetivo

`src/app/(public)/productos/objetivo/[goal]/page.tsx`: 8 páginas estáticas con
copy propio, productos filtrados, breadcrumbs, `CollectionPage` + `ItemList` y
enlaces cruzados. Antes solo existían como filtro no indexable.

Navegación actualizada en `src/components/layout/Header.tsx` (menú desktop y
móvil apuntan a `/productos/objetivo/...`) y se agregó **"Guías"** al menú.

### 5.7 Entidad más fuerte

- `src/app/(public)/layout.tsx`: `Organization` con `sameAs` (Instagram, Google
  Maps, reseñas de Google), `knowsAbout` y `areaServed` (Santiago y RM).
- `src/app/(public)/page.tsx`: `WebSite` con `SearchAction`; `OnlineStore` con
  `sameAs`, `currenciesAccepted` y `paymentAccepted`.

### 5.8 Sitemap

`src/app/sitemap.ts`: agrega las 8 landings por objetivo y usa `updated` como
`lastModified` de los artículos (fecha real, no inventada).

### 5.9 Tests

`src/lib/seo/indexacion.test.ts` se actualizó al nuevo contrato: `robots` con
múltiples reglas, landings por objetivo en el sitemap, `lastModified` con
`updated`, y verificación de imágenes con rutas URL-encoded (`decodeURIComponent`).

### 5.10 FAQ por producto

Ocho productos (los más vendidos) ahora tienen 3–4 preguntas frecuentes
visibles en su ficha, redactadas sobre dudas reales de compra: porciones,
lactosa, dosis, cuándo tomarlo, seguridad y autenticidad. Se renderizan con el
componente de FAQ que ya existía en `ProductDetail`, así que aparecen para el
usuario y para los motores que leen el HTML.

Productos con FAQ: whey 1 kg, proteína vegana, creatina 300 g, óxido nítrico,
omega 3, L-citrulina, ashwagandha y vitamins woman.

### 5.11 Landing de entrega en Metro

`src/app/(public)/entrega-metro/page.tsx` responde la búsqueda local
"suplementos con entrega en Metro Santiago" con URL propia:

- Respuesta rápida, pasos, tabla de cobertura/tarifas, checklist de recepción,
  FAQ y CTA a catálogo/WhatsApp.
- `Service` + `BreadcrumbList` JSON-LD con `areaServed` (Santiago y RM),
  `provider` apuntando a la organización y tarifa de Metro.
- Enlazada desde el footer, desde la sección de cobertura de la home y desde
  `llms.txt`; agregada al sitemap.

### 5.12 Páginas de marca

`src/app/(public)/marcas/[brand]/page.tsx` crea una página propia para las
marcas con 2 o más productos (FNL, Rain, FullEnergic y Natural Medix). Antes
todas las marcas enlazaban a `/productos?marca=...`, que canoniza al catálogo y
nunca podía posicionar por el nombre de la marca.

- Copy propio por marca, categorías, grilla de productos y enlaces cruzados.
- `CollectionPage` + `ItemList` + `BreadcrumbList`, con `about: Brand`.
- `src/lib/brands.ts` centraliza slugs, conteos y el umbral de indexación.
- `/marcas` ahora tiene `CollectionPage` + `ItemList` y enlaza a las páginas
  propias; las marcas de un solo producto siguen yendo al catálogo filtrado
  para no publicar páginas delgadas.
- Agregadas al sitemap y a `llms.txt`.

### 5.13 Opiniones verificables y pedido de reseña post-entrega

`src/app/(public)/opiniones/page.tsx` convierte un ancla de la home (`/#opiniones`)
en una URL indexable que responde "¿NutriFit es confiable? / ¿tiene reseñas?".

- **Sin reseñas falsas:** el promedio y cada `Review` del JSON-LD vienen de la
  API real de reseñas. Los testimonios hardcodeados del seed NO se usan como
  schema. Si la API no responde, la página lo dice abiertamente en vez de
  rellenar con estrellas inventadas.
- `GET /api/reviews` (nuevo, en `backend/src/reviews`) devuelve las reseñas
  recientes + `count` y `average` calculados en Prisma. El `verified` lo sigue
  decidiendo la tienda, nunca el cliente.
- `src/lib/reviews-server.ts` consulta la API absoluta en servidor con ISR de
  1 h y degradación limpia a estado vacío.
- Enlaces a Google Maps (fuente independiente) y al formulario por producto,
  compromiso de transparencia y FAQ visible de 5 preguntas.
- `buildReviewRequestMessage()` en `src/lib/whatsapp.ts` genera el texto
  post-entrega para pedir una opinión honesta sin sugerir una nota.
- Nav y footer apuntan a `/opiniones`; agregada al sitemap y a `llms.txt`.
- **Pendiente de deploy:** el endpoint `GET /api/reviews` debe desplegarse en
  Render para que la página muestre reseñas reales. Hasta entonces el build
  muestra el estado vacío (sin estrellas inventadas) y se actualizará solo con
  el ISR de 1 hora.

### 5.14 FAQ en todo el catálogo (36 productos)

Las FAQ iniciales cubrían solo 8 fichas. `src/lib/product-faqs.ts` extiende la
cobertura a los **36 productos**:

- Si el producto trae FAQ redactada a mano, se usa tal cual (10 productos).
- Si no, se generan 3–5 preguntas desde sus datos reales: **modo de uso**,
  **presentación/capacidad**, **ingredientes** y las tarifas/garantía de
  `siteConfig`. No se inventan dosis, beneficios ni resultados.
- Filas como «Porción diaria» se excluyen de la pregunta «¿cuánto trae?» para
  no confundir dosis con presentación.
- Los accesorios (shaker) tienen preguntas propias: uso, capacidad/cierre y
  surtido, en vez de «cómo se toma».
- `ProductDetail` renderiza `getProductFaqs(product)`, así que el HTML inicial
  incluye las preguntas visibles.
- `llms-full.txt` incorpora una sección con el catálogo y sus FAQ, para que los
  asistentes puedan citarlas literalmente.

### 5.15 Hubs de categoría (8 páginas)

Las páginas `/productos/categoria/[cat]` eran solo título + blurb + grilla.
Ahora son hubs con intención de búsqueda:

- **Respuesta rápida** con cantidad de productos y rango de precios real
  calculado desde el catálogo (mínimo y máximo).
- **Cómo elegir**: 2–3 criterios por categoría (whey vs vegana, 300 g vs 1 kg,
  con/sin cafeína, omega marino vs vegetal, etc.).
- **Tabla de comparación** con producto, marca y precio real de hasta 8 items.
- **FAQ visible** de 3–4 preguntas por categoría.
- Enlaces internos a la guía correspondiente, al objetivo y a `/entrega-metro`.
- Metadata con keywords de categoría + marcas presentes.

`src/lib/category-content.ts` centraliza el contenido por categoría; las FAQ y
los enlaces se validan con tests para que no queden guías u objetivos rotos.

### 5.16 Guías comparativas de marca

Se agregaron 3 artículos answer-first que responden búsquedas de decisión:

- `/blog/fnl-vs-fullenergic` — compara catálogo y productos equivalentes
  (whey, vegana y creatina) con precios reales.
- `/blog/rain-vs-fnl` — aclara que no son equivalentes: Rain cubre rendimiento
  y bienestar; FNL tiene 7 categorías.
- `/blog/mejores-marcas-suplementos-chile` — organiza las 9 marcas del catálogo
  por necesidad, sin declarar una "mejor" objetiva.

Cada una incluye respuesta rápida, tablas desde datos del catálogo, FAQ visible
y enlaces a productos y guías existentes. Las páginas de marca FNL, Rain y
FullEnergic enlazan a las comparativas y esos enlaces se validan en tests.
Los 3 artículos entran solos al sitemap y a `llms-full.txt` porque ambos
recorren `BLOG_POSTS`.

### 5.17 Precio por proteína real en la guía de whey

Se agregó a `/blog/precio-whey-protein-chile-2026` una tabla de precio por
100 g de proteína calculada desde el catálogo, junto con una nota de
transparencia: NutriFit vende esos productos y la tabla no es un ranking
independiente del mercado.

`src/lib/protein-price.ts` aplica una regla estricta:
`precio ÷ (porciones × proteína por porción) × 100`. Solo usa valores
numéricos explícitos; un rango como «24–27 g» o una ficha sin porciones se
muestra como «No declarado». Así la cifra se actualiza sola si cambia un precio
o una dosis, sin dejar números hardcodeados.

Se agregó también una FAQ sobre el cálculo. Los tests validan tanto la función
como que la tabla, la divulgación del conflicto de interés y la FAQ estén
presentes en el artículo.

### 5.18 Costo real de creatina y fuente oficial de autenticidad

`/blog/creatina-guia-completa` pasó a responder también «¿cuánto cuesta la
creatina al mes en Chile?». La tabla compara los 3 envases del catálogo con
`precio ÷ (porciones × gramos de creatina por porción)` y proyecta 30 días a
5 g/día (`× 150 g`). `src/lib/creatine-price.ts` aplica la regla: los rangos de
dosis no se usan como dosis fija, los datos ausentes dan «No declarado» y el
resultado se ordena por costo mensual. El rango de la respuesta corta se deriva
de la tabla, no está escrito a mano.

La guía incluye aviso de conflicto de interés (vendemos esos productos), la
referencia a la revisión de la ISSN para la dosis y una FAQ sobre el cálculo.
Además, la guía de autenticidad ahora enlaza al RNT del ISP como capa adicional
de verificación, con la salvedad explícita de que no reemplaza lote, sello ni
boleta. La guía de proteína cita el position stand de la ISSN
(`https://link.springer.com/article/10.1186/s12970-017-0177-8`) para el rango
de 1,6–2,2 g/kg, tanto en el cuerpo como en la FAQ.

### 5.19 Cuatro guías nuevas 100% Chile (uso, omega-3 y comparativas)

Se publicaron cuatro artículos answer-first pensados para búsquedas reales en
Chile, con precios en CLP del catálogo local, ejemplos de entrega en Metro de
Santiago y verificación del RNT del ISP:

- `/blog/como-tomar-whey-protein-chile` — respuesta directa sobre porción,
  200–250 ml de líquido, agua vs. leche, momento del día y errores frecuentes.
  La tabla reutiliza `WHEY_PRICE_ROWS` (precio por 100 g de proteína calculado
  desde las fichas) y cita el position stand de la ISSN para el reparto de
  20–40 g cada 3–4 h.
- `/blog/omega-3-cuanto-epa-dha-tomar-chile` — compara EPA + DHA declarados en
  FNL Omega 3 Premium (800 + 400 mg por 2 cápsulas, ≈30 días por envase) con
  FNL Omega Veggie (sin miligramos declarados). El costo diario se calcula con
  `precio ÷ 30`; lo que no está en la ficha queda como «No declarado». La
  referencia de 250 mg se cita textualmente como «omega-3 de cadena larga» del
  comunicado de EFSA, sin atribuir a la fuente una frase que no dice.
- `/blog/proteina-vegana-vs-whey-chile` — diferencia origen, lactosa y perfil de
  aminoácidos; tabla de precio por porción declarada calculada desde las dos
  proteínas veganas del catálogo. Cita el ensayo randomizado de arveja vs. whey
  de la ISSN sin afirmar superioridad de una fuente por sí sola.
- `/blog/bcaa-vs-whey-chile` — explica que la whey ya incluye leucina,
  isoleucina y valina, y que FNL BCAA + Amino declara 11 aminoácidos pero no
  gramos de proteína por porción. Cita la revisión «myth or reality?» de la ISSN.

Las cuatro guías incluyen FAQ visible, enlaces cruzados con artículos y
productos que existen, aviso de conflicto de interés cuando comparan catálogo
propio y `updated` para `dateModified`. Los tests validan que los precios se
deriven de `PRODUCTS`, que no se inventen cifras ausentes y que las fuentes
verificables estén presentes.

### 5.20 Cuatro guías locales de bienestar y rendimiento

Nueva tanda answer-first con demanda SERP chilena confirmada (berberina,
colágeno hidrolizado, L-carnitina y citrulina vs. arginina):

- `/blog/berberina-como-tomar-chile`: dosis declarada de 2 cápsulas/día,
  costo calculado desde 30 días y metaanálisis de 18 documentos
  (`https://pmc.ncbi.nlm.nih.gov/articles/PMC8107691/`). No promete pérdida de
  peso ni reemplaza tratamiento.
- `/blog/colageno-hidrolizado-cuantos-mg-chile`: distingue los péptidos tipo I
  declarados de los miligramos no declarados. Cita el metaanálisis de 23 ECA
  (`https://pubmed.ncbi.nlm.nih.gov/40324552/`) y su conclusión crítica: sin
  efecto en estudios de alta calidad ni en los no financiados por industria.
- `/blog/l-carnitina-para-que-sirve-chile`: reporta 500 mg de tartrato por
  cápsula y advierte que la ficha no declara miligramos de L-carnitina base.
  Contrasta la dosis local con los rangos estudiados en alta intensidad
  (`https://pmc.ncbi.nlm.nih.gov/articles/PMC8704793/`) y con la revisión que
  desmiente la fama de «quemagrasas» (`https://doi.org/10.1123/ijsnem.2026-0077`).
- `/blog/citrulina-vs-arginina-chile`: tabla de tres productos con dosis
  declaradas y costo diario calculado; cita la diferencia farmacocinética de la
  citrulina (`https://pmc.ncbi.nlm.nih.gov/articles/PMC7274894/`) sin prometer
  «pump» garantizado.

Las cuatro usan precios CLP del catálogo local, RNT del ISP, entrega en Metro
de Santiago, FAQ visible, `updated` y aviso de conflicto de interés. Los tests
validan que los cálculos salgan de `PRODUCTS` y que los datos ausentes se
marquen como «No declarado».

### 5.21 Cuatro guías de bienestar y micronutrientes con evidencia crítica

Tanda answer-first para consultas chilenas con SERP activa (ashwagandha, melena
de león, ZMA/magnesio y vitamina C). Todas contrastan la ficha local con
evidencia sistemática y evitan prometer resultados:

- `/blog/ashwagandha-800mg-como-tomar-chile`: 2 cápsulas/día, 45 días declarados
  y 800 mg sin precisar si son por cápsula o por porción («No declarado»). Cita
  el metaanálisis de 7 estudios de cortisol y 6 de estrés percibido
  (`https://pubmed.ncbi.nlm.nih.gov/40746175/`): baja de cortisol, sin efecto
  significativo en PSS (p=0,40).
- `/blog/melena-de-leon-para-que-sirve-chile`: 1 cápsula/día, 90 días y mg de
  extracto «No declarado». La revisión de 26 estudios
  (`https://pmc.ncbi.nlm.nih.gov/articles/PMC12434001/`) muestra señales en
  ensayos pequeños y un estudio de cohorte sin efectos: no se promete memoria.
  Se advierte que la cápsula contiene gelatina.
- `/blog/zma-para-dormir-chile`: 2 cápsulas/día, 45 días y mg de magnesio/zinc/B6
  «No declarado». La revisión de 9 estudios y 7.582 adultos
  (`https://pubmed.ncbi.nlm.nih.gov/35184264/`) encuentra asociación
  observacional, pero ECA contradictorios: no se promete dormir mejor.
- `/blog/vitamina-c-1000-mg-no-acida-chile`: ascorbato de sodio, 1 cápsula/día,
  90 días y sodio «No declarado». Cochrane
  (`https://pubmed.ncbi.nlm.nih.gov/23440782/`) no respalda suplementación
  rutinaria en la población general; se aclara que revisó ácido ascórbico, no
  ascorbato de sodio, y que «no ácida» es afirmación comercial de la ficha.

Las cuatro usan precios CLP derivados de `PRODUCTS`, RNT del ISP, entrega en
Metro de Santiago, FAQ visible, `updated`, aviso de conflicto de interés
y enlaces internos a guías ya publicadas. Los tests verifican los cálculos y que
lo no declarado nunca se convierta en una cifra.

### 5.22 Cuatro guías de consulta frecuente con límites de evidencia explícitos

Nueva tanda answer-first para búsquedas chilenas con demanda detectada en SERP
(shilajit, fenogreco, aceite de orégano y creatina en mujeres). El patrón se
mantiene, pero cada guía aporta un ángulo propio en vez de repetir plantilla:

- `/blog/shilajit-500mg-como-tomar-chile`: dosis declarada de 500 mg por 2
  cápsulas, 45 días y costo por día. Contrasta un piloto abierto de 25 hombres
  sin placebo (`https://pubmed.ncbi.nlm.nih.gov/41613504/`) con una revisión de
  2026 que pide estandarización, control de metales pesados y ensayos grandes
  (`https://pubmed.ncbi.nlm.nih.gov/43093386/`); ambas fuentes declaran vínculos
  industriales. No se promete energía ni testosterona.
- `/blog/fenogreco-para-que-sirve-chile`: ficha de 100 cápsulas sin dosis ni
  gramos declarados, por lo que dosis y costo diario son «No declarado». Cita el
  metaanálisis de 26 ECA (`https://pubmed.ncbi.nlm.nih.gov/41509111/`) y Cochrane
  sobre galactagogos (`https://pubmed.ncbi.nlm.nih.gov/32421208/`): no se
  promete más leche ni equilibrio hormonal.
- `/blog/aceite-de-oregano-capsulas-chile`: 2 softgels/día, 30 días y composición
  sin carvacrol/timol declarados. La revisión de `Origanum vulgare`
  (`https://pubmed.ncbi.nlm.nih.gov/40006079/`) se presenta como investigación
  de compuestos, no como prueba clínica del softgel; se advierte que la cápsula
  contiene gelatina y que las afirmaciones de la ficha son del fabricante.
- `/blog/creatina-para-mujeres-cuanto-tomar-chile`: 5 g/día, 60 porciones y
  precio por día derivados de la ficha. El metaanálisis femenino
  (`https://pubmed.ncbi.nlm.nih.gov/42761190/`) reporta un efecto global
  pequeño (g=0,23) con certeza baja o muy baja y la revisión de salud femenina
  (`https://pubmed.ncbi.nlm.nih.gov/40371844/`) advierte sobre datos limitados en
  perimenopausia y embarazo. No se promete ánimo ni resultado garantizado.

Las cuatro usan precios CLP de `PRODUCTS`, RNT del ISP, entrega en Metro de
Santiago, FAQ visible, `updated`, conflicto de interés y enlaces internos. Los
tests exigen fuentes verificables en párrafos visibles y prohíben convertir un
dato ausente en una cifra.

---

## 6. Verificación realizada

| Check | Resultado |
|---|---|
| `npx tsc --noEmit` | ✅ sin errores |
| `npm run lint` | ✅ sin errores (solo warning de config ESLint legacy) |
| `npm run build` | ✅ compila; genera `/llms.txt`, `/llms-full.txt`, `/entrega-metro`, `/opiniones`, 4 páginas de marca, 8 landings por objetivo y 27 artículos |
| `npx jest` (suite completa) | ✅ 279/279 tests, 27 suites (incluye 12 invariantes de las guías chilenas, 12 de berberina/colágeno/carnitina/citrulina, 12 de ashwagandha/melena de león/ZMA/vitamina C, 12 de shilajit/fenogreco/orégano/creatina femenina, 8 de precio por proteína, 5 de costo real de creatina y las citas del RNT del ISP y la ISSN) |
| ESLint en archivos tocados | ✅ sin errores (solo warning de config legacy `.eslintrc`) |
| `npx tsc --noEmit` en `backend/` | ✅ sin errores |
| `/llms.txt` generado | ✅ incluye negocio, categorías, marcas, objetivos, guías, entrega, opiniones y bestsellers |
| `/robots.txt` | ✅ incluye `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, etc. |
| `/sitemap.xml` | ✅ incluye `/marcas/*`, `/productos/objetivo/*`, `/entrega-metro`, `/opiniones` y guías |
| Deploy `22e55e1` en Vercel | ✅ `success`; las 4 URLs nuevas responden 200 con FAQ, RNT, Metro de Santiago y precios reales; sus slugs están en `sitemap.xml` y `llms-full.txt` |

### Cómo revisar tú mismo tras el deploy

1. `https://nutrifitsuplementos.cl/llms.txt` y `/llms-full.txt` responden texto.
2. `https://nutrifitsuplementos.cl/robots.txt` lista los agentes de IA.
3. `https://nutrifitsuplementos.cl/sitemap.xml` incluye `/productos/objetivo/`.
4. Rich Results Test en 3 fichas de producto y 2 guías.
5. Pedir indexación en Google Search Console y **Bing Webmaster Tools** (clave
   para ChatGPT Search).

---

## 7. Plan de medición

| Herramienta | Qué medir | Frecuencia |
|---|---|---|
| Google Search Console | Impresiones/clics de las 27 guías y 8 objetivos; consultas nuevas | Semanal |
| Bing Webmaster Tools | Indexación y consultas (alimenta ChatGPT) | Semanal |
| GA4 | Tráfico orgánico → producto → WhatsApp | Semanal |
| Posición manual | "precio whey protein chile", "suplementos para fuerza", "entrega metro" | Mensual |
| Pruebas de IA | Preguntar a ChatGPT/Perplexity "¿dónde comprar whey en Santiago?" y ver si cita NutriFit | Mensual |

### KPIs a 90 días

- 8/8 landings por objetivo indexadas.
- 27/27 guías indexadas y con al menos 1 consulta long-tail cada una.
- +30% de impresiones orgánicas vs. línea base.
- Al menos 1 guía apareciendo en AI Overviews o citada por un asistente.
- Tráfico orgánico → clic a ficha de producto (medir en GA4).

---

## 8. Próximos pasos recomendados (post-deploy)

### Contenido (mayor impacto)

1. **FAQ del catálogo**: ya cubre los 36/36 productos desde `modoUso`,
   `nutrientes` e `ingredientes`, con HTML en la ficha. Ya no es un pendiente.
2. **Página de reseñas**: `/opiniones` ya usa reseñas reales de Prisma con
   `Review`/`AggregateRating`. El backend quedó desplegado y
   `GET /api/reviews` responde 200; hoy devuelve `reviews: []`, así que la
   página muestra un empty state honesto, sin reseñas inventadas.
3. **Comparativas de marca**: ya publicadas `/blog/fnl-vs-fullenergic`,
   `/blog/rain-vs-fnl` y `/blog/mejores-marcas-suplementos-chile`, enlazadas
   desde las páginas de marca.
4. **Guías de uso y comparativas locales**: ya publicadas las cuatro del punto
   5.19 (`cómo tomar whey`, `omega-3`, `proteína vegana vs whey` y `BCAA vs
   whey`) y las cuatro del punto 5.20 (`berberina`, `colágeno`, `L-carnitina` y
   `citrulina vs arginina`) y las cuatro del punto 5.21 (`ashwagandha`, `melena
   de león`, `ZMA` y `vitamina C`), todas con precios CLP del catálogo y entrega
   en Metro, al igual que las cuatro del punto 5.22 (`shilajit`, `fenogreco`,
    `aceite de orégano` y `creatina para mujeres`). Falta pedir su indexación en
    Search Console y Bing.
5. **Guías locales por zona**: solo si se puede aportar contenido único
   (puntos de entrega, tiempos reales, recomendaciones). No crear una página por
   estación con el mismo texto. `/entrega-metro` ya existe y hay que pedir su
   indexación.

### Entidad y autoridad

6. **Google Business Profile** activo y consistente con el NAP (nombre, teléfono,
   ciudad). Es la señal local más fuerte y alimenta Maps y el pack local.
7. **Bing Places** (para ChatGPT/Bing).
8. **Reseñas**: pedir reseña con enlace directo tras cada entrega. Las reseñas
   reales mejoran conversión y confianza de IA.
9. **Backlinks locales**: gimnasios, nutricionistas, directorios fitness chilenos,
   prensa local. Un puñado de enlaces relevantes vale más que muchos genéricos.

### Técnico

10. **Imágenes**: varias fichas usan `.jpg`/`.jpeg` y nombres con espacios.
   Convertir a `.webp` y nombres ASCII mejora peso y consistencia.
11. **Datos estructurados**: `Review` real ya está en `/opiniones`; evaluar
    `QAPage` solo si se habilitan preguntas reales de usuarios (no para FAQ de
    marketing). Se decidió **no publicar `FAQPage`** para no depender de rich
    results que Google ya no muestra.
12. **Core Web Vitals**: medir INP en móvil; las guías nuevas usan imágenes
    lazy y no deberían afectar.

---

## 9. Sobre "aparecer en GPT" (expectativas reales)

- **ChatGPT Search** combina su índice propio con Bing. Lo importante es estar
  indexado en Bing, tener contenido claro y una entidad consistente.
- **Perplexity** rastrea la web con su propio bot (`PerplexityBot`), ya permitido.
- **Google AI Overviews** se apoya en el índice de Google y en la calidad de la
  página. Prioriza responder la pregunta en las primeras líneas (por eso el
  bloque "Respuesta rápida").
- **`llms.txt`** ayuda a que los modelos entiendan la estructura del sitio, pero
  no es un requisito oficial ni garantiza citas.
- La palanca más grande sigue siendo **contenido que responde preguntas reales**
  y **señales de confianza** (reseñas, boleta, garantía, datos de contacto).

---

## 10. Archivos modificados / creados

```
src/types/index.ts                                  (BlogBlock tabla, BlogPost faq/products/summary)
src/data/blog.ts                                    (15 guías answer-first)
src/app/(public)/blog/page.tsx                      (CollectionPage + preguntas)
src/app/(public)/blog/[slug]/page.tsx               (summary, tablas, FAQ, productos, E-E-A-T)
src/app/(public)/productos/objetivo/[goal]/page.tsx (8 landings nuevas)
src/app/(public)/entrega-metro/page.tsx             (landing de entrega + Service JSON-LD)
src/app/(public)/marcas/[brand]/page.tsx            (4 páginas de marca)
src/app/(public)/marcas/page.tsx                    (CollectionPage + enlaces propios)
src/app/(public)/opiniones/page.tsx                 (nuevo: reseñas reales + Review JSON-LD)
src/lib/brands.ts                                   (nuevo: slugs y umbral de indexación)
src/lib/reviews-server.ts                           (nuevo: fetch ISR de reseñas reales)
src/lib/product-faqs.ts                             (nuevo: FAQ de los 36 productos desde datos reales)
src/lib/category-content.ts                         (nuevo: respuesta, guía y FAQ de 8 categorías)
src/lib/brand-comparisons.ts                        (nuevo: enlaces de marcas a las 3 comparativas)
src/lib/brand-guides.test.ts                        (invariantes de las guías comparativas)
src/app/(public)/productos/categoria/[cat]/page.tsx (hub: respuesta, tabla, guía y FAQ)
src/app/(public)/marcas/[brand]/page.tsx            (sección Comparativas con enlaces internos)
src/data/blog.ts                                   (+3 guías comparativas, +4 guías chilenas, tabla de precio por proteína, tabla de costo de creatina y fuente RNT/EFSA/ISSN)
src/lib/protein-price.ts                            (nuevo: precio por 100 g de proteína desde fichas)
src/lib/protein-price.test.ts                       (nuevo: invariantes del cálculo)
src/lib/creatine-price.ts                           (nuevo: costo por gramo y por mes desde fichas)
src/lib/creatine-price.test.ts                      (nuevo: invariantes del cálculo de creatina)
src/data/blog.test.ts                               (nuevo: tablas, transparencia, FAQ y fuentes ISP/ISSN)
src/lib/whatsapp.ts                                 (buildReviewRequestMessage)
backend/src/reviews/reviews.service.ts              (findRecent: count + promedio reales)
backend/src/reviews/reviews.controller.ts           (GET /api/reviews)
src/data/seed.ts                                    (FAQ en 8 productos)
src/app/(public)/layout.tsx                         (Organization sameAs/knowsAbout/areaServed)
src/app/(public)/page.tsx                           (WebSite SearchAction, OnlineStore sameAs)
src/app/sitemap.ts                                  (objetivos, entrega, marcas, opiniones + updated)
src/app/robots.ts                                   (agentes de IA)
src/app/llms.txt/route.ts                           (nuevo)
src/app/llms-full.txt/route.ts                      (nuevo)
src/lib/llms.ts                                     (nuevo)
src/components/product/ProductDetail.tsx            (renderiza getProductFaqs)
src/lib/product-faqs.test.ts                        (invariantes de FAQ del catálogo)
src/lib/category-content.test.ts                    (invariantes de los hubs de categoría)
src/lib/llms.ts                                     (llms-full con FAQ por producto)
src/components/layout/Header.tsx                    (objetivos, Guías y Opiniones en nav)
src/components/layout/Footer.tsx                    (entrega en Metro + Opiniones)
src/components/home/MetroCoverage.tsx               (enlace a cobertura y tarifas)
src/lib/seo/indexacion.test.ts                      (tests actualizados)
src/lib/whatsapp.test.ts                            (tests del pedido de reseña)
```

---

*Documento generado como parte del trabajo de SEO/GEO/AEO. Mantener actualizado
cuando se agreguen guías, objetivos o cambien precios y políticas.*
