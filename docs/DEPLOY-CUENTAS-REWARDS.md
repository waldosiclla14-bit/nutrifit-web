# Despliegue y QA — cuentas de cliente, saldo NutriFit y referidos

Fecha: 2026-11-29. Alcance: `nutrifitsuplementos.cl` + backend NestJS en Render + PostgreSQL Neon.

Este documento es el runbook operativo del módulo. La migración **no está aplicada** y el proveedor
de correo **no está configurado** en producción: ambos pasos son bloqueantes.

---

## 1. Variables de entorno

### Backend (Render)

| Variable | Valor / ejemplo | Observación |
| --- | --- | --- |
| `JWT_SECRET` | valor aleatorio ≥ 32 chars | Ya existente; firma staff y clientes con audiencia distinta. |
| `CUSTOMER_JWT_EXPIRES_IN` | `30d` | Cookie `nf_customer_token`, HttpOnly. |
| `PUBLIC_SITE_URL` | `https://nutrifitsuplementos.cl` | Base de enlaces de verificación y recuperación. |
| `EMAIL_API_URL` | `https://api.resend.com/emails` | Proveedor compatible con `{ to, from, subject, html }`. |
| `EMAIL_API_KEY` | **obligatorio en producción** | Sin key el registro falla cerrado. Nunca commitear. |
| `EMAIL_FROM` | `NutriFit <no-reply@nutrifit.cl>` | Remitente verificado en el proveedor. |
| `REWARD_AMOUNT_CLP` | `1000` | Bono por compra pagada y entregada. |
| `REFERRAL_REWARD_CLP` | `1000` | Bono al referente por primera compra del referido. |
| `REWARD_MIN_SUBTOTAL_CLP` | `0` | Sin mínimo; otro valor requiere aprobación del negocio. |
| `CORS_ORIGINS` | orígenes propios | Evitar `*`. Revisar el regex de previews de Vercel (ver §6). |

### Frontend (Vercel)

| Variable | Valor / ejemplo |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://nutrifit-api-635n.onrender.com` |
| `NEXT_PUBLIC_SITE_URL` | `https://nutrifitsuplementos.cl` |

---

## 2. Base de datos

1. Hacer backup/snapshot de Neon.
2. Desde el entorno con `DATABASE_URL` de producción:

```bash
cd backend
npx prisma migrate deploy
npx prisma generate
```

3. Confirmar que la migración `20261128_customer_accounts_rewards` quedó aplicada:

```bash
npx prisma migrate status
```

La migración crea las tablas `customer_accounts`, `account_tokens`, `balance_movements`,
`referrals`, `reward_credits` y las columnas `customerAccountId`, `balanceApplied`, `referralCode`,
`referrerAccountId`, `rewardSettledAt` en `orders`. Los importes son `INTEGER` (CLP enteros).

No ejecutar `migrate reset` en producción.

---

## 3. Orden de despliegue

1. Aplicar la migración (§2).
2. Configurar `EMAIL_API_KEY`, `EMAIL_FROM` y `PUBLIC_SITE_URL` en Render.
3. Desplegar backend y verificar `GET /api/health`.
4. Configurar `NEXT_PUBLIC_SITE_URL` en Vercel y desplegar frontend.
5. Verificar que `/erp/*` reescribe al backend y que la cookie `nf_customer_token` queda
   first-party (no debe aparecer en `document.cookie`; solo la cosmética `nf_customer_session`).

---

## 4. QA manual (checklist)

Marcar cada caso con fecha y resultado. No usar datos reales de clientes para pruebas.

### Registro y sesión

- [ ] `/registro?ref=NF-…` muestra “¡Invitación aplicada!” antes de escribir la contraseña.
- [ ] Código inválido muestra aviso rojo y permite continuar sin él.
- [ ] Registro con contraseña < 8 chars es rechazado.
- [ ] Llega correo de verificación; el enlace abre `/verificar-correo?token=…`.
- [ ] Doble clic / recarga en el enlace de verificación muestra éxito (no “inválido”).
- [ ] Login correcto crea cookie HttpOnly; logout la elimina.
- [ ] `/recuperar-acceso` envía token de un solo uso; reutilizarlo falla.
- [ ] Cambiar contraseña desde `/mi-cuenta` invalida tokens de recuperación pendientes.
- [ ] Cuenta suspendida no se reactiva con un enlace de verificación antiguo.
- [ ] `?next=/\evil.com` en `/iniciar-sesion` redirige a `/mi-cuenta`, nunca a otro host.

### Saldo y checkout

- [ ] Comprar con saldo: total de WhatsApp == total guardado en el pedido (sin doble descuento).
- [ ] Saldo + cupón: ambos se descuentan una sola vez; el total nunca es negativo.
- [ ] El saldo no cubre el envío y el monto máximo se limita al subtotal descontado.
- [ ] Con saldo aplicado, si falla la sincronización se bloquea el envío y se muestra error.
- [ ] Sin saldo, si falla la sincronización el pedido va por WhatsApp y se informa el estado.
- [ ] Dos compras concurrentes con el mismo saldo: la segunda falla con “Saldo insuficiente”.
- [ ] Cancelar/devolver pedido devuelve el saldo con movimiento `ORDER_RELEASE` (sin duplicarlo).

### Recompensas y referidos

- [ ] Pedido `PENDING` o impago: no genera bono.
- [ ] Admin marca **Pagado** y luego **Entregado**: se acredita $1.000 al comprador verificado.
- [ ] Pago confirmado cuando ya estaba `DELIVERED`: conserva `DELIVERED` y acredita el bono.
- [ ] Segunda liquidación del mismo pedido: no duplica el bono.
- [ ] Referido con `?ref=` se congela al registrar; segundo pedido del referido no paga otro bono.
- [ ] Autorreferido y correo duplicado son rechazados.
- [ ] `/mi-cuenta/referidos` muestra solo estados, nunca correo/teléfono del referido.
- [ ] Cancelación/reembolso revierte bonos con movimiento `REVERSAL`, sin borrar historial.

### Admin y accesibilidad

- [ ] Pestaña **Saldo y referidos** lista pedidos pagados y entregados y permite liquidar.
- [ ] Errores de login/registro/verificación se anuncian con `role="alert"`.
- [ ] Navegación por teclado y foco visible en formularios nuevos.
- [ ] Páginas privadas devuelven `noindex` (ver `src/proxy.ts`).

---

## 5. Verificación automatizada (ya ejecutada)

```bash
cd backend && npx tsc --noEmit && npm test -- --runInBand && npm run build
# raíz del frontend:
npx tsc --noEmit && npm run lint && npm test -- --runInBand && npm run build
```

Último resultado: backend 330/330, frontend 281/281, builds y tipos OK.

---

## 6. Rollback y limitaciones conocidas

- Si el despliegue falla después de la migración, **no revertir la migración**: dejar las tablas
  vacías es seguro; revertir la SQL podría destruir movimientos ya emitidos.
- Los limitadores de intentos viven en memoria por proceso. Con múltiples instancias de Render,
  una IP podría evadirlos; migrar a store compartido (Redis/Upstash) si se escala.
- El CORS acepta previews `*.vercel.app` con credenciales. Con `SameSite=Lax` la cookie no viaja
  cross-site, pero se recomienda reemplazar el regex por una lista explícita de dominios propios.
- Las reversas pueden dejar saldo en descubierto; la UI lo muestra y no permite aplicarlo.
- No existe pasarela ni webhooks: “abrir WhatsApp” y crear el pedido **no son pago**. La
  confirmación de pago y entrega sigue siendo manual en admin/POS.
