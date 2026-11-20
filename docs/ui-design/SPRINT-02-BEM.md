# Sprint 2 — BEM, parciales y diseño del `main`

## Alcance de esta tarea

Esta entrega cubre exclusivamente la parte asignada de **BEM + planificación de parciales**.

### Entregables

1. Convención BEM del proyecto.
2. Identificación de bloques, elementos y modificadores.
3. Planificación de la arquitectura SCSS mediante partials.
4. Diseño lógico del `main` del dashboard a partir del mockup.
5. Políticas de mantenibilidad.
6. Punto de entrada `scss/main.scss` organizado mediante `@use`.
7. Estructura BEM inicial en los partials correspondientes, sin implementar funcionalidades o estilos que pertenezcan a otras tareas del sprint.

## Evidencias de diseño

La composición del dashboard se basa en los materiales ya incluidos en el repositorio:

- `docs/ui-design/wireframes/dashboard-wireframe.png`
- `docs/ui-design/MokupYPrototipo/mockup-netherwave.png`
- Prototipo documentado en `Documentación Sprint01.md`.

## Resultado

La arquitectura queda preparada para que el equipo pueda implementar los estilos manteniendo una nomenclatura única y una separación clara entre:

```text
abstracts → base → layout → components → pages
```

El bloque `dashboard` se utiliza como composición de página y los bloques `card`, `button` y `table` se mantienen reutilizables.
