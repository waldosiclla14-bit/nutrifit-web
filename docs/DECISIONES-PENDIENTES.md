# Decisiones pendientes del dueño

Estas decisiones bloquean implementación real. No deben asumirse en código.

## 1. Identidad visual

- **Opción A:** mantener actual (fondo claro, verde `#72BF44`, Bebas Neue/Inter).
- **Opción B:** migrar al encargo (dark `#080A09`, verde `#1F8A52`, Barlow Condensed).
- **Impacto:** afecta toda la plataforma, no solo módulos nuevos.

## 2. Catálogo dinámico

- **Pregunta:** ¿autorizar Fase 1.5 para que la web lea precio/stock desde ERP con ISR + fallback?
- **Impacto:** corrige riesgo comercial #1, pero toca render de PDP/listados y requiere mapeo web↔ERP verificado.

## 3. Trabajo pendiente en `main`

- **Pregunta:** ¿cerrar/commitear rewards, customer-accounts y cambios actuales antes de abrir fase estructural nueva?
- **Impacto:** reduce riesgo de mezclar revertes.

## 4. Alcance inicial de contenido

- **Opción A recomendada:** 10–15 fichas verificadas, alta calidad.
- **Opción B:** cobertura amplia, mayor riesgo de claims débiles.
- **Impacto:** costo editorial, SEO, riesgo legal.

## 5. Revisor humano

- **Pregunta:** ¿quién aprueba evidencia científica y revisión regulatoria Chile?
- **Impacto:** sin revisor, no se puede publicar contenido sensible con credibilidad.

## 6. Checkout

- **Pregunta:** ¿confirmar en staging que pedidos web con `variantId` numérico no entran al ERP y autorizar fix?
- **Impacto:** ventas web, trazabilidad, stock, rentabilidad.

## 7. Dominio de contenido

- **Pregunta:** ¿mantener `/blog` como hub o migrar gradualmente a `/enciclopedia`, `/guias`, `/recetas`?
- **Impacto:** SEO, redirects, arquitectura de información.
