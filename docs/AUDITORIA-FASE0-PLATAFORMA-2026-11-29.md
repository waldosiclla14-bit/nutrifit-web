# Auditoría Fase 0 — Evolución de NutriFit a plataforma integral

**Fecha:** 29-11-2026
**Alcance:** auditoría y planificación únicamente. Sin cambios estructurales, sin migraciones, sin tocar pagos, checkout ni base de datos.
**Método:** inspección del repositorio, `tsconfig`/typecheck real de frontend y backend, lectura del esquema Prisma y de las migraciones, revisión de rutas, SEO, seguridad y contenido existente.

---

## 1. Resumen ejecutivo

NutriFit **no es un proyecto por construir**. Es un comercio en producción con dos aplicaciones acopladas:

| Pieza | Estado |
|---|---|
| Tienda pública (Next.js 16.4.6 / React 19) | Funcional. Catálogo **estático en código** (36 productos). |
| ERP/API (NestJS + Prisma, 51 modelos, 20 migraciones) | Funcional y maduro: ventas, stock, compras OCR, logística, reparto offline, caja, finanzas, cupones, rewards. |
| Base de datos | PostgreSQL en Supabase, accedida **solo** por el backend con rol `postgres`; RLS cerrado a `anon`/`authenticated`. |
| Contenido | 27 artículos y fichas extensas **hardcodeadas en TypeScript**. Sin CMS, sin borradores, sin revisión, sin versiones. |
| IA | Módulo NestJS con Gemini, borradores de ficha de producto, cuota diaria y validación de esquema. |

**Conclusión central:** el proyecto tiene una base comercial sólida y una capa de contenidos inexistente como sistema. Los módulos solicitados (enciclopedia, alimentación, recetas, planificación, nutrición deportiva, autores, comparativas) **no se pueden construir encima de lo actual sin crear primero una capa de contenido real**: hoy el contenido es código TypeScript compilado, y eso no admite borradores, roles, revisión, versionado ni publicación selectiva.

**Tres contradicciones del encargo con la realidad del repositorio** (detalladas en §12 y §20):

1. **Supabase no se usa desde el frontend.** No hay `@supabase/*` en `package.json`. La app habla con `https://nutrifit-api…` vía rewrite `/erp/*`. Toda política RLS pensada para lectura pública con `anon key` es inaplicable tal cual.
2. **Las fichas de producto no leen precio ni stock de la base de datos.** Salen de `src/data/seed.ts`. El requisito "las fichas deben obtener precios y stock del sistema comercial existente" **hoy es falso**, y es el riesgo comercial más alto del proyecto (descuadre web ↔ POS).
3. **La identidad visual del encargo no coincide con la del sitio.** El sitio es claro (#FFFFFF), verde `#72BF44`, tipografía Bebas Neue + Inter. El encargo pide fondo `#080A09`, verde `#1F8A52` y Barlow Condensed. `AGENTS.md` dice `#5DD62C`. Son **tres paletas distintas** en tres documentos. Aplicar el rediseño sin decidir esto rompe la coherencia de toda la tienda.

---

## 2. Arquitectura actual

```
Browser
  │  fetch('/erp/*')  ← rewrite en next.config.mjs (cookie HttpOnly first-party)
  ▼
Next.js 16.4.6 (Vercel)  ──►  NestJS API (Render, free tier, ~50 s cold start)
  │                                  │ Prisma (rol postgres, BYPASSRLS)
  │  /api/notificaciones/evento      ▼
  │  (webhook)                 PostgreSQL (Supabase)
  │                             RLS ON + REVOKE a anon/authenticated
  └─ Contenido estático: src/data/seed.ts, src/data/blog.ts
```

- **Renderizado:** mayoritariamente estático (`generateStaticParams` sobre el catálogo en código). `/opiniones` y reseñas usan `fetch` a la API con `revalidate: 3600`.
- **Sesión:** JWT en cookie HttpOnly. Staff (`aud: nutrifit-api`) y cliente (`aud: nutrifit-customer`) comparten `JWT_SECRET` con audiencias distintas.
- **Proxy de borde:** `src/proxy.ts` (antes `middleware`, renombrado en Next 16) hace 301 de hosts legacy/`www` al apex, guard de sesión en `/admin`, `/pos`, `/reparto` y `noindex` en previews.
- **Reparto:** PWA con cola offline y base local (`src/lib/courier/offline-*.ts`).

---

## 3. Tecnologías y versiones

**Frontend** (`package.json`): next `16.4.6`, react/react-dom `^19.0.0`, tailwindcss `^3.4.17`, framer-motion `^12.4.7`, lucide-react `^0.525`, recharts `^3.10`, sonner, xlsx, html5-qrcode, barcode-detector. Tipos `^5.7.3`, jest 29 + testing-library.
**No existen:** `@supabase/supabase-js`, `next-auth`, `zod`, `react-hook-form`, `@tanstack/react-query`, `next-intl`, ningún CMS.
**Backend** (`backend/`): NestJS, Prisma, PostgreSQL (Supabase), JWT, bcrypt, Gemini (módulo `ai`), web-push, exceljs.
**Total:** ~40.100 líneas en `src/`, ~18.400 en `backend/src/`. 28 archivos de test en frontend, 29 en backend.

**Estado de salud verificado hoy:** `npx tsc --noEmit` pasa sin errores en frontend **y** en backend.

---

## 4. Estructura del repositorio

```
src/
├── app/
│   ├── (admin)/admin, login, pos
│   ├── (courier)/reparto
│   ├── (public)/  home, productos[/[slug], /categoria/[cat], /objetivo/[goal]],
│   │               blog[/[slug]], marcas[/[brand]], opiniones, favoritos,
│   │               mi-cuenta[/saldo, /referidos], entrega-metro, programa,
│   │               sobre-nosotros, legal, registro, iniciar-sesion,
│   │               verificar-correo, recuperar-acceso, reset-password
│   ├── api/notificaciones/evento/route.ts
│   ├── sitemap.ts, robots.ts, manifest.ts, llms.txt, llms-full.txt
├── components/{admin,pos,courier,product,home,layout,account,blog,ui,analytics}
├── context/{CartContext, CustomerAuthContext, FavoritesContext}
├── data/{seed.ts (84 KB), blog.ts (153 KB), metro.ts}
├── lib/{api,store,whatsapp,seo,ai,courier,admin,reviews,llms,merchant-config}
└── types/
backend/src/{auth,products,orders,customers,customer-accounts,rewards,purchases,
             delivery,courier,logistics,inventory,finances,cash-register,
             coupons,reviews,reminders,push,ai,audit,ocr,health,config,todoist,users,ping}
backend/prisma/{schema.prisma, migrations/ (20), seed.ts}
```

---

## 5. Funcionalidades existentes

**Tienda:** catálogo con categorías/objetivos/marcas, PDP con galería, variantes, reseñas con foto, packs/bundles, constructor de rutina, cross-sell, favoritos, búsqueda, carrito persistente, cupones (incluso ligados a teléfono), saldo NutriFit, referidos, programa de puntos, checkout **vía WhatsApp** con sincronización idempotente a la API.

**ERP:** CRUD productos/variantes con precios y stock separados (`physicalStock`/`reservedStock`/`publicStock`), compras con OCR de facturas, recepciones, historial de costos, proveedores, inventario y movimientos, caja y arriendos, órdenes con edición, entregas Metro, reparto con evidencia y cobro, liquidaciones, rentabilidad logística, finanzas y gastos, reportes, auditoría, notificaciones push, asistente IA de fichas.

**Contenido:** 27 artículos "answer-first", guías por categoría (`category-content.ts`), FAQ por producto, `/llms.txt` y `/llms-full.txt` generados, feed Merchant.

---

## 6. Estado de Supabase

- **Uso real:** Postgres gestionado. El frontend **no** consulta Supabase; no hay claves `anon` ni `service_role` en el cliente (verificado por ausencia de SDK y por `backends/prisma/copy-neon-to-supabase.js`).
- **RLS:** migración `20261002_enable_rls_lockdown` activa RLS en todas las tablas, revoca permisos a `anon`/`authenticated`, fija `ALTER DEFAULT PRIVILEGES` y añade un *event trigger* que enciende RLS en cada tabla nueva. **Modelo de seguridad: cerrado por defecto, API como única puerta.**
- **Implicación:** cualquier módulo nuevo debe exponerse por el backend NestJS (o por Route Handlers de Next con validación), **no** por `supabase-js`. Diseñar políticas RLS "para lectura pública" sería redundante e inseguro: abriría una segunda puerta que hoy no existe.
- **Riesgo:** el proyecto está en Render free; el arranque en frío (~45–55 s) obliga a timeouts de 45 s (GET) y 90 s (mutación) en `api.ts`. Un CMS con muchas consultas pequeñas empeorará esto si se sirve desde la misma instancia.

---

## 7. Tablas y relaciones (51 modelos)

**Comercial:** `users`, `customers`, `categories`, `brands`, `products`, `product_variants`, `batches`, `order`, `order_items`, `order_counters`, `coupons`.
**Cuenta de cliente:** `customer_accounts`, `account_tokens`, `balance_movements`, `referrals`, `reward_credits`.
**Compras e inventario:** `suppliers`, `purchases`, `purchase_items`, `purchase_documents`, `goods_receipts`, `goods_receipt_items`, `product_cost_history`, `inventory_movements`, `stock_adjustments`.
**Operación:** `cash_registers`, `cash_movements`, `expenses`, `expense_categories`, `reminders`, `addresses`, `metro_stations`.
**Logística:** `delivery`, `delivery_audit_log`, `delivery_collection`, `delivery_proof`, `courier_cash_shift`, `courier_action_receipt`, `courier_settlement`, `courier_settlement_item`, `delivery_profitability`, `logistics_config`, `delivery_settings`.
**Plataforma:** `audit_logs`, `ai_usage_daily`, `config`, `reviews`, `push_subscriptions`, `preferencia_notificacion`, `notificacion_enviada`.

**Observaciones relevantes para lo nuevo:**

| Necesidad del encargo | Estado real |
|---|---|
| Ingredientes / plantas / hierbas | **No existe entidad.** Solo `Product.ingredients` (texto libre). |
| Fuentes y estudios científicos | **No existe.** Hay `Product.aiSources Json?` como traza del borrador IA. |
| Artículos / guías | **No existen** en BD. Viven en `blog.ts`. |
| Recetas / alimentos / nutrición | **No existe nada.** |
| Autores, revisiones, versiones | **No existen.** `AuditLog` es auditoría técnica, no editorial. |
| Roles editoriales | **No existen.** `Role` = `ADMIN | SELLER | DELIVERY`. |
| Categorías jerárquicas | `Category` es plana (sin `parentId`). |
| Datos nutricionales de producto | No hay tabla; `nutrientes` es un array dentro del seed. |

`Product` **sí** tiene ganchos útiles: `registroIsp`, `size`, `servings`, `ingredients`, `descriptionShort`, `seoTitle`, `aiSources`, `aiConfidence`. Es la entidad correcta para enlazar la enciclopedia con el catálogo, sin duplicarlo.

---

## 8. Estado de seguridad y RLS

**Bien resuelto:** RLS cerrado + `REVOKE` + event trigger; JWT en cookie HttpOnly; guard de sesión en `proxy.ts`; CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` en `next.config.mjs`; `@Roles` en endpoints sensibles; `AuditLog`; `ai_usage_daily` con `INSERT … ON CONFLICT` atómico para cuotas (evita carreras con pgbouncer); idempotencia en pedidos públicos; verificación de correo con cierre seguro si falta `EMAIL_API_KEY`.

**Brechas para el proyecto ampliado:**
- **No hay roles editoriales** ni separación editor ≠ aprobador. Añadirlos al enum `Role` existente requiere migración de enum (riesgo bajo, pero es cambio estructural: Fase 2).
- **No hay tabla de permisos ni auditoría editorial.** `AuditLog` sirve de base, pero le faltan `entityType`, `before/after` y `reviewId`.
- **El contenido está en el bundle**: no hay superficie de ataque, pero tampoco control de publicación. Publicar = desplegar. Eso hace inviable el flujo `draft → review → published` del §12 del encargo.
- **`script-src 'unsafe-inline'`** en CSP (necesario por JSON-LD inline). Se puede endurecer con nonce; no es urgente.
- Bugs conocidos declarados en `AGENTS.md` (códigos de delivery con `Math.random`, doble descuento de stock, race en numeración de compras). **No los toco en Fase 0**, pero condicionan la Fase 8 (pruebas).

---

## 9. Estado del SEO

**Ya implementado y bien hecho** — mejor de lo habitual:

- `metadataBase`, template de título, `seoTitle()` con recorte a 60 caracteres, titles únicos por ficha con precio.
- `canonical` en fichas, `301` de host legacy y `www` en `proxy.ts`, `noindex` en previews y páginas de cuenta, `robots.ts` con bloqueo de `/admin /pos /api /erp` **y allow explícito a 13 crawlers de IA**.
- `sitemap.ts` con solo URLs indexables, imágenes por producto, `lastModified` solo cuando existe fecha real (decisión correcta: no inventar `lastmod`).
- JSON-LD: `Organization` (layout público), `WebSite` (home), `Product`+`Offer` (`merchant-config.ts`), `BreadcrumbList`, `Article`, `ItemList` (categorías, marcas, blog, opiniones), `FAQPage`.
- `llms.txt` / `llms-full.txt` dinámicos; feed Merchant con validaciones y tests.
- Redirects: 11 alias de slug resueltos con `permanentRedirect` (308), no 301. **Detalle a corregir**: el encargo pide 301; 308 es semánticamente equivalente y preserva método, pero conviene unificar criterio.

**Brechas:**
- **Sitemap desacoplado de la realidad comercial**: se genera desde `seed.ts`. Si un producto se desactiva en el ERP, la URL sigue en el sitemap y sigue indexada con precio viejo.
- **Sin `Recipe`, sin `Person` (autores), sin `Dataset`/`ScholarlyArticle`** para fichas de ingredientes.
- **Sin tabla de redirecciones**: 11 alias en un objeto literal. Al crear `/enciclopedia/*` y `/recetas/*` habrá que migrar contenido desde `/blog/*`, y eso exige un mapa persistido.
- **Sin `hreflang`** (correcto hoy: un solo mercado), pero conviene dejar la estructura lista.
- **Sin paginación indexable** en listados largos (hoy no hace falta: 36 productos).

**Aviso honesto:** ninguna arquitectura SEO garantiza posiciones. Lo que sí se garantiza es que el contenido sea rastreable, con datos estructurados veraces, sin canibalización y con enlazado interno real.

---

## 10. Rendimiento

**Buenas decisiones ya tomadas:** `next/font` con `display: swap`, `formats: ['avif','webp']`, `optimizePackageImports` para lucide y framer-motion, generación estática del catálogo, 51 imágenes locales, `poweredByHeader: false`.

**Riesgos medibles:**
1. **`seed.ts` (84 KB) entra al bundle de cliente.** `CartDrawer`, `Header`, `SearchBox`, `HeroSection`, `Packs`, `FeaturedCarousel`, `CrossSell`, `StickyBottomBar`, `Catalog`, `RoutineBuilder` y `AiChatbot` lo importan. El catálogo completo viaja al móvil. Esto contradice el objetivo LCP ≤ 2,5 s en 4G.
2. **`blog.ts` (153 KB) se importa desde una ruta de servidor**, pero arrastra `PRODUCTS` para calcular tablas de precio. El build compila tablas derivadas; cualquier cambio de precio exige **rebuild completo**.
3. **Cold start de Render** (~50 s) en cualquier ruta que consulte la API en servidor (`/opiniones`). Con más módulos dinámicos, esto se multiplica.
4. **Componentes monolíticos** que dificultan dividir JS: `Productos.tsx` 78,5 KB, `RentabilidadLogistica.tsx` 55,5 KB, `Entregas.tsx` 34,7 KB, `Resumen.tsx` 32,9 KB.
5. Sin presupuesto de rendimiento ni medición CrUX automatizada en el repo.

---

## 11. Problemas críticos

| # | Problema | Impacto | Severidad |
|---|---|---|---|
| 1 | **Catálogo público estático ≠ base de datos comercial.** Precio y stock del sitio no salen del ERP. | Venta a precio/stock incorrecto, clientes molestos, sanciones SERNAC | Crítica |
| 2 | **Contenido en código.** 180 KB de contenido editorial no editable sin deploy. | Imposible CMS, revisión, IA supervisada, publicación programada | Crítica |
| 3 | **Sin roles editoriales ni flujo de aprobación.** | No se puede publicar contenido científico con trazabilidad | Crítica |
| 4 | **`seed.ts` en el bundle de cliente.** | LCP/INP móvil degradados; el objetivo de §18 no se cumple | Alta |
| 5 | **Trabajo sin commitear en `main`** (rewards, customer-accounts, `proxy.ts`, schema). | Construir encima mezcla cambios y complica revertir | Alta |
| 6 | **Tres paletas de marca contradictorias** (sitio, `AGENTS.md`, encargo). | Rediseño inconsistente en toda la plataforma | Alta |
| 7 | **Sin tabla de redirecciones.** | Migrar contenido a `/enciclopedia` o `/recetas` romperá URLs indexadas | Alta |
| 8 | **Categorías planas.** | La enciclopedia y las recetas necesitan jerarquía | Media |
| 9 | **Sin entidad `ingredient`.** | No hay forma de relacionar producto ↔ ingrediente ↔ estudio | Media |
| 10 | **Bugs de stock/pagos declarados en `AGENTS.md`.** | Riesgo de inventario negativo y cobros duplicados | Alta (heredada) |

---

## 12. Riesgos de implementación

1. **Riesgo de doble fuente de verdad.** Si la enciclopedia se crea como otra capa estática, quedan tres catálogos (seed, API, contenido). Corrección: **una sola entidad `Product`** como fuente de precio/stock, y contenido que la *referencia* por `productId`, nunca que la copie.
2. **Riesgo de abrir Supabase al cliente.** Copiar el patrón "supabase-js + RLS para lectura pública" rompería el modelo de seguridad actual (API única). No hacerlo.
3. **Riesgo de contenido inventado.** El encargo exige evidencia graduada, dosis y referencias. Sin tabla `sources` con `doi/pmid` verificables y sin revisión humana, la IA produciría texto plausible y falso. Esto es riesgo **legal** (Ley 19.496, DS 977, claims) antes que técnico.
4. **Riesgo regulatorio.** `Product.registroIsp` existe, pero no hay validación de claims por producto ni registro de la revisión regulatoria. Publicar "usos tradicionales" como recomendación es exactamente lo que el §16 prohíbe.
5. **Riesgo de rendimiento por acoplamiento.** Si cada ficha de ingrediente consulta el backend en render, se suman cold starts. La enciclopedia debe ser **estática/ISR**, no SSR dependiente de Render.
6. **Riesgo de alcance.** Fases 4–7 son un proyecto de varios meses, no un sprint. Un intento de "hacerlo todo" degradará la tienda, que es el activo que factura.
7. **Riesgo de migración de contenido.** 27 artículos con tablas calculadas desde `PRODUCTS`. Pasarlos a BD exige congelar esos valores o recalcular en render.

---

## 13. Funcionalidades reutilizables (no reinventar)

| Necesidad | Reutilizar |
|---|---|
| Catálogo, precios, stock, variantes | `Product`, `ProductVariant`, `Category`, `Brand` + endpoints `products` |
| Relación producto ↔ contenido | `Product.id` / `Product.slug` |
| Auditoría de acciones | `AuditLog` + módulo `audit` |
| Cuotas y coste de IA | `AiUsageDaily` + `AiUsageService` (atómico, con reembolso) |
| Borradores IA con validación | `product-draft.*` (prompt + schema + servicio) como patrón a generalizar |
| Reseñas públicas | `Review` + `GET /api/reviews` |
| Fichas y FAQ existentes | `product-faqs.ts`, `category-content.ts` (contenido a **migrar**, no a descartar) |
| SEO | `lib/site.ts`, `seoTitle`, `merchant-config.ts`, `sitemap.ts`, `robots.ts`, `llms.ts` |
| Componentes UI | `components/ui`, `components/product`, `components/blog` |
| Imágenes optimizadas | `next/image` + AVIF/WebP ya configurado |

---

## 14. Funcionalidades que faltan (respecto al encargo)

- Enciclopedia de suplementos, plantas, hierbas y compuestos bioactivos.
- Biblioteca de fuentes científicas con verificación y relación con ingredientes.
- Módulos `/alimentacion`, `/recetas`, `/planificacion`, `/nutricion-deportiva`, `/guias`, `/comparativas`, `/seguridad`, `/autores`.
- CMS con estados editoriales, versiones, revisiones y roles.
- IA supervisada genérica (hoy solo fichas de producto) con registro de prompt/modelo/coste.
- Tabla de redirecciones y clústeres de keywords.
- Analítica de contenido (recetas guardadas, listas generadas).

---

## 15. Arquitectura propuesta

**Principio rector: no duplicar el comercio y no abrir una segunda puerta a la base de datos.**

```
Next.js (Vercel)
 ├─ Tienda y contenido: estático + ISR (contenido desde API en build/revalidate)
 ├─ /erp/*  → NestJS (comercial, existente)
 └─ /api/content/* → Route Handlers de Next (lectura pública cacheada)   ← NUEVO
        │
        ▼
NestJS (Render)  ← única escritura
 ├─ modules/ existentes (intactos)
 ├─ content/     (ingredients, sources, articles, recipes, food)         ← NUEVO
 ├─ editorial/   (estados, revisiones, versiones, autores)               ← NUEVO
 └─ ai/          (generalizar product-draft a generador supervisado)     ← EXTENDER
        │ Prisma
        ▼
PostgreSQL (Supabase, RLS cerrado)
```

**Decisiones clave:**

1. **El contenido nuevo vive en el backend NestJS**, en un módulo `content` con submódulos. Motivo: única puerta, RLS intacto, reutiliza auth, auditoría y cuotas de IA.
2. **Lectura pública de contenido vía Route Handlers de Next** (`revalidate` + `tags` para `revalidateTag`), para que la tienda **nunca dependa de Render en request**. Si Render está dormido, la enciclopedia sigue sirviendo HTML cacheado. Esto es obligatorio para no violar §18.
3. **El catálogo público debe migrar de `seed.ts` a la API** con ISR y *fallback* al snapshot actual. Es un cambio de alto impacto: **propuesta separada, Fase 1.5, con autorización explícita**. No se hace en esta fase.
4. **Entidades nuevas, sin tocar las existentes:** prefijo coherente y `productId` como FK opcional. Nada de `catalog_products` paralelo.
5. **Estados editoriales como enum Prisma** (`draft, research, ai_generated, scientific_review, compliance_review, editorial_review, approved, published, archived`), no como strings sueltos.
6. **Separación editor ≠ aprobador validada en servidor**, no en UI.
7. **IA provider-independent:** interfaz `AiProvider` (hoy Gemini) + `ai_generations` con `provider, model, promptHash, prompt, output, sourcesUsed, costEstimate, reviewStatus, userId`.
8. **Recetas:** cálculo nutricional con `food_nutrition` referenciando `food_ingredients` con `sourceId` obligatorio (USDA FDC u otra fuente declarada). Sin fuente → no se publica.

---

## 16. Plan de migraciones (propuesta, NO ejecutada)

Todas **aditivas**. Ninguna altera, renombra ni borra tablas existentes. Reversibles con `DROP TABLE` en orden inverso de FKs.

**M1 — Editorial y roles** (bloqueante de todo lo demás)
`enum ContentStatus`, `enum EditorialRole`; tablas `authors`, `content_reviews`, `content_versions`, `regulatory_records`.
*Nota:* ampliar `Role` con `EDITOR, SCIENTIFIC_REVIEWER, COMPLIANCE_REVIEWER, SEO_MANAGER, PRODUCT_MANAGER, VIEWER`. `ALTER TYPE … ADD VALUE` **no puede ir en transacción**: migración separada, como ya hace `ensure-enum.js`.

**M2 — Fuentes y evidencia**
`sources` (con `doi`, `pmid`, `url`, `type`, `verifiedAt`, `verifiedBy`), `ingredient_sources`, `evidence_level` como enum.
Constraint: `doi` y `pmid` únicos cuando no son nulos.

**M3 — Enciclopedia**
`ingredients`, `ingredient_synonyms`, `ingredient_categories`, `ingredient_category_relations`, `ingredient_safety`, `ingredient_products` (FK a `products.id`).

**M4 — Contenido**
`knowledge_articles`, `article_sources`, `seo_metadata`, `editorial_tasks`, `compliance_reviews`, `keyword_clusters`, `seo_redirects`.

**M5 — Comida y recetas**
`food_ingredients`, `food_nutrition`, `recipes`, `recipe_ingredients`, `recipe_steps`, `recipe_categories`, `recipe_allergens`, `recipe_sources`.

**M6 — Planificación**
`meal_plans`, `meal_plan_items`, `shopping_lists`, `shopping_list_items`.

**M7 — IA**
`ai_generations`, `ai_prompt_templates`. Extiende `AiUsageDaily` sin modificarlo.

**M8 — Auditoría**
Índices y columnas en `audit_logs` (`entityType`, `entityId`, `before`, `after`) — **solo si** no rompe consumidores. Si los hay, tabla nueva `editorial_audit_logs`.

**Requisitos transversales:** FKs con `onDelete` explícito, `@@index` en cada FK y en `status/slug/publishedAt`, `createdAt/updatedAt` en todas, `slug` único por tipo, `productId` referenciando `products.id` (nunca un id nuevo).

**Regla de oro:** antes de crear cada tabla, verificar contra §7 que no existe equivalente.

---

## 17. Roadmap priorizado

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **0 (hecha)** | Auditoría | — |
| **A. Saneamiento** | Commitear/cerrar el trabajo pendiente de rewards; decidir paleta y tipografía; congelar snapshot del catálogo | Sin esto, todo lo demás se construye sobre arena |
| **1. Arquitectura** | Diagrama definitivo, contratos de API, modelo de datos revisado, plan de migraciones firmado | Barato de cambiar ahora, caro después |
| **2. BD + roles** | M1, M2; RLS verificado con pruebas; `Role` extendido | Bloqueante del CMS |
| **3. CMS editorial** | M3–M4 + panel dentro del admin existente (pestaña nueva, no segundo panel) | Habilita todo el contenido |
| **4. Enciclopedia** | M3 completo; fichas con evidencia graduada; JSON-LD | El mayor activo SEO y de confianza |
| **5. Alimentación y recetas** | M5–M6; cálculo nutricional trazable | Gran volumen de tráfico long-tail |
| **6. IA supervisada** | M7; generalizar `product-draft`; registro y control de coste | Acelera 4 y 5 sin saltarse la revisión |
| **7. SEO** | Schema `Recipe`/`Person`, redirecciones 301 desde `seo_redirects`, enlazado interno | Se cierra al tener contenido real |
| **8. Pruebas** | RLS, checkout, stock, a11y, CWV | Obligatorio antes de exponer |
| **9. Lanzamiento** | Indexación controlada, métricas, documentación | — |

**Fase 1.5 (opcional, recomendada, alto impacto):** migrar el catálogo público de `seed.ts` a la API con ISR. Resuelve el problema crítico #1. Requiere autorización propia porque toca precios y stock visibles.

---

## 18. Complejidad estimada por fase

| Fase | Complejidad | Motivo |
|---|---|---|
| A. Saneamiento | Baja | Git + decisiones de diseño |
| 1. Arquitectura | Media | Diseño, sin código de producción |
| 2. BD + roles | **Alta** | Enums, RLS, pruebas, DB compartida con producción |
| 3. CMS | **Alta** | UI + permisos + estados + versiones |
| 4. Enciclopedia | **Muy alta** | Modelo + contenido real verificado (el coste no es técnico, es de investigación) |
| 5. Recetas/planificación | Alta | Cálculo nutricional, datos de alimentos, UI de filtros |
| 6. IA | Media–alta | Ya hay base; falta generalizar y auditar |
| 7. SEO | Media | Se apoya en lo existente |
| 8. Pruebas | Media–alta | Matriz de 22 criterios |
| 1.5 Catálogo dinámico | **Alta** | Riesgo comercial directo |

**Advertencia de esfuerzo:** la parte técnica de la enciclopedia es la mitad del trabajo. La otra mitad —y la que decide si el proyecto tiene valor o es contenido plausible pero falso— es reunir y verificar fuentes reales para cada ingrediente. Eso no se automatiza con IA.

---

## 19. Archivos que necesitarían modificaciones

**Sin tocar (conservar):**
`backend/src/{orders,products,purchases,delivery,courier,logistics,finances,cash-register,coupons,rewards,customer-accounts}/**`, `backend/prisma/schema.prisma` (solo adiciones), `src/proxy.ts`, `src/lib/api.ts`, `src/context/CartContext.tsx`, `src/app/(admin)/**`, `src/app/(courier)/**`.

**Modificar (aditivo):**
- `backend/src/app.module.ts` — registrar módulos `content`, `editorial`.
- `backend/prisma/schema.prisma` — solo modelos nuevos + `Role` extendido.
- `src/components/admin/BottomNav.tsx`, `Desk.tsx` — pestañas nuevas.
- `src/app/sitemap.ts` — secciones nuevas, solo contenido publicado.
- `src/app/robots.ts` — sin cambios salvo nuevas rutas privadas.
- `src/app/llms.ts`/`llms.txt` — incluir enciclopedia publicada.
- `src/app/layout.tsx` + `tailwind.config.ts` + `globals.css` — **solo tras decidir la paleta**.

**Crear:**
`backend/src/content/**`, `backend/src/editorial/**`, `src/app/(public)/{enciclopedia,alimentacion,recetas,planificacion,nutricion-deportiva,comparativas,seguridad,autores}/**`, `src/app/api/content/**`, `src/lib/content/**`, `src/components/content/**`.

**Candidatos a refactor (Fase 8, no ahora):**
`src/data/seed.ts` (dividir y sacar del bundle cliente), `src/data/blog.ts` (migrar a BD), `src/components/admin/Productos.tsx` (78 KB).

---

## 20. Recomendación técnica

**Recomiendo no ejecutar el encargo tal cual está escrito.** Tres supuestos del documento chocan con el repositorio y aplicarlos rompería cosas que hoy funcionan:

1. **Supabase desde el frontend.** No existe y abrirlo debilitaría la seguridad. → El contenido va por NestJS + Route Handlers cacheados.
2. **"Conservar el checkout"** es correcto, pero el checkout **no es una pasarela de pago**: es WhatsApp + sincronización a la API, con `paymentMethod` manual. Cualquier módulo de "pagos" del encargo debe partir de esa realidad, no de un Supabase + Stripe imaginario.
3. **Identidad visual.** El sitio es claro con `#72BF44`/Bebas Neue. El encargo pide oscuro `#080A09`/`#1F8A52`/Barlow Condensed. `AGENTS.md` dice `#5DD62C`. **Hay que elegir una** antes de escribir una sola línea de UI nueva, o la plataforma quedará visualmente partida entre tienda y módulos.

**Orden que recomiendo, en una frase:** cerrar el trabajo pendiente en `main` → decidir identidad y modelo de datos → crear la capa editorial con roles y RLS probado → publicar la enciclopedia con 10–15 fichas reales y verificadas → recién entonces escalar a recetas, planificación e IA masiva.

**Lo que sí haría de inmediato, con bajo riesgo y alto retorno:** corregir el desacople catálogo↔ERP (§11.1), porque hoy el sitio puede estar mostrando precios y stock que no son los reales, y eso es un problema comercial y legal antes que técnico.

---

## Decisiones que necesito de ti antes de la Fase 1

1. **Identidad visual:** ¿mantener la actual (claro, `#72BF44`, Bebas Neue) o migrar al dark `#080A09` + `#1F8A52` + Barlow Condensed en toda la plataforma? (Migrar implica rediseñar tienda, admin y módulos nuevos; no es cosmético.)
2. **Catálogo dinámico:** ¿autorizas que las fichas pasen a leer precio y stock del ERP con ISR (Fase 1.5)? Es el riesgo comercial #1.
3. **Trabajo pendiente en `main`:** ¿commiteo/cierro rewards y `customer-accounts` antes de empezar, o los dejo intactos y trabajo en rama aparte?
4. **Alcance de la primera entrega real:** ¿una enciclopedia pequeña y verificada (10–15 ingredientes) o cobertura amplia con evidencia más superficial? Recomiendo lo primero.
5. **Fuentes:** ¿quién valida las referencias científicas y regulatorias en la práctica? El sistema puede exigir trazabilidad, pero no puede sustituir a un revisor humano con criterio.

No avanzo a Fase 1 hasta tu autorización.
