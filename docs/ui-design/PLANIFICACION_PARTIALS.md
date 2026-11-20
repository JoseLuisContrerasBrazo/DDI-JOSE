# Planificación de partials SCSS

## 1. Objetivo

La hoja de estilos del proyecto se organizará mediante **Sass/SCSS y partials**, manteniendo separadas las responsabilidades. Cada archivo representa una parte concreta de la interfaz y `scss/main.scss` actúa como punto de entrada.

La organización definida para Netherwave es:

```text
scss/
├── abstracts/
│   ├── _variables.scss
│   ├── _functions.scss
│   └── _mixins.scss
├── base/
│   ├── _reset.scss
│   └── _typography.scss
├── layout/
│   ├── _grid.scss
│   ├── _header.scss
│   └── _sidebar.scss
├── components/
│   ├── _buttons.scss
│   ├── _cards.scss
│   ├── _forms.scss
│   └── _tables.scss
├── pages/
│   └── _dashboard.scss
└── main.scss
```

---

## 2. Responsabilidad de cada carpeta

### `abstracts/`

Contiene recursos que no generan componentes visuales por sí mismos:

- `_variables.scss`: colores corporativos, tipografía, tamaños, espaciado y radios.
- `_functions.scss`: funciones Sass reutilizables.
- `_mixins.scss`: patrones reutilizables de estilos.

### `base/`

Contiene reglas globales:

- `_reset.scss`: normalización de estilos del navegador.
- `_typography.scss`: familia tipográfica, jerarquía y estilos de texto.

### `layout/`

Contiene la estructura general del shell de la aplicación:

- `_header.scss`: topbar, búsqueda, acciones y perfil.
- `_sidebar.scss`: navegación lateral, logo y estados activos.
- `_grid.scss`: distribución general del contenido.

### `components/`

Contiene componentes reutilizables en diferentes pantallas:

- `_buttons.scss`: bloque `button` y sus modificadores.
- `_cards.scss`: bloque `card` y variantes KPI.
- `_forms.scss`: bloque `form` y campos reutilizables.
- `_tables.scss`: bloque `table` y estados de filas/celdas.

### `pages/`

Contiene composición específica de cada pantalla:

- `_dashboard.scss`: estructura del dashboard definida a partir del mockup de Netherwave.

Una regla fundamental es que los estilos específicos de una página no deben duplicar los estilos de componentes reutilizables.

---

## 3. Relación entre BEM y partials

Los nombres BEM permiten mantener una relación directa entre componente y partial:

| Bloque BEM | Partial principal |
|---|---|
| `sidebar` | `_sidebar.scss` |
| `topbar` | `_header.scss` |
| `button` | `_buttons.scss` |
| `card` | `_cards.scss` |
| `form` | `_forms.scss` |
| `table` | `_tables.scss` |
| `dashboard` | `_dashboard.scss` |

Esto facilita localizar un estilo cuando sea necesario modificarlo y reduce el riesgo de introducir reglas en archivos que no corresponden.

---

## 4. Diseño del `main` según el mockup

El punto de entrada `main.scss` no contendrá estilos de componentes. Su responsabilidad será cargar las capas del proyecto en orden:

```text
abstracts
   ↓
base
   ↓
layout
   ↓
components
   ↓
pages
```

De esta forma, las páginas pueden utilizar las variables, reglas base, layout y componentes definidos previamente.

La composición visual del dashboard se implementa en `_dashboard.scss` y toma como referencia el mockup documentado en:

```text
docs/ui-design/MokupYPrototipo/mockup-netherwave.png
```

El dashboard se divide en:

1. Cabecera con breadcrumb, título, descripción y acciones.
2. Cuatro tarjetas KPI.
3. Zona de contenido con gráfico de ventas y actividad reciente.
4. Tabla de facturas y solicitudes recientes.

---

## 5. Orden de carga en `main.scss`

Se utilizará `@use` de Sass para mantener explícitas las dependencias:

```scss
@use 'abstracts/variables';
@use 'abstracts/functions';
@use 'abstracts/mixins';

@use 'base/reset';
@use 'base/typography';

@use 'layout/grid';
@use 'layout/header';
@use 'layout/sidebar';

@use 'components/buttons';
@use 'components/cards';
@use 'components/forms';
@use 'components/tables';

@use 'pages/dashboard';
```

---

## 6. Criterios de mantenimiento de los partials

- Un partial debe tener una responsabilidad clara.
- Los componentes reutilizables se mantienen en `components/`.
- El layout global se mantiene en `layout/`.
- Las decisiones específicas de una pantalla se mantienen en `pages/`.
- Las variables globales no se duplican dentro de componentes.
- No se copiarán bloques de estilos para crear variantes; se utilizarán modificadores BEM.
- Los selectores se mantendrán con una especificidad baja y predecible.
- Las nuevas clases deberán respetar la convención BEM antes de incorporarse al proyecto.
- Si un componente pasa a utilizarse en varias páginas, deberá permanecer en `components/` en lugar de duplicarse dentro de `pages/`.

---

## 7. Decisiones respecto al footer y navegación

El diseño actual utiliza un **sidebar como navegación principal** y un **topbar como cabecera global**. No se observa un footer visual en los wireframes/mockups actuales, por lo que no se añade un `_footer.scss` innecesario.

Si el diseño incorpora un footer en una iteración posterior, se añadirá como un bloque BEM independiente y como partial de layout, sin modificar las responsabilidades de `sidebar` o `header`.
