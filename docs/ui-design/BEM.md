# BEM y arquitectura de clases de Netherwave

## 1. Objetivo

En el Sprint 2 se establece una convención única para nombrar las clases CSS del ERP Netherwave mediante **BEM (Block, Element, Modifier)**. El objetivo es que los estilos sean predecibles, reutilizables, modulares y fáciles de mantener por cualquier integrante del equipo.

La convención será:

```text
.bloque
.bloque__elemento
.bloque--modificador
.bloque__elemento--modificador
```

### Ejemplo

```html
<article class="card card--warning">
  <h3 class="card__title">Stock bajo</h3>
  <strong class="card__value">12</strong>
</article>
```

- `card` es el bloque independiente.
- `card__title` y `card__value` son elementos del bloque.
- `card--warning` es una variante del bloque.

---

## 2. Reglas de nomenclatura

1. Los **bloques** representan componentes independientes de la interfaz.
2. Los **elementos** representan partes internas de un bloque y utilizan `__`.
3. Los **modificadores** representan variantes de estado, apariencia o comportamiento y utilizan `--`.
4. Los nombres describen la **función** del componente y no su posición o color.
5. Se evitarán nombres como `.left`, `.blue` o `.first-card`.
6. Se evitarán selectores excesivamente acoplados al HTML, como `header nav ul li`.
7. Los componentes reutilizables no dependerán de un bloque de página concreto.
8. Los modificadores solo se crearán cuando exista una variante real y reutilizable.

---

## 3. Bloques definidos para Netherwave

| Bloque | Responsabilidad | Ejemplos |
|---|---|---|
| `sidebar` | Navegación lateral persistente | `sidebar__logo`, `sidebar__menu`, `sidebar__item`, `sidebar__link` |
| `topbar` | Barra superior global | `topbar__breadcrumb`, `topbar__search`, `topbar__actions`, `topbar__profile` |
| `dashboard` | Estructura de la pantalla principal | `dashboard__header`, `dashboard__stats`, `dashboard__content`, `dashboard__invoices` |
| `card` | Tarjetas KPI reutilizables | `card__title`, `card__value`, `card__icon`, `card--warning` |
| `button` | Acciones de la interfaz | `button--primary`, `button--secondary`, `button--danger` |
| `form` | Formularios y campos | `form__group`, `form__label`, `form__input`, `form__error` |
| `table` | Listados tabulares | `table__header`, `table__row`, `table__cell` |
| `breadcrumb` | Navegación jerárquica | `breadcrumb__item`, `breadcrumb__link`, `breadcrumb__item--active` |
| `notification` | Mensajes de estado | `notification__icon`, `notification__message`, `notification--success` |
| `modal` | Diálogos de confirmación | `modal__header`, `modal__body`, `modal__actions` |

> El footer no aparece en el shell definido por los wireframes/mockups actuales. Si se incorpora posteriormente, se añadirá como bloque independiente (`footer`) y su partial no se mezclará con `sidebar` o `topbar`.

---

## 4. BEM aplicado al dashboard del mockup

El dashboard de referencia contiene un encabezado, cuatro tarjetas KPI, un bloque de ventas, un panel de actividad y una tabla de facturas recientes. La estructura lógica propuesta es:

```text
main.dashboard
├── dashboard__header
│   ├── dashboard__breadcrumb
│   ├── dashboard__title
│   ├── dashboard__description
│   └── dashboard__actions
├── dashboard__stats
│   ├── card
│   ├── card
│   ├── card
│   └── card
├── dashboard__content
│   ├── dashboard__sales
│   │   └── chart
│   └── dashboard__activities
│       └── activity-list
└── dashboard__invoices
    └── table
```

Ejemplo:

```html
<main class="dashboard">
  <header class="dashboard__header">
    <div class="dashboard__heading">
      <p class="dashboard__breadcrumb">ERP Netherwave</p>
      <h1 class="dashboard__title">Bienvenido, José Luis</h1>
      <p class="dashboard__description">
        Aquí tienes el balance actualizado de operaciones, facturación y stock.
      </p>
    </div>

    <div class="dashboard__actions">
      <button class="button button--secondary">Últimos 30 días</button>
      <button class="button button--primary">Nueva factura</button>
    </div>
  </header>

  <section class="dashboard__stats" aria-label="Indicadores principales">
    <article class="card">
      <h2 class="card__title">Ventas del mes</h2>
      <strong class="card__value">1.250 €</strong>
    </article>

    <article class="card">
      <h2 class="card__title">Clientes activos</h2>
      <strong class="card__value">48</strong>
    </article>

    <article class="card card--warning">
      <h2 class="card__title">Stock bajo</h2>
      <strong class="card__value">12</strong>
    </article>
  </section>
</main>
```

Esta estructura separa claramente el **layout de la página** (`dashboard`) de los **componentes reutilizables** (`card`, `button`, `table`).

---

## 5. Estados y modificadores

Se utilizarán modificadores para estados reales:

```text
.button--primary
.button--secondary
.button--danger

.card--warning
.card--success

.sidebar__item--active

.notification--success
.notification--error
.notification--warning

table__row--selected
```

No se crearán modificadores únicamente para resolver posiciones puntuales.

---

## 6. Criterios de aceptación

- [x] Existe una convención BEM documentada.
- [x] Se han identificado bloques principales del ERP.
- [x] Se han identificado elementos y modificadores reutilizables.
- [x] La estructura del dashboard se ha definido a partir del mockup.
- [x] La nomenclatura evita depender de posición, color o profundidad del HTML.
- [x] La nomenclatura es compatible con los partials SCSS del proyecto.
- [x] La convención permite que diferentes integrantes trabajen en componentes sin mezclar responsabilidades.
