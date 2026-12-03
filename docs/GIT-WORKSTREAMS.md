# Workstreams Git — evitar mezclar cambios

**Contexto:** `git status` muestra cambios previos no relacionados con la auditoría/estructura (rewards, customer-accounts, orders, delivery, proxy, schema, etc.). No revertirlos.

## Regla

Separar por workstream antes de commitear. Un PR/commit no debe mezclar catálogo, checkout, rewards, editorial y docs de auditoría.

## Workstreams sugeridos

| Workstream | Archivos típicos | Riesgo | Notas |
|---|---|---|---|
| `audit/docs` | `docs/AUDITORIA-*`, `docs/ESTRUCTURA-*`, `docs/ADR-*`, `docs/*MAP*`, `docs/PR-PLAN.md`, etc. | bajo | Solo documentación |
| `audit/scripts` | `scripts/contrast-catalog.contrast.ts`, `scripts/build-catalog-mapping.mjs`, `scripts/check-catalog-freeze.mjs`, `scripts/inventory-blog-slugs.mjs`, `package.json` scripts | bajo | No tocan runtime de tienda |
| `audit/types` | `src/types/content.ts`, `src/types/editorial.ts`, `src/lib/content/README.md`, `src/components/content/README.md` | bajo | Contratos, sin uso runtime |
| `backend/scaffold` | `backend/src/content/**`, `backend/src/editorial/**` | bajo | No registrados en `AppModule` |
| `rewards/accounts` | `backend/src/rewards/**`, `backend/src/customer-accounts/**`, migración `20261128_*`, schema/orders/api relacionados | medio | Ya en árbol; revisar aparte |
| `hotfix/tests` | `src/lib/seo/merchant-config.ts`, `merchant-config.test.ts` | bajo | Bug de fecha real; puede ir aparte |

## Comandos útiles (solo inspección)

```bash
git status --short
git diff --name-only
git diff --cached --name-only
```

## Criterio de aceptación

- Ningún commit de estructura incluye cambios en `seed.ts`, checkout, pagos o schema comercial.
- `npm run check:catalog-freeze` pasa antes de commitear.
- PR de estructura puede revisarse sin entender rewards/logística.
