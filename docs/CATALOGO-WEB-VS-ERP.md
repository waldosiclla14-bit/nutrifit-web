# Catálogo web ↔ ERP: contraste y hallazgos

**Fecha:** 29-11-2026
**Estado:** auditoría. **No se modificó ningún precio, stock, producto ni pedido.**

Reproducir:

```bash
npm run contrast:catalog
```

Salida legible en consola + informe JSON en `docs/contraste-catalogo.json`.
`CONTRAST_STRICT=1` lo convierte en gate (exit 1 si hay hallazgos críticos).
`CONTRAST_API_BASE` permite apuntar a staging.

---

## Resultado

| Métrica | Valor |
|---|---|
| Productos en la web (`src/data/seed.ts`) | 36 |
| Productos activos en el ERP (`GET /api/products`) | 56 |
| **SKU en común** | **0 de 36** |
| Fichas web con candidato por nombre (≥ 0,4 similitud) | 30 de 36 |
| Productos activos en el ERP que la web no muestra | 56 |

**Conclusión:** la web y el ERP **no comparten clave de identidad**. No es un descuadre de precios: son dos catálogos con esquemas de SKU distintos (`NF-PROT-FE-WHEY-1KG` en la web vs `FE-WHEY-001` en el ERP). Mientras no exista una clave común, cualquier sincronización de precio o stock es imposible por definición, aunque el código estuviera perfecto.

Ejemplos de equivalencia que el contraste detectó por nombre (requieren confirmación humana):

| Web (SKU) | ERP (SKU) | Similitud |
|---|---|---|
| `NF-REND-RAIN-OXID-1200MG-60C` | `SKU-OXIDO-NITRICO-60-CAPSULAS` | 0,95 |
| `NF-BIEN-FNL-OM3-800MG-60C` | `SKU-OMEGA-3-FNL-FRASCO-60-CAPSULAS` | 0,95 |
| `NF-BIEN-RAIN-BERB-1000MG-60C` | `NF-10055` | 0,95 |
| `NF-BIEN-RAIN-SHIL-500MG-90C` | `SKU-SHILAJIT-90-CAPSULAS` | 0,95 |
| `NF-REND-RAIN-CITR-1800MG-90C` | `NF-10058` | 0,95 |
| `NF-BIEN-FNL-OREG-60C` | `NF-10042` | 0,95 |
| `NF-PESO-FNL-LIPO9-120C` | `SKU-LIPO-9-BESTIAL-120-CAPSULAS` | 0,95 |
| `NF-PROT-FE-WHEY-1KG` | `FE-WHEY-001` | 0,63 |
| `NF-CREA-FE-CREAT-300G` | `NF-10005` | 0,63 |

Y falsos positivos que demuestran por qué el mapeo **no puede ser automático**: `NF-BIEN-FNL-MELENA-90C` y `NF-MIN-FNL-ZMA-90C` sugieren ambas `SKU-SHILAJIT-90-CAPSULAS` con 0,48. Un mapeo automático habría unido tres productos distintos.

Seis fichas web no encontraron candidato alguno: hay que decidir si se dan de baja de la web o si faltan en el ERP.

---

## Hallazgo adicional: los pedidos web no pueden entrar al ERP

Detectado por lectura de código, no ejecutando pedidos reales (no se crearon datos en producción).

El carrito envía identificadores **numéricos** de la tabla del seed:

- `src/context/CartContext.tsx` → `variantId: p.variants.indexOf(variant)` (índice 0..n) y `productId: product.id` (1..36).
- `src/types/index.ts:118` → `variantId?: number`.
- `src/lib/api.ts:319-328` → `variantId: i.variantId ?? null`, `productId: i.variantId ?? i.productId`, `sku: String(...)`.

El backend espera **UUID**:

- `backend/src/orders/orders.service.ts:367-383` → `variantIds = [...data.items.filter(i => i.variantId).map(i => i.variantId)]`, luego `prisma.productVariant.findMany({ where: { id: { in: variantIds } } })` sobre `id String @id @default(uuid())`, y `if (!variant) throw new BadRequestException('Variante … no existe')`.
- `POST /orders/public` usa **el mismo** `ordersService.create`.

Consecuencia: un pedido web con `variantId: 3` no encuentra la variante. El error se captura en `src/components/layout/CartDrawer.tsx:305-307`, se marca `syncStatus: 'offline'` y el pedido **continúa solo por WhatsApp**. El pedido queda en `localStorage` y no llega al ERP.

Además, con `variantId: 0` (producto sin variantes) el `if (item.variantId)` es falso: se salta la validación de stock y de precio, y el `productId` numérico se escribe en `OrderItem.productId`, que es FK a UUID.

**Impacto:** el negocio solo se entera de las ventas web por el mensaje de WhatsApp. No hay reserva de stock, no hay trazabilidad, no hay rentabilidad por pedido. Y el usuario no ve ningún error.

**Cómo confirmarlo sin tocar producción:** reproducir en staging con un `variantId` numérico y observar la respuesta de `POST /api/orders/public` (se espera error de validación de Prisma o `Variante … no existe`).

---

## Remediación propuesta (requiere autorización)

**Paso 1 — Clave de identidad (bloqueante, no toca la tienda).**
Crear una tabla de mapeo `catalog_links` (`webSku`, `productId`, `variantId`, `verifiedBy`, `verifiedAt`) y completarla con revisión humana usando `sugerenciasDeMapeo` del informe. Sin este paso, nada de sincronización es fiable.

**Paso 2 — Pedidos que sí entran al ERP.**
Resolver `variantId`/`productId` en el servidor a partir del `sku` de la web (nunca confiar en ids del cliente), y devolver un error visible al usuario en vez de degradar en silencio. Es un cambio de checkout: **requiere autorización explícita** y pruebas en staging con stock real.

**Paso 3 — Precio y stock desde el ERP.**
`fetch` + ISR con fallback al snapshot actual. Solo tiene sentido después de los pasos 1 y 2.

---

## Lo que este script NO hace

- No escribe en la base de datos ni en el ERP.
- No modifica `seed.ts`.
- No decide equivalencias: solo propone candidatos y las marca como no verificadas.
