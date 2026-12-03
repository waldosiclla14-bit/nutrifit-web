# `src/components/content`

Componentes de presentación para contenido educativo/científico:

- fichas de ingrediente
- tablas de evidencia
- listas de fuentes
- recetas y tablas nutricionales
- avisos regulatorios y de seguridad

## Reglas

- Recibir datos por props tipadas (`src/types/content.ts`).
- No contener lógica de checkout, carrito, precios ni stock.
- No renderizar claims médicos no aprobados.
- Mostrar nivel de evidencia y fecha/fuente cuando corresponda.
