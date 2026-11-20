# Documentación Netherwave ERP

Esta carpeta separa la documentación por asignatura/área para evitar mezclar entregables.

## Estructura
- [`DDI/`](DDI/) — Diseño de Interfaces: identidad visual, SVG, dashboard, accesibilidad y experiencia de usuario.
- [`PI/`](PI/) — Proyecto Integrado: entrega de medios y tratamiento técnico de audio/vídeo.
- [`BD/`](BD/) — Diseño de base de datos Oracle: modelo conceptual, modelo lógico y decisiones pendientes.
- [`_ORIGINALES/`](_ORIGINALES/) — copias de las memorias originales de Sprint 1, 2 y 3 para conservar el material fuente.

## Estado de la base de datos
El modelo es una propuesta de diseño pendiente de aprobación. No se han creado tablas Oracle ni conectado la aplicación.

## Nota sobre imágenes
Los documentos DDI utilizan imágenes y SVG del propio proyecto mediante rutas relativas. Para verlas correctamente, abrir los Markdown desde el repositorio completo, no copiar los documentos de forma aislada.


### Base de datos (Oracle)
- `BD/BD_01_modelo-conceptual-entidad-relacion.md`: entidades y relaciones.
- `BD/BD_02_modelo-logico-oracle.md`: tablas, atributos y restricciones.
- `BD/BD_03_decisiones-y-pendientes.md`: decisiones confirmadas y cuestiones abiertas.
- `BD/BD_04_diccionario-de-datos.md`: significado y reglas de cada campo.

- `BD/BD_05_guia-ejecucion-sql.md`: requisitos, ejecución y comprobaciones del DDL.
- `BD/01_creacion_tablas.sql`: script SQL inicial para crear las 12 tablas.
