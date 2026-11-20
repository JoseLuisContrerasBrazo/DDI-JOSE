# Diseño del `main` del dashboard

## 1. Fuente de diseño

La estructura del `main` se define a partir del wireframe y del mockup de Netherwave disponibles en el repositorio:

- `docs/ui-design/wireframes/dashboard-wireframe.png`
- `docs/ui-design/MokupYPrototipo/mockup-netherwave.png`

El mockup muestra una interfaz ERP con **sidebar fijo + topbar + área principal de contenido**.

## 2. Estructura visual

```text
APP SHELL
├── sidebar
│   ├── logo
│   └── navegación
│
└── main.dashboard
    ├── dashboard__header
    │   ├── breadcrumb
    │   ├── title
    │   ├── description
    │   └── actions
    │
    ├── dashboard__stats
    │   ├── card / ventas
    │   ├── card / clientes
    │   ├── card / stock
    │   └── card / facturas
    │
    ├── dashboard__content
    │   ├── dashboard__sales
    │   └── dashboard__activities
    │
    └── dashboard__invoices
        └── table
```

## 3. Decisiones de maquetación

### Cabecera

Se reserva una zona superior para identificar la sección actual y las acciones de contexto. Esto coincide con el mockup, donde aparecen el breadcrumb, el saludo, la descripción y las acciones `Últimos 30 días` y `Nueva Factura`.

### KPI

Las métricas principales se agrupan en una fila de tarjetas reutilizables. El bloque `card` se mantiene independiente del dashboard para poder utilizar el mismo patrón en Clientes, Productos y Facturas.

### Contenido central

La zona principal se divide en dos áreas: el gráfico de ventas y el panel de últimas actividades. El layout define la distribución; los componentes definen su contenido visual.

### Tabla inferior

Las facturas y solicitudes recientes se agrupan en un componente `table`. El dashboard decide dónde aparece la tabla, pero no redefine su estructura interna.

## 4. Responsabilidad del `main`

El `main` se entiende como **composición**, no como un único bloque de estilos monolítico. `dashboard` organiza la página y delega los componentes reutilizables a `card`, `button` y `table`.

Esto evita que el dashboard dependa de implementaciones internas concretas y facilita su mantenimiento.

## 5. Criterios de aceptación

- [x] La estructura está basada en el mockup del proyecto.
- [x] El shell mantiene sidebar + topbar + contenido principal.
- [x] El dashboard identifica las cuatro zonas principales del diseño.
- [x] Los KPI utilizan un componente reutilizable `card`.
- [x] Las acciones utilizan el componente `button`.
- [x] El listado inferior utiliza el componente `table`.
- [x] La composición de página está separada de los componentes reutilizables.

## 6. Evidencia visual

La referencia visual puede consultarse directamente desde el repositorio:

![Wireframe del dashboard](../wireframes/dashboard-wireframe.png)

![Mockup de Netherwave](MokupYPrototipo/mockup-netherwave.png)
