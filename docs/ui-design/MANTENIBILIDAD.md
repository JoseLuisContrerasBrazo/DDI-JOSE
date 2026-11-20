# Políticas de mantenibilidad del CSS/SCSS

## Objetivo

Las siguientes políticas se aplicarán al desarrollo de estilos de Netherwave para que el código pueda evolucionar sin generar duplicidades, dependencias ocultas o estilos difíciles de localizar.

## 1. Nomenclatura única

Toda nueva clase de componente seguirá BEM:

```text
.bloque
.bloque__elemento
.bloque--modificador
```

No se crearán clases basadas exclusivamente en posición (`.left`, `.top`) o color (`.blue`, `.red`).

## 2. Responsabilidad única de los archivos

Cada partial tendrá una función definida. Los estilos no se colocarán en `pages/` si son componentes reutilizables.

## 3. Reutilización antes que duplicación

Antes de crear un nuevo componente se comprobará si existe uno equivalente. Por ejemplo, una nueva tarjeta KPI deberá reutilizar `card` y crear únicamente un modificador si realmente existe una variante.

## 4. Variables centralizadas

Los valores compartidos —colores, tipografía, espaciados y radios— deberán proceder de `abstracts/_variables.scss` en lugar de repetirse en cada partial.

## 5. Especificidad controlada

Se priorizarán selectores de clase simples. Se evitarán cadenas largas de descendientes y el uso de `!important` salvo una justificación documentada.

## 6. Separación de responsabilidades

- `abstracts`: recursos Sass.
- `base`: reglas globales.
- `layout`: estructura de la aplicación.
- `components`: componentes reutilizables.
- `pages`: composición específica de cada pantalla.

## 7. Cambios verificables

Cada cambio relevante deberá poder localizarse en un partial concreto y probarse de forma independiente. Antes de integrar cambios se comprobará que no se han roto componentes de otras pantallas.

## 8. Consistencia entre HTML y SCSS

Las clases utilizadas en la interfaz deberán corresponder con la convención BEM documentada. No se mantendrán nombres obsoletos después de una refactorización.

## 9. Documentación

Cuando se introduzca un nuevo bloque reutilizable, deberá quedar documentado su propósito y, si tiene variantes, sus modificadores permitidos.

## 10. Regla de revisión

Una modificación de estilos se considera preparada para integración cuando:

- sigue BEM;
- está en el partial correcto;
- reutiliza variables existentes cuando corresponde;
- no duplica un componente ya existente;
- no aumenta innecesariamente la especificidad;
- mantiene la composición del dashboard definida en el mockup.
