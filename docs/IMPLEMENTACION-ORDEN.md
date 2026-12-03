# Orden de implementación recomendado

Prioriza riesgo comercial y base estructural antes de contenido masivo.

## 0. Ahora — sin riesgo

- [x] Auditoría y docs base.
- [x] Contraste catálogo↔ERP (lectura).
- [x] Contratos/types y scaffolds no registrados.
- [x] Guardrails locales.
- [ ] Separar workstreams git y abrir PRs pequeños.

## 1. Decisiones del dueño (bloqueante)

- Identidad visual final.
- Autorización catálogo dinámico / staging checkout.
- Revisor científico/regulatorio.
- Alcance piloto (3–5 fichas vs masivo).

## 2. Seguridad comercial (alta prioridad)

- Confirmar en staging: pedidos web con IDs numéricos no entran al ERP.
- Diseñar fix con SKU→UUID resuelto en servidor.
- No degradar en silencio; si no se registra, mostrar error claro.

## 3. Base editorial aditiva (autorizada)

- Migración aditiva en no-prod.
- Roles, revisiones, versiones, redirects.
- RLS/auditoría.

## 4. Piloto público

- 3–5 fichas verificadas en `/enciclopedia`.
- ISR, schema visible, fuentes, revisión humana.
- Medir indexación/CWV antes de escalar.

## 5. Escala

- Migrar blog por olas con 301.
- Recetas/planificación con nutrición trazable.
- IA supervisada generalizada.
- Catálogo dinámico solo tras mapeo verificado.
