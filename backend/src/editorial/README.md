# Editorial module (scaffold)

Dominio futuro: workflow editorial, revisiones, versiones, autores, redirecciones SEO, permisos.

## Estado

Estructura vacía. **No** registrada en `AppModule`. **No** hay endpoints, migraciones ni acceso a datos.

## Reglas no negociables

- Editor no aprueba su propio contenido.
- IA no aprueba ni publica.
- Toda transición de estado queda auditada.
- Solo contenido `published` puede entrar al sitemap y al render público.
