# NUTRIFIT — Suplementos Deportivos Premium

Tienda online de suplementos deportivos y bienestar en Chile. **Nutrición • Energía • Resultados.**

**En vivo:** https://nutrifit-web-nu.vercel.app

Venta directa por WhatsApp con entrega coordinada en estaciones de Metro de Santiago (líneas 1, 2, 3, 4, 4A, 5 y 6). Envío gratis sobre $40.000.

## Stack

- **Next.js 15** (App Router, Server Components + SSG)
- **React 19** + TypeScript
- **Tailwind CSS 3** (tema oscuro + acento lima)
- **lucide-react** (iconos)
- **localStorage** (carrito, favoritos, pedidos y newsletter — sin backend)
- Checkout y pedidos vía **WhatsApp**

## Requisitos

- Node.js 18.18 o superior

## Instalación y uso

```bash
npm install       # instalar dependencias
npm run dev       # modo desarrollo → http://localhost:3000
npm run build     # build de producción (páginas estáticas SSG)
npm run start     # servir el build → http://localhost:3000
npm run lint      # revisar código (ESLint)
```

## Funcionalidades

- Landing con hero, categorías, más vendidos, combos, beneficios, cómo comprar, FAQ y opiniones.
- Catálogo `/productos` con filtros por categoría, marca, objetivo y precio, más búsqueda y orden.
- Detalle de producto `/productos/[slug]` (19 páginas SSG) con modo de uso, ingredientes, nutrientes y reseñas.
- Carrito lateral con barra de progreso de envío gratis y checkout que arma el mensaje y abre WhatsApp con el pedido completo.
- Favoritos persistidos en el navegador.
- Páginas: `/favoritos`, `/legal` (envío, términos y privacidad), `sitemap.xml`, `robots.txt`, 404.

## Estructura

```
src/
  app/                  # rutas y layout (metadata, fuentes, providers)
  components/
    layout/             # Header, Footer, CartDrawer, WhatsAppFloat
    home/               # secciones de la landing
    product/            # ProductCard, ProductDetail, Catalog
    ui/                 # Reveal, Stars
  context/              # CartContext, FavoritesContext (localStorage)
  data/
    seed.ts             # catálogo real: productos, categorías, combos, reseñas, marca
    metro.ts            # estaciones de Metro por línea
  lib/                  # utils, store (pedidos/settings), whatsapp
  types/                # tipos de dominio
public/
  img/                  # imágenes de productos y logo
```

## Personalización

| Qué | Dónde |
| --- | --- |
| Productos, precios, combos, reseñas, marca | `src/data/seed.ts` |
| Estaciones y colores de Metro | `src/data/metro.ts` |
| WhatsApp, envío gratis, costo de envío | `DEFAULT_SETTINGS` en `src/lib/store.ts` |
| Colores, fuentes, animaciones | `tailwind.config.ts` + `src/app/globals.css` |
| WhatsApp, envío gratis, costo de envío | `DEFAULT_SETTINGS` en `src/lib/store.ts` |

## Deploy

Proyecto 100% estático listo para **Vercel** (o cualquier host de Node). Los datos viven en `seed.ts`, no requiere base de datos ni panel admin.

---

## Cuentas de cliente, saldo NutriFit y referidos

Módulo full-stack añadido sobre el backend NestJS + Prisma. La tienda pública sigue funcionando
sin iniciar sesión; las cuentas son independientes del staff (`ADMIN`/`SELLER`/`DELIVERY`).

### Rutas públicas

| Ruta | Descripción |
| --- | --- |
| `/registro` | Crear cuenta (opcionalmente con `?ref=CODIGO`). Requiere verificar correo. |
| `/verificar-correo?token=…` | Activa la cuenta y los beneficios. |
| `/iniciar-sesion` | Login de cliente; acepta `?next=…`. |
| `/recuperar-acceso` | Solicitud y cambio de contraseña con token de un solo uso. |
| `/programa` | Condiciones completas de saldo y referidos. |
| `/mi-cuenta` | Perfil, pedidos y cambio de contraseña. |
| `/mi-cuenta/saldo` | Saldo disponible e historial de movimientos. |
| `/mi-cuenta/referidos` | Código, enlace, WhatsApp y estados de invitaciones. |

En admin, la pestaña **Saldo y referidos** permite liquidar manualmente los bonos de pedidos
pagados y entregados.

### Backend

- `backend/src/customer-accounts/`: registro, verificación, login (cookie HttpOnly
  `nf_customer_token`), recuperación, saldo, movimientos y referidos.
- `backend/src/rewards/`: liquidación y reversa de recompensas; endpoints admin protegidos por roles.
- Migración: `backend/prisma/migrations/20261128_customer_accounts_rewards/migration.sql`.
  Aplicar con `npx prisma migrate deploy` en Render/Neon antes de desplegar el backend.
- Tokens de un solo uso con vencimiento, límites de intentos por IP/correo, contraseñas con
  `bcryptjs` y auditoría de movimientos. Nunca se registran contraseñas ni tokens en logs.
- Identidad separada: los tokens de cliente tienen `aud='nutrifit-customer'` y son rechazados por
  el guard de staff.

### Variables de entorno del backend

| Variable | Default | Observación |
| --- | --- | --- |
| `JWT_SECRET` | obligatoria | La misma clave firma staff y clientes (audiencia distinta). |
| `CUSTOMER_JWT_EXPIRES_IN` | `30d` | Vigencia de la cookie de cliente. |
| `PUBLIC_SITE_URL` | `https://nutrifitsuplementos.cl` | Enlaces de verificación y recuperación. |
| `EMAIL_API_URL` | `https://api.resend.com/emails` | Proveedor compatible con Resend. |
| `EMAIL_API_KEY` | — | **Obligatoria en producción**; sin ella el registro falla cerrado. |
| `EMAIL_FROM` | `NutriFit <no-reply@nutrifit.cl>` | Remitente verificado. |
| `REWARD_AMOUNT_CLP` | `1000` | Bono por compra pagada y entregada. |
| `REFERRAL_REWARD_CLP` | `1000` | Bono al referente por la primera compra del referido. |
| `REWARD_MIN_SUBTOTAL_CLP` | `0` | Sin mínimo; cualquier otro valor requiere aprobación del negocio. |

Frontend: `NEXT_PUBLIC_SITE_URL` define el dominio base de los enlaces de referido.

### Reglas de negocio

- El bono se acredita solo con `status=DELIVERED` **y** `paymentStatus=CONFIRMED`, una sola vez por
  pedido. Abrir WhatsApp o crear el pedido no es un pago: no hay pasarela ni webhooks; el local
  confirma manualmente.
- El saldo es crédito para compras futuras: no se retira, no se transfiere ni se canjea por dinero.
  Se debita de forma atómica al crear el pedido y se devuelve con movimiento si el pedido falla, se
  cancela o se reembolsa. No cubre el envío y el total nunca es negativo.
- El código de referido es `NF-` + 16 hex aleatorios. La atribución se congela al crear la cuenta o
  el pedido; se prohíben autorreferidos y cuentas duplicadas. El referente ve solo estados, nunca
  datos personales del referido.
- Las cancelaciones y reembolsos revierten los bonos con un movimiento compensatorio; el historial
  no se elimina. No se afirma "fraude cero".

### Verificación

```bash
cd backend && npm test -- --runInBand && npm run build && npx tsc --noEmit
# desde la raíz del frontend:
npm run lint && npm test -- --runInBand && npm run build && npx tsc --noEmit
```

Última ejecución: backend 330/330 tests y frontend 281/281 tests, sin errores de tipos ni de build.

### Revisiones de seguridad aplicadas

- El checkout separa cupón y saldo en servidor: el saldo se descuenta **una sola vez** y un débito
  atómico fallado cancela la orden en lugar de acreditar un saldo nunca debitado.
- El bono de referido se reclama de forma atómica solo para la **primera** compra pagada y entregada,
  con idempotencia por referido y verificación de que el referente sigue activo.
- Cookie de cliente `SameSite=Lax`, JWT ya no se devuelve en el body, verificación de correo
  idempotente que no reactiva cuentas suspendidas, tokens invalidados al cambiar la contraseña y
  dirección IP de limitadores tomada de `req.ip` (no de `X-Forwarded-For` editable).
- Pago confirmado sobre pedido entregado conserva `DELIVERED` y liquida bonos; si falla la
  sincronización del checkout con saldo aplicado, se bloquea el envío por WhatsApp.

Limitaciones operativas: los limitadores de intentos están en memoria por proceso (si hay varias
instancias, usar un store compartido) y las reversas pueden dejar saldo en descubierto; ambas
cuestiones quedan registradas para decisión del negocio.

Runbook de despliegue, migración y QA manual: `docs/DEPLOY-CUENTAS-REWARDS.md`.

Falta una pasarela de pago y la configuración del proveedor de correo en producción. El monto
mínimo de recompensa sigue en `0` a la espera de confirmación del negocio.
