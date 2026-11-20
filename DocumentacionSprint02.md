# Coevaluación

**Integrantes del equipo:**

| Integrante | Calificación |
| :--- | :---: |
| Marcos Martínez Cossío | 100% |
| Jose Luis Contreras Brazo | 100% |
| Marco López Alonso | 100% |
| David Delgado Alonso | 100% |


# Presentación del Proyecto

Sprint 2: **👉 **[Ver presentación en Canva](https://canva.link/xzvmlxuzr8uibgj)****

# Resumen de la Estructura HTML y JavaScript (Netherwave ERP)

## 1. Carga Segura del DOM (`app.js`)
Todo el código de `app.js` se ejecuta dentro del evento `DOMContentLoaded`. Esto garantiza que los selectores de JavaScript no devuelvan errores nulos al intentar acceder a los elementos HTML antes de que el navegador haya cargado la estructura de la página.

## 2. Visibilidad Dinámica de Contraseñas (`inicioSesion.html`)
Se gestiona mediante el botón `#togglePassword`, el cual escucha el evento de clic. Este cambia dinámicamente el atributo `type` del elemento `<input>` entre `"password"` y `"text"` para alternar el estado del campo entre oculto y visible.

## 3. Control de Ventanas Modales (`clientes.html`)
La ventana emergente para registrar nuevos usuarios utiliza la propiedad nativa de HTML `hidden`. Al presionar el botón de alta de cliente, el script asigna `hidden = false` para mostrar el formulario sobrepuesto, y `hidden = true` al accionar los botones de cierre o cancelación.

## 4. Desplegable Interactivo de Fechas (`facturas.html`)
El selector de períodos de la vista de facturación controla la propiedad de ocultación del menú `#menuDropdownFechas`. Emplea `stopPropagation()` para evitar que el clic de apertura se propague, junto con un escuchador global en `document` que cierra el menú automáticamente si el usuario hace clic fuera de él.

## 5. Estructura Semántica y Formularios en HTML
Todas las ventanas están construidas utilizando etiquetas semánticas puras de HTML5 (`<main>`, `<aside>`, `<header>`, `<form>`, `<table>`):
* **`<aside>` / `<nav>`:** Define la barra lateral de navegación para cambiar entre las ventanas del ERP.
* **`<table>`:** Organiza los datos de clientes, productos y facturas en columnas claras con `<thead>` y `<tbody>`.
* **`<form>`:** Estructura los campos de entrada (`<input>`) vinculados a sus etiquetas (`<label>`) y valida requisitos de datos de forma nativa mediante atributos como `required`.


## Explicación del código

### HTML

- **inicioSesion.html:** formulario de acceso con correo y contraseña.
  Incluye pestañas de perfil, un aviso informativo y accesos directos.
- **index.html:** una tabla de ventas, un registro de actividad reciente
  y las últimas facturas.
- **clientes.html:** tabla con el directorio de clientes y un formulario
  de alta que está oculto con el atributo `hidden` hasta que se pulsa
  "+ Nuevo Cliente".
- **productos.html:** indicadores de inventario y tabla de productos con
  su stock.
- **facturas.html:** tabla de facturas con su estado (cobrada, pendiente,
  vencida) y un selector de período desplegable.
- **configuracion.html:** pestañas de ajustes, formulario de datos de la
  empresa, opciones con casillas y panel de estado del sistema.

  ### JavaScript (app.js)

Todo el código se ejecuta cuando el documento ha cargado
(`DOMContentLoaded`). Antes de usar cada elemento se comprueba que existe,
así el mismo archivo sirve para todas las páginas sin dar errores.

1. **Mostrar/ocultar contraseña:** al pulsar el botón, se cambia el
   atributo `type` del campo entre `password` y `text`.
2. **Modal de nuevo cliente:** los botones "Nuevo Cliente", "Cerrar" y
   "Cancelar" cambian la propiedad `hidden` del formulario para mostrarlo
   u ocultarlo.
3. **Desplegable de fechas:** el botón alterna la visibilidad del menú y
   un clic en cualquier otra zona lo cierra (`stopPropagation` evita que
   el mismo clic lo cierre al abrirlo).
4. **Nombre de usuario:** al iniciar sesión se toma la parte del correo
   anterior a la `@`, se separa por puntos o guiones y se pone en
   mayúscula inicial ("maria.lopez@..." pasa a "Maria Lopez"). Se guarda
   en `localStorage`, se muestra en los elementos con `data-nombre-usuario`
   y se borra al cerrar sesión.

Se ha realizado la planificación de la estructura de estilos del proyecto Netherwave tomando como referencia la organización SCSS existente y el diseño definido para la interfaz.

### BEM

Se ha definido la metodología **BEM (Block, Element, Modifier)** como criterio de nomenclatura para los estilos:

- `bloque`
- `bloque__elemento`
- `bloque--modificador`
- `bloque__elemento--modificador`

La finalidad es mantener una nomenclatura coherente y evitar dependencias innecesarias entre los diferentes componentes de la interfaz.

### Planificación de los parciales SCSS

Partiendo de la estructura SCSS actual del proyecto, se ha identificado la responsabilidad de cada grupo de parciales:

```text
scss/
├── abstracts/
│   ├── _functions.scss
│   ├── _mixins.scss
│   └── _variables.scss
├── base/
│   ├── _reset.scss
│   └── _typography.scss
├── components/
│   ├── _buttons.scss
│   ├── _cards.scss
│   ├── _forms.scss
│   └── _tables.scss
├── layout/
│   ├── _grid.scss
│   ├── _header.scss
│   └── _sidebar.scss
├── pages/
│   └── _dashboard.scss
└── main.scss
```

ESTILOS DEL PROYECTO (SCSS)

Ya está subida la parte de estilos. Está todo hecho con Sass y partido en archivos pequeños, para no acabar con un CSS de mil líneas donde no encuentras nada.

Para compilarlo: sass --watch scss/main.scss css/main.css

El HTML solo enlaza css/main.css. El único archivo que se compila es main.scss, el resto se cargan desde él.

ESTRUCTURA

abstracts: variables y mixins, no pintan nada por sí solos
base: reset y tipografía
layout: grid, sidebar y header
components: botones, cards, formularios y tablas
pages: lo propio de cada pantalla
main.scss: el que junta todo

El orden de main.scss no es porque sí: primero reset, luego layout, después componentes y las páginas al final, para poder retocar cosas que vienen de los componentes. La carpeta abstracts no se importa ahí porque no genera CSS; cada archivo que la necesita se la carga él.

Lo que conrtiene y explicacion de cada archivo:

variables: el único sitio con colores, tamaños y espaciados escritos a mano. Cambias el azul ahí y cambia en toda la app. Y no son valores sueltos, son escalas.

mixins: flex con parámetros por defecto, y tablet y movil con @content para no repetir el max-width en cada archivo.

reset: quita lo que trae el navegador. Lo que de verdad salva es el max-width de las imágenes y el font inherit de botones e inputs.

grid: la rejilla principal. El min-width 0 del app__body está a posta, porque sin eso una tabla ancha estira el grid y revienta la pantalla.

sidebar y header: margin-top auto para empujar el bloque del usuario abajo del todo, y position sticky en la barra de arriba.

buttons: un btn base y encima las variantes, así no escribo el botón entero dos veces. El puntito de las notificaciones es un pseudo-elemento, sin span de más en el HTML.

cards: el más largo, porque junta métricas, paneles, etiquetas, avatares y la barra de progreso. La barra coge el ancho desde el HTML con una variable, y el puntito de las etiquetas usa currentColor para ahorrarme una variante por cada estado.

forms: focus-within para que al escribir se ilumine la caja entera y no solo el input, y el interruptor hecho escondiendo el checkbox.

tables: las tablas van envueltas con overflow-x auto para que en el móvil se muevan de lado en vez de cargarse la página.

dashboard: el gráfico de barras es solo CSS, sin ninguna librería. Cada barra coge su altura desde el HTML.

facturas: solo pinta de rojo clarito la fila de la factura vencida. Para mí es el ejemplo de cómo tienen que ser los archivos de página, no redefinen la tabla, solo le añaden lo suyo.


# Tecnologías y frameworks — Netherwave ERP

En este documento se explica **qué tecnologías usa Netherwave**, **para qué sirve cada una**, **por qué se han elegido** frente a otras opciones y **cómo encajan entre sí**. También se recogen los entornos necesarios, las licencias y las versiones recomendadas.

> **Leyenda del estado de cada tecnología**
> ✅ **En uso**: ya se utiliza en el proyecto.
> 🔜 **Prevista**: decidida por el equipo, pendiente de desarrollar.
> 💡 **Propuesta**: todavía no decidida; se propone una opción justificada.

---

## 1. Stack tecnológico

Un **stack** es el conjunto de tecnologías con las que se construye una aplicación. Netherwave es un ERP en la nube, así que tiene tres capas:

| Capa | Tecnología | Estado |
|---|---|:---:|
| **Frontend** (lo que ve el usuario) | HTML5, CSS3, JavaScript | ✅ |
| | Sass (SCSS) | ✅ |
| **Backend** (el servidor) | Node.js | 🔜 |
| | Express | 💡 |
| **Base de datos** | PostgreSQL | 🔜 |
| | Librería `pg` (conexión Node.js ↔ PostgreSQL) | 💡 |
| **Despliegue** | Docker + Nginx | 💡 |

### ¿Cómo se conecta todo?

```mermaid
flowchart LR
    U["👤 Usuario<br/>(navegador)"] --> F["Frontend<br/>HTML + CSS + JS"]
    S["Sass (.scss)"] -- "se compila a" --> F
    F -- "peticiones HTTP<br/>(fetch + JSON)" --> N["Nginx<br/>(servidor web)"]
    N --> B["Backend<br/>Node.js + Express<br/>(API REST)"]
    B -- "consultas SQL<br/>(librería pg)" --> D[("PostgreSQL<br/>base de datos")]
```

**Explicado paso a paso:**

1. El usuario abre Netherwave en el navegador, que descarga el **HTML, CSS y JavaScript**.
2. Cuando el usuario hace algo, como ver sus facturas, el **JavaScript** del navegador pide los datos al servidor con `fetch`.
3. **Nginx** recibe la petición y se la pasa al **backend**.
4. El backend, hecho con **Node.js y Express**, consulta la **base de datos PostgreSQL**.
5. El backend devuelve los datos en formato **JSON**, y el JavaScript los pinta en la página.

---

## 2. Descripción y justificación de cada tecnología

### 2.1 HTML5 ✅

- **Qué es:** el lenguaje que define la **estructura** de las páginas web (títulos, tablas, formularios…).
- **Para qué lo usamos:** las 6 pantallas de la interfaz (inicio de sesión, panel, clientes, productos, facturas y configuración).
- **Por qué:** es el estándar obligatorio de la web; no hay alternativa real. Usamos **etiquetas semánticas** (`<aside>`, `<nav>`, `<main>`, `<section>`), que mejoran la accesibilidad y el SEO.

### 2.2 CSS3 + Sass (SCSS) ✅

- **Qué es:** **CSS** define el **diseño** (colores, tamaños, posiciones). **Sass** es un **preprocesador**: permite escribir CSS con variables, anidamiento y archivos separados, y luego se convierte en CSS normal.
- **Para qué lo usamos:** todo el diseño de la interfaz, organizado en carpetas (`base`, `layout`, `components`, `pages`) y con la metodología de nombres **BEM** (`.btn--primary`, `.sidebar__link`).
- **Por qué:** en un ERP hay muchas pantallas que comparten componentes (botones, tablas, tarjetas). Sass nos deja definir los colores en **variables** y separar el código en archivos pequeños, así que es más fácil de mantener y de repartir entre los 4 miembros del equipo.

| Alternativa | ¿Por qué no? |
|---|---|
| CSS puro, sin preprocesador | Un solo archivo de más de 1.500 líneas, difícil de mantener en equipo. |
| **Bootstrap** | Da un diseño "genérico" muy reconocible y carga mucho CSS que no se usa. Queríamos un diseño propio. |
| **Tailwind CSS** | Llena el HTML de clases (`class="flex p-4 bg-blue-600…"`) y tiene más curva de aprendizaje. Sass es lo que hemos visto en clase. |

### 2.3 JavaScript ✅

- **Qué es:** el lenguaje de programación de la web; da **comportamiento** a las páginas.
- **Para qué lo usamos:** en el frontend, para mostrar u ocultar la contraseña, abrir el modal de clientes y el desplegable de fechas, y guardar el nombre del usuario. Más adelante, para pedir los datos al backend con `fetch`.
- **Por qué:** es el único lenguaje que ejecutan los navegadores. Además, como el backend será Node.js, **todo el proyecto usa el mismo lenguaje**.

**¿Por qué no usamos un framework de frontend (React, Vue o Angular)?**

| Ventajas de no usarlo | Inconvenientes |
|---|---|
| La web es muy ligera: **100 en rendimiento** en Lighthouse en todas las páginas. | Si la interfaz crece mucho, habrá que repetir más código a mano. |
| No hay que aprender un framework nuevo: usamos lo visto en el módulo de Entorno Cliente. | No tiene componentes reutilizables "de serie". |
| Sin dependencias externas: nada que actualizar ni que pueda romperse. | |

Para el tamaño actual del proyecto, las ventajas pesan más. Si Netherwave creciera, **Vue** sería la opción más fácil de incorporar, porque se puede añadir poco a poco a un proyecto existente.

### 2.4 Node.js 🔜

- **Qué es:** un **entorno** que permite ejecutar JavaScript **fuera del navegador**, en el servidor.
- **Para qué lo usaremos:** el backend, que recibirá las peticiones del frontend, aplicará la lógica del ERP (dar de alta clientes, crear facturas, controlar el stock…) y hablará con la base de datos.
- **Por qué:**
  - **Eficiencia en tiempo real:** maneja muchas peticiones a la vez sin bloquearse (modelo asíncrono). Esto encaja con un ERP, donde varios usuarios consultan y modifican datos a la vez.
  - **Ecosistema de paquetes:** con **npm** hay librerías ya hechas para casi todo (conexión a bases de datos, seguridad, contraseñas…).
  - **Mismo lenguaje** que el frontend, así que el equipo no tiene que aprender otro.

| Alternativa | ¿Por qué no? |
|---|---|
| **PHP** (Laravel) | Otro lenguaje distinto al del frontend; tendríamos que dominar dos. |
| **Java** (Spring Boot) | Muy potente, pero más pesado y con una curva de aprendizaje mayor para un proyecto de este tamaño. |
| **Python** (Django) | Buena opción, pero también obliga a usar otro lenguaje. |

### 2.5 Express 💡 (propuesta)

- **Qué es:** el **framework** más usado para crear servidores y APIs con Node.js.
- **Para qué lo usaríamos:** crear la **API REST**, es decir, las "direcciones" a las que el frontend pide datos. Por ejemplo, `GET /api/clientes` devuelve los clientes y `POST /api/facturas` crea una factura.
- **Por qué lo proponemos:** con Node.js "a pelo" hay que programar a mano cosas básicas, como separar las rutas o leer los datos de una petición. Express las resuelve con muy poco código, es sencillo y ya lo hemos usado en otras prácticas del ciclo.

| Alternativa | ¿Por qué no? |
|---|---|
| Node.js sin framework | Mucho más código repetitivo para lo mismo. |
| **NestJS** | Muy completo, pero más complejo (usa TypeScript y una arquitectura más rígida). Excesivo para este proyecto. |
| **Fastify** | Algo más rápido, pero con menos documentación y ejemplos que Express. |

### 2.6 PostgreSQL 🔜

- **Qué es:** un **sistema gestor de bases de datos relacional** (SQL), de código abierto.
- **Para qué lo usaremos:** guardar todos los datos del ERP: usuarios, clientes, productos, stock, ventas y facturas.
- **Por qué:**
  - **Robusto:** garantiza que los datos no queden a medias (transacciones **ACID**). Es clave en un ERP: si se crea una factura y se descuenta el stock, se tienen que hacer las dos cosas o ninguna.
  - **Gratuito y de código abierto**, sin coste de licencia.
  - **Adecuado para relaciones complejas** entre tablas: una factura pertenece a un cliente, tiene varias líneas, y cada línea es un producto con su stock.

| Alternativa | ¿Por qué no? |
|---|---|
| **MySQL** | También es buena opción, pero PostgreSQL cumple el estándar SQL más estrictamente y tiene tipos de datos más avanzados (por ejemplo, JSON). |
| **MongoDB** (NoSQL) | Guarda "documentos" sueltos, sin relaciones fijas. Un ERP es muy relacional (cliente → factura → productos), así que encaja peor. |
| **SQLite** | Muy simple, pero pensado para un solo usuario. No sirve para una aplicación en la nube con muchos usuarios a la vez. |

### 2.7 Librería `pg` (node-postgres) 💡 (propuesta)

- **Qué es:** la librería oficial de la comunidad para **conectar Node.js con PostgreSQL**.
- **Para qué la usaríamos:** lanzar las consultas SQL desde el backend.
- **Por qué la proponemos:** es ligera y obliga a escribir el **SQL a mano**, lo que nos ayuda a entender bien la base de datos. Además permite **consultas parametrizadas**, que evitan ataques de **inyección SQL**.

| Alternativa | ¿Por qué no? |
|---|---|
| **ORM** (Prisma, Sequelize) | Generan el SQL automáticamente. Son cómodos, pero añaden otra capa que aprender y esconden lo que pasa en la base de datos. |

### 2.8 Librerías complementarias 💡 (propuesta)

| Librería | Para qué |
|---|---|
| `bcrypt` | Guardar las contraseñas **cifradas** (con *hash*), nunca en texto plano. |
| `jsonwebtoken` | Mantener la sesión del usuario después de iniciar sesión (tokens **JWT**). |
| `dotenv` | Guardar datos sensibles (contraseña de la base de datos, claves) en un archivo `.env` que **no se sube a GitHub**. |
| `nodemon` (solo desarrollo) | Reiniciar el servidor automáticamente al guardar cambios. |

---

## 3. Compatibilidad e integración

| Integración | ¿Cómo encajan? |
|---|---|
| **Sass → CSS → HTML** | Sass se compila en desarrollo y genera `main.css`. El navegador solo recibe CSS normal, así que **Sass no afecta a la compatibilidad**. |
| **Frontend ↔ Backend** | Se comunican por **HTTP** y en formato **JSON**. JSON es nativo de JavaScript, así que tanto el navegador como Node.js lo leen sin conversiones. |
| **Mismo lenguaje en todo el proyecto** | Frontend y backend usan **JavaScript**: se pueden compartir conocimientos, validaciones y formatos de datos. |
| **Node.js ↔ Express** | Express 5 necesita **Node.js 18 o superior**. Las versiones recomendadas (apartado 7) lo cumplen. |
| **Node.js ↔ PostgreSQL** | La librería `pg` está pensada justo para esto y funciona con todas las versiones actuales de PostgreSQL. |
| **Navegadores** | Usamos CSS Grid, Flexbox, variables CSS y JavaScript moderno (ES6+). Funcionan en **todos los navegadores actuales**: Chrome, Edge, Firefox y Safari, en ordenador y en móvil. No hay soporte para Internet Explorer, que Microsoft retiró en 2022. |
| **Diseño responsive** | Las *media queries* adaptan la interfaz a pantallas de 1100 px y 768 px, así que se puede usar desde el móvil. |

---

## 4. Curva de aprendizaje y madurez

- **Curva de aprendizaje:** lo difícil que es aprender a usar la tecnología.
- **Madurez:** cuánto tiempo lleva existiendo y lo estable y probada que está.

| Tecnología | Existe desde | Curva de aprendizaje | Madurez | Comentario |
|---|:---:|:---:|:---:|---|
| HTML5 / CSS3 | 1990s (HTML5: 2014) | 🟢 Baja | 🟢 Muy alta | Estándares de la web. Vistos en clase. |
| JavaScript | 1995 | 🟡 Media | 🟢 Muy alta | Lo más complejo es la programación asíncrona (`fetch`, promesas). |
| Sass | 2006 | 🟢 Baja | 🟢 Muy alta | Si sabes CSS, Sass se aprende en pocos días. |
| Node.js | 2009 | 🟡 Media | 🟢 Muy alta | Mismo lenguaje que el frontend. Lo usan empresas como Netflix o PayPal. |
| Express | 2010 | 🟢 Baja | 🟢 Muy alta | El framework más usado de Node.js, con muchísima documentación. |
| PostgreSQL | 1996 | 🟡 Media | 🟢 Muy alta | Más de 35 años de desarrollo. Hay que saber SQL y diseñar bien las tablas. |
| Docker | 2013 | 🔴 Media-alta | 🟢 Alta | Es lo más nuevo para el equipo, pero lo hemos trabajado en Despliegue de Aplicaciones Web. |

**Conclusión:** todas las tecnologías son **maduras y muy usadas**, con mucha documentación y comunidad. La mayoría ya las conoce el equipo por los módulos del ciclo, así que la curva de aprendizaje es asumible.

---

## 5. Entornos de desarrollo, ejecución y despliegue

### 5.1 Desarrollo (programar en el ordenador)

| Necesario | Para qué |
|---|---|
| **Visual Studio Code** | Editor de código. |
| Extensión **Live Sass Compiler** | Compilar Sass a CSS al guardar. |
| Extensión **Live Server** | Ver el frontend en el navegador mientras se programa. |
| **Node.js + npm** | Ejecutar el backend e instalar librerías. |
| **PostgreSQL** (o en Docker) | Base de datos local para pruebas. |
| **Git + GitHub** | Control de versiones y trabajo en equipo. |
| **Navegador moderno** (Edge o Chrome) | Probar la web y usar DevTools y Lighthouse. |

### 5.2 Ejecución (lo que necesita la aplicación para funcionar)

- **Frontend:** solo un **navegador moderno**. No hay que instalar nada.
- **Backend:** un servidor con **Node.js** instalado.
- **Base de datos:** un servidor **PostgreSQL**.

### 5.3 Despliegue 💡 (propuesta)

Proponemos **Docker + Nginx**, siguiendo lo trabajado en el módulo de Despliegue:

| Contenedor | Contenido |
|---|---|
| `nginx` | Sirve el frontend (HTML, CSS y JS) y redirige las peticiones `/api` al backend. |
| `api` | El backend con Node.js y Express. |
| `db` | La base de datos PostgreSQL, con un volumen para que los datos no se pierdan. |

- **Por qué Docker:** cada parte va en su "caja" con su versión exacta. Así funciona igual en el ordenador de cada miembro del equipo que en el servidor final, y se acaba el "en mi ordenador sí funciona".
- **Alternativa:** servicios en la nube con plan gratuito (por ejemplo, Render o Railway), que despliegan directamente desde GitHub. Son más fáciles, pero dan menos control y tienen límites de uso.

---

## 6. Licencias

Una **licencia** dice qué se puede hacer con un software (usarlo, modificarlo, venderlo…).

| Tecnología | Licencia | ¿Restricciones para Netherwave? |
|---|---|---|
| HTML, CSS, JavaScript | Estándares abiertos (W3C / WHATWG / ECMA) | ✅ Ninguna |
| Sass | MIT | ✅ Ninguna |
| Node.js | MIT | ✅ Ninguna |
| Express | MIT | ✅ Ninguna |
| `pg`, `bcrypt`, `jsonwebtoken`, `nodemon` | MIT | ✅ Ninguna |
| `dotenv` | BSD-2-Clause | ✅ Ninguna |
| PostgreSQL | PostgreSQL License (similar a MIT/BSD) | ✅ Ninguna |
| Nginx | BSD-2-Clause | ✅ Ninguna |
| Docker Engine | Apache 2.0 | ✅ Ninguna |
| Docker Desktop | Licencia propia de Docker | ⚠️ Gratis para estudiantes y empresas pequeñas, pero **de pago para empresas grandes** (más de 250 empleados o más de 10 M$ de facturación). |
| Visual Studio Code | Licencia propia de Microsoft (gratuita) | ✅ Gratis, también para uso comercial |
| Git | GPL v2 | ✅ Ninguna (solo la usamos como herramienta, no la distribuimos) |
| Figma | Propietaria | ⚠️ Plan gratuito para educación; en una empresa podría ser de pago. |

**¿Qué significan?**
- **MIT, BSD y Apache 2.0** son licencias **permisivas**: se puede usar el software gratis, incluso en un producto comercial, solo hay que mantener el aviso de copyright.
- **GPL** obliga a publicar el código si modificas y distribuyes ese software. A nosotros no nos afecta porque solo usamos Git, no lo modificamos ni lo vendemos.

**Conclusión:** todo el stack es **gratuito y de código abierto** con licencias permisivas. Netherwave se podría vender como producto a pymes **sin pagar licencias**. Lo único a vigilar es Docker Desktop si la empresa creciera.

---

## 7. Versiones recomendadas

Para que el proyecto sea **estable**, todo el equipo debe usar las mismas versiones. Se eligen versiones **LTS** (*Long Term Support*, soporte a largo plazo): reciben parches de seguridad durante años y no cambian de forma brusca.

| Tecnología | Versión recomendada | Motivo |
|---|---|---|
| **Node.js** | **26 LTS** | Pasa a LTS el 28/10/2026 y tiene soporte hasta abril de 2029. (Node.js 24 LTS también es válido, con soporte hasta abril de 2028.) |
| **PostgreSQL** | **18** | Última versión estable. La 19 sale el 19/11/2026, pero conviene esperar a que madure antes de usarla. |
| **Express** | **5.x** (5.3.0) | Versión actual, con mejoras de seguridad. Requiere Node.js 18 o superior. |
| **Sass** (Dart Sass) | **1.x** (1.106.1) | Versión actual en npm. Live Sass Compiler trae su propia versión de Sass integrada. |
| `pg` | 8.x (8.23.1) | Versión estable actual. |
| `bcrypt` | 6.x (6.0.0) | Versión estable actual. |
| `jsonwebtoken` | 9.x (9.0.3) | Versión estable actual. |
| `dotenv` | 18.x (18.0.9) | Versión estable actual. |
| Visual Studio Code | Última estable | Se actualiza solo cada mes. |
| Nginx | Rama *stable* | La rama estable recibe solo correcciones, sin cambios bruscos. |
| Navegadores | Últimas versiones de Edge, Chrome, Firefox y Safari | Se actualizan automáticamente. |

> **¿Cómo se garantiza que todos usan las mismas versiones?** En Node.js, el archivo `package.json` indica las versiones de cada librería y `package-lock.json` las fija exactamente. Con Docker, cada imagen indica su versión (por ejemplo, `node:26` o `postgres:18`).

*Versiones consultadas en npm y en las webs oficiales el 28 de octubre de 2026.*

---

## 8. Herramientas de trabajo

| Herramienta | Para qué |
|---|---|
| **Visual Studio Code** | Editor de código (con Live Sass Compiler y Live Server). |
| **Git + GitHub** | Control de versiones y repositorio compartido del grupo. |
| **GitHub Projects / Issues** | Organizar y repartir tareas entre los 4 integrantes. |
| **Figma** | Diseñar las pantallas antes de programarlas. |
| **IA** (Claude, ChatGPT) | Apoyo en la maquetación y en la revisión del código. |
| **Edge / Chrome DevTools + Lighthouse** | Depurar y auditar la calidad (ver `validacion-y-calidad.md`). |
| **Validador CSS del W3C** | Validar el CSS (ver `validacion-y-calidad.md`). |

---

## 9. Resumen

| Pregunta | Respuesta |
|---|---|
| **¿Qué tecnologías?** | HTML5, CSS3 + Sass y JavaScript en el frontend; Node.js + Express en el backend; PostgreSQL como base de datos; Docker + Nginx para desplegar. |
| **¿Para qué?** | Frontend: la interfaz. Backend: la lógica del ERP y la API. Base de datos: guardar clientes, productos, stock y facturas. Docker: desplegar todo igual en cualquier máquina. |
| **¿Por qué?** | Todas son maduras, gratuitas y de código abierto. Usamos el mismo lenguaje (JavaScript) en todo el proyecto y PostgreSQL es ideal para datos relacionados. Además, el equipo ya conoce la mayoría por los módulos del ciclo. |
| **¿Cómo se integran?** | El navegador pide datos al backend por HTTP en formato JSON, y el backend los consulta en PostgreSQL con la librería `pg`. |
| **¿Qué hace falta?** | Para desarrollar: VS Code, Node.js, PostgreSQL y Git. Para usarla: solo un navegador. Para desplegar: un servidor con Docker. |


# Validación y calidad técnica — Netherwave ERP

En este documento se comprueba que la interfaz de **Netherwave** cumple los requisitos técnicos y de calidad. Para ello se han hecho dos pruebas:

1. **Validación del CSS** con el validador oficial del W3C.
2. **Auditoría de calidad y rendimiento** con Lighthouse, en las 6 páginas y en ordenador y móvil.

Al final se recogen las **tecnologías y herramientas** utilizadas en el proyecto.

---

## 1. Validación del CSS (W3C)

### ¿Qué es y para qué sirve?

El **W3C** es el organismo que crea los estándares de la web. Su validador revisa que el CSS esté bien escrito según esos estándares, es decir, que no haya propiedades inventadas, valores incorrectos ni errores de sintaxis.

### ¿Cómo se ha hecho?

1. Se entró en <https://jigsaw.w3.org/css-validator/>, en la pestaña **"Validar por subida de archivo"**.
2. Se subió el archivo **`css/main.css`**.
3. En "Más opciones" se eligió el perfil **CSS nivel 3 + SVG** y **Avisos: Todos**.

> **¿Por qué `main.css` y no los `.scss`?** El navegador no entiende Sass. Live Sass Compiler convierte todos los `.scss` en un único `main.css`, y ese es el archivo que se carga en la web. Además, el validador no reconoce la sintaxis de Sass (`@use`, variables, anidamiento), así que solo tiene sentido validar el CSS compilado.

### Resultado

<img width="1847" height="365" alt="Image" src="https://github.com/user-attachments/assets/3046a2aa-86f2-497b-b78b-a51ea3834adb" />

| Errores | Advertencias |
|:---:|:---:|
| ✅ **0** | ⚠️ **4** |

El CSS **es válido**. Las advertencias no son errores, solo avisos:

<img width="1831" height="291" alt="Image" src="https://github.com/user-attachments/assets/b8299d3e-02a4-4d89-b973-838d04bf67aa" />

| Línea | Advertencia | ¿Qué significa? |
|:---:|---|---|
| 52 | `-webkit-font-smoothing` es una extensión de proveedor | Es un **prefijo de navegador**: una propiedad que solo entienden Chrome, Edge y Safari (suaviza el texto). No es estándar, pero no rompe nada. |
| 302 y 1515 | `-o-object-fit` es una extensión de proveedor | Prefijo antiguo de **Opera**. Lo añade el compilador por compatibilidad. Hoy ya no hace falta. |
| 1081 | Colores iguales para `background-color` y `border-color` | El botón activo de la paginación tiene el fondo y el borde del mismo azul. **Es intencionado**: así el borde no se ve y el botón mantiene el mismo tamaño que los demás. |

**Conclusión:** el CSS cumple el estándar del W3C, sin ningún error.

---

## 2. Auditoría con Lighthouse

### ¿Qué es y para qué sirve?

**Lighthouse** es una herramienta de Google integrada en el navegador que analiza una página y le pone una nota del 0 al 100 en cuatro categorías:

| Categoría | ¿Qué revisa? |
|---|---|
| **Performance** (Rendimiento) | Lo rápido que carga y se muestra la página. |
| **Accessibility** (Accesibilidad) | Que la pueda usar cualquier persona, también con problemas de visión o con lector de pantalla (contraste, etiquetas…). |
| **Best Practices** (Buenas prácticas) | Que no haya errores en la consola, código inseguro u obsoleto, etc. |
| **SEO** | Que los buscadores como Google entiendan bien la página. |

Las notas se leen así: 🟢 **90–100** bien · 🟠 **50–89** mejorable · 🔴 **0–49** mal.

### ¿Cómo se ha hecho?

1. Se abrió cada página con la extensión **Live Server** de VS Code (`http://127.0.0.1:5500/...`). Lighthouse necesita que la página se sirva desde un servidor, como en una web real, y no abierta con doble clic (`file://`).
2. Se abrió en una **ventana InPrivate** (incógnito) de **Microsoft Edge**, para que las extensiones del navegador no alterasen los resultados.
3. Se abrieron las herramientas de desarrollador y la pestaña **Lighthouse**.
4. Se analizó cada página **dos veces**: en modo **Desktop** (ordenador) y en modo **Mobile** (móvil).

| Configuración en ordenador | Configuración en móvil |
|:---:|:---:|
| 

<img width="960" height="537" alt="Image" src="https://github.com/user-attachments/assets/896b12d8-0a2e-4be7-97b6-a0adb64dd0c7" />

 | 

<img width="836" height="530" alt="Image" src="https://github.com/user-attachments/assets/2d9431c1-9b8d-4cd2-a2f8-cd09a7680427" />

 |

> **¿Por qué una auditoría por página?** Netherwave es una web **multipágina**: cada `.html` es un documento independiente con su propio contenido. Lighthouse solo analiza la página que está abierta, así que hay que pasarlo en cada una. Por ejemplo, `facturas.html` tiene una nota distinta a las demás.

### Resultados

| Página | Dispositivo | Performance | Accessibility | Best Practices | SEO |
|---|---|:---:|:---:|:---:|:---:|
| `inicioSesion.html` | 💻 Ordenador | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| | 📱 Móvil | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| `index.html` | 💻 Ordenador | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| | 📱 Móvil | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| `clientes.html` | 💻 Ordenador | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| | 📱 Móvil | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| `productos.html` | 💻 Ordenador | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| | 📱 Móvil | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| `facturas.html` | 💻 Ordenador | 🟢 100 | 🟠 **84** | 🟢 100 | 🟢 90 |
| | 📱 Móvil | 🟢 100 | 🟠 **84** | 🟢 100 | 🟢 90 |
| `configuracion.html` | 💻 Ordenador | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |
| | 📱 Móvil | 🟢 100 | 🟢 93 | 🟢 100 | 🟢 90 |

**Resumen:** 100 en rendimiento y buenas prácticas en todas las páginas, 90 en SEO y 93 en accesibilidad, salvo `facturas.html` con 84.

#### Capturas de cada página

<details>
<summary>💻 Ordenador (pulsa para ver las 6 capturas)</summary>

**inicioSesion.html**

<img width="812" height="735" alt="Image" src="https://github.com/user-attachments/assets/9d59e7ac-ce2c-45fa-9541-ff199df38c4d" />

**index.html**

<img width="951" height="777" alt="Image" src="https://github.com/user-attachments/assets/79389675-0c34-4647-b2e5-fac732ba1820" />

**clientes.html**

<img width="812" height="730" alt="Image" src="https://github.com/user-attachments/assets/2bd7a16c-3ad3-492d-84f5-57a3a9b5131d" />

**productos.html**

<img width="815" height="712" alt="Image" src="https://github.com/user-attachments/assets/cbc03c1e-2ce5-4f1f-abb0-87655a616fb1" />

**facturas.html**

<img width="812" height="722" alt="Image" src="https://github.com/user-attachments/assets/2903d776-9f38-4bf9-ab87-1a4a969023b2" />

**configuracion.html**

<img width="801" height="735" alt="Image" src="https://github.com/user-attachments/assets/988ce8b2-8951-46ca-85bd-892edafa1482" />

</details>

<details>
<summary>📱 Móvil (pulsa para ver las 6 capturas)</summary>

**inicioSesion.html**

<img width="806" height="737" alt="Image" src="https://github.com/user-attachments/assets/365c51a4-a989-4598-af95-bc465079e961" />

**index.html**

<img width="812" height="737" alt="Image" src="https://github.com/user-attachments/assets/2ee42717-c555-4bdf-a757-507e7c40fdde" />

**clientes.html**

<img width="822" height="710" alt="Image" src="https://github.com/user-attachments/assets/a968eb80-3248-4579-9dbb-6ee4a8aed0ac" />

**productos.html**

<img width="817" height="742" alt="Image" src="https://github.com/user-attachments/assets/83cbaebf-3bb6-4f2e-94ab-79c11c1c4bb3" />

**facturas.html**

<img width="807" height="737" alt="Image" src="https://github.com/user-attachments/assets/cc7edf11-f6aa-4884-b3fd-886aa242478b" />

**configuracion.html**

<img width="812" height="727" alt="Image" src="https://github.com/user-attachments/assets/c8d9ac2a-54f1-4db4-8db7-84a861002f09" />

</details>

### Rendimiento: tiempos de carga

Lighthouse calcula la nota de rendimiento con estas métricas:

| Métrica | ¿Qué mide? | 💻 Ordenador | 📱 Móvil | Para ser "bueno" |
|---|---|:---:|:---:|:---:|
| **FCP** (*First Contentful Paint*) | Cuándo aparece lo primero en pantalla | 0,3 s | 1,0 s | menos de 1,8 s |
| **LCP** (*Largest Contentful Paint*) | Cuándo aparece el elemento más grande | 0,3 s | 1,0 s | menos de 2,5 s |
| **TBT** (*Total Blocking Time*) | Tiempo en que la página no responde a clics | 0 ms | 0 ms | menos de 200 ms |
| **CLS** (*Cumulative Layout Shift*) | Si el contenido "salta" mientras carga | 0 | 0 | menos de 0,1 |
| **SI** (*Speed Index*) | Lo rápido que se ve la página completa | 0,3 s | 1,0 s | menos de 3,4 s |

| 💻 Ordenador (`index.html`) | 📱 Móvil (`clientes.html`) |
|:---:|:---:|
| 

<img width="942" height="622" alt="Image" src="https://github.com/user-attachments/assets/9cc242c4-d657-47bc-be2d-43df79db86e0" />

 | 

<img width="817" height="670" alt="Image" src="https://github.com/user-attachments/assets/3bb1261c-c1c4-40f0-bcc6-ccd024c8f69e" />

 |

> **¿Por qué en móvil la nota es la misma pero los tiempos suben?** En modo móvil, Lighthouse simula un teléfono más lento y una conexión 4G lenta. Por eso la página tarda 1 segundo en lugar de 0,3. Aun así sigue muy por debajo de los límites, porque Netherwave es muy ligera: no usa frameworks, ni imágenes, ni fuentes externas, solo un CSS y un JS pequeños.
>
> Las demás categorías (Accesibilidad, Buenas prácticas y SEO) revisan el **código**, que es igual en móvil y ordenador. Por eso salen las mismas notas.

### Problemas encontrados y cómo solucionarlos

#### ❌ 1. Contraste de color insuficiente (Accesibilidad, todas las páginas)

<img width="941" height="661" alt="Image" src="https://github.com/user-attachments/assets/5119fb87-d8f7-4c8c-885b-80cd5ffac339" />

- **Qué pasa:** algunos textos grises son difíciles de leer sobre el fondo claro.
- **Por qué:** casi todos usan el mismo color, el gris `#8a94a6`, en subtítulos, etiquetas, cabeceras de tabla… Su contraste es de unos **3:1**, y la norma de accesibilidad WCAG pide como mínimo **4,5:1**. Lighthouse lista muchos elementos, pero el problema es uno solo: ese color. También afecta a algunos *badges* de estado (Cobrada, Pendiente…).
- **Solución:** oscurecer ese gris en la variable de Sass, por ejemplo a `#5b6475`. Al cambiarlo en un solo sitio se arregla en toda la web.

<details>
<summary>Ver el mismo aviso en clientes.html (móvil)</summary>

<img width="802" height="702" alt="Image" src="https://github.com/user-attachments/assets/f0a6960c-469c-48a1-9bc0-4368853f77d3" />

</details>

#### ❌ 2. Casillas sin etiqueta (Accesibilidad, solo `facturas.html`)

- **Qué pasa:** las casillas (*checkbox*) de la tabla de facturas no tienen texto asociado.
- **Por qué importa:** una persona que usa lector de pantalla oye "casilla" pero no sabe qué selecciona. Por eso esta página baja a **84**.
- **Solución:** añadir un `aria-label` a cada casilla, por ejemplo:
  ```html
  <input type="checkbox" aria-label="Seleccionar factura #F-2024-00124">
  ```

#### ❌ 3. Falta la *meta description* (SEO, todas las páginas)

<img width="936" height="510" alt="Image" src="https://github.com/user-attachments/assets/f8ac96dc-c5a2-4507-9ea7-62ef1834b2be" />

- **Qué pasa:** ninguna página tiene una descripción para los buscadores.
- **Por qué importa:** es el texto que Google muestra debajo del título en los resultados de búsqueda.
- **Solución:** añadir en el `<head>` de cada página:
  ```html
  <meta name="description" content="Netherwave ERP: gestión de clientes, productos y facturas para pymes.">
  ```

**Conclusión:** la web es muy rápida (100 en rendimiento) y no tiene errores de buenas prácticas. Los fallos están en accesibilidad y SEO, y se arreglan con cambios pequeños: un color, unos `aria-label` y una etiqueta `<meta>`.

---

## 3. Tecnologías y herramientas utilizadas

| Tipo | Herramienta | ¿Para qué se ha usado? |
|---|---|---|
| **IDE** | Visual Studio Code | Escribir todo el código (HTML, SCSS y JS). |
| | Extensión **Live Sass Compiler** | Compilar los `.scss` a `main.css` automáticamente al guardar. |
| | Extensión **Live Server** | Abrir la web en un servidor local que se recarga al guardar. |
| **Control de versiones** | **Git** | Guardar el historial de cambios del código. |
| | **GitHub** | Repositorio compartido del grupo, con el código y la documentación. |
| | **GitHub Projects / Issues** | Organizar y repartir las tareas entre los 4 integrantes. |
| **Lenguajes** | **HTML5** | Estructura de las 6 páginas, con etiquetas semánticas (`<aside>`, `<nav>`, `<main>`, `<header>`, `<section>`), formularios y tablas. |
| | **CSS3** | Diseño: **Grid** y **Flexbox** para colocar los elementos, y *media queries* para que se adapte al móvil. |
| | **JavaScript** | Interacción: mostrar u ocultar la contraseña, abrir el modal de clientes, el desplegable de fechas y guardar el nombre del usuario con `localStorage`. |
| **Preprocesador** | **Sass (SCSS)** | Escribir el CSS organizado en archivos parciales (`base`, `layout`, `components`, `pages`) unidos con `@use` en `main.scss`. Las clases siguen la metodología **BEM** (`.btn--primary`, `.sidebar__link`…). |
| **Frameworks y librerías** | **Ninguno** | Todo está hecho a mano, sin Bootstrap, React ni similares. Por eso la web es tan ligera y saca 100 en rendimiento. |
| **Otras** | **Figma** | Diseñar las pantallas antes de programarlas. |
| | **IA** (Claude, ChatGPT) | Apoyo en la maquetación y en la revisión del código. |
| | **Microsoft Edge + DevTools** | Probar la web y ejecutar Lighthouse. |
| | **Validador CSS del W3C** | Validar el CSS. |
| | **Lighthouse** | Auditar calidad y rendimiento. |

---

## 4. Conclusión

| Requisito | Resultado |
|---|---|
| CSS válido (W3C) | ✅ 0 errores |
| Rendimiento | ✅ 100 en todas las páginas, en ordenador y móvil |
| Buenas prácticas | ✅ 100 en todas las páginas |
| SEO | ✅ 90 (falta la *meta description*) |
| Accesibilidad | ⚠️ 93 en 5 páginas y 84 en `facturas.html` (contraste y casillas sin etiqueta) |

El proyecto cumple los requisitos técnicos. Los puntos a mejorar están identificados y tienen una solución sencilla.


# Cronograma de ejecución 

**Periodo del Sprint:** 9 de octubre – 29 de octubre

---

## 1. Planificación e investigación inicial

Durante el periodo comprendido entre el **9 y el 21 de octubre**, el equipo realizó la planificación inicial del Sprint.

En esta fase se llevaron a cabo las siguientes actividades:

- Planificación y organización del trabajo.
- División de las tareas entre los integrantes del equipo.
- Definición de lo que debía realizarse en cada tarea.
- Investigación de métodos, herramientas y formas de implementar cada apartado.
- Búsqueda de posibles soluciones y alternativas.
- Puesta en común de la información obtenida para establecer la forma de trabajo.

Esta fase permitió establecer una base común antes de comenzar con la implementación de las tareas técnicas.

---

## 2. Desarrollo de las tareas

### 2.1. BEM + planificación de parciales

**Fecha:** 22 – 26 de octubre  
**Tiempo estimado:** 5 horas  
**Estado:** Completada

Se estudió y aplicó la metodología **BEM (Block, Element, Modifier)** con el objetivo de organizar el código de forma más clara, modular y fácil de mantener.

Se trabajó en:

- Identificación de bloques.
- Definición de elementos.
- Uso de modificadores.
- Organización de las clases siguiendo la metodología BEM.
- Planificación de los parciales relacionados con la estructura y organización del proyecto.

El uso de BEM permitió establecer una estructura más coherente para las clases utilizadas en HTML y CSS.

---

### 2.2. SASS / SCSS

**Fecha:** 22 – 27 de octubre  
**Tiempo estimado:** 7 horas  
**Estado:** Completada

Se investigó y aplicó el uso de **SASS/SCSS** como preprocesador y lenguaje de extensión de CSS.

El objetivo fue conseguir estilos más organizados, limpios y fáciles de mantener.

Se trabajó principalmente con:

- Variables.
- Anidamiento de selectores.
- Mixins.
- Organización modular de los estilos.
- Reutilización de código.
- Estructuración de los archivos SCSS.

La utilización de SASS/SCSS permitió mejorar la organización del código CSS y facilitar su mantenimiento.

---

### 2.3. Diseño de etiquetas, clases, pseudoclases y pseudoelementos

**Fecha:** 24 – 26 de octubre  
**Tiempo estimado:** 5 horas  
**Estado:** Completada

Se realizó el diseño y organización de los diferentes elementos utilizados en HTML y CSS.

Se trabajó con:

- Etiquetas HTML.
- Clases.
- Pseudoclases.
- Pseudoelementos.
- Estructuración de los estilos.
- Organización de los elementos para facilitar su mantenimiento.

Esta tarea permitió establecer una estructura adecuada para posteriormente aplicar BEM y los estilos desarrollados mediante SASS/SCSS.

---

### 2.4. Verificación y tecnologías / herramientas y test de verificación

**Fecha:** 22 – 28 de octubre  
**Tiempo estimado:** 3 horas  
**Estado:** Completada

Se analizaron diferentes herramientas y métodos para comprobar el correcto funcionamiento del proyecto.

Se realizaron tareas de:

- Verificación del código.
- Comprobación del funcionamiento de los estilos.
- Revisión de la estructura HTML y CSS.
- Comprobación de compatibilidad.
- Medición y documentación de los resultados.
- Detección de posibles errores.

---

### 2.5. Uso de tecnologías y frameworks

**Fecha:** 22 – 28 de octubre  
**Tiempo estimado:** 3 horas  
**Estado:** Completada

Se investigaron las tecnologías y frameworks que podían utilizarse durante el desarrollo del proyecto.

Se analizaron sus características y su utilidad para:

- Mejorar la estructura del proyecto.
- Facilitar el desarrollo.
- Optimizar el código.
- Mantener una organización adecuada.
- Favorecer la reutilización de componentes y estilos.

---

## 3.  Pruebas, correcciones y validación final

**Fecha:** 28 – 29 de octubre  
**Estado:** Completada

Una vez finalizadas las tareas principales, se realizó una fase de revisión y validación general del proyecto.

Durante esta fase se comprobó:

- Que el proyecto funcionase correctamente.
- Que no existieran errores importantes.
- Corrección de los errores encontrados.
- Compatibilidad entre HTML y CSS.
- Correcta aplicación de BEM.
- Correcta utilización de SASS/SCSS.
- Funcionamiento adecuado de los estilos.
- Correcta realización de todas las tareas del Sprint.
- Revisión final del proyecto.

Esta fase permitió comprobar que los objetivos establecidos para el Sprint 2 se habían cumplido correctamente.

---

# 4. Resumen del cronograma

| Tarea | Fecha | Tiempo | Estado |
|---|---|---:|---|
| Planificación e investigación inicial | 09/10 – 21/10 | | ✅ Completada |
| BEM + planificación de parciales | 22/10 – 26/10 | 5 h | ✅ Completada |
| SASS / SCSS | 22/10 – 27/10 | 7 h | ✅ Completada |
| Verificación y test | 22/10 – 28/10 | 3 h | ✅ Completada |
| Uso de tecnologías y frameworks | 22/10 – 28/10 | 3 h | ✅ Completada |
| Diseño de etiquetas, clases, pseudoclases y pseudoelementos | 24/10 – 26/10 | 5 h | ✅ Completada |
| Pruebas, correcciones y validación final | 28/10 – 29/10 | 10 h | ✅ Completada |

**Total de horas técnicas registradas: 23 horas**

> El tiempo de planificación inicial y de validación final no se incluye en el total porque no se estableció un número concreto de horas para estas fases.

---

# 5. Diagrama de Gantt

| Tarea | 09-13 Oct | 14-21 Oct | 22 Oct | 23 Oct | 24 Oct | 25 Oct | 26 Oct | 27 Oct | 28 Oct | 29 Oct |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Planificación e investigación | 🟦 | 🟦 | | | | | | | | |
| BEM + planificación | | | 🟩 | 🟩 | 🟩 | 🟩 | 🟩 | | | |
| SASS / SCSS | | | 🟨 | 🟨 | 🟨 | 🟨 | 🟨 | 🟨 | | |
| Diseño de etiquetas y selectores | | | | | 🟪 | 🟪 | 🟪 | | | |
| Verificación y test | | | 🟧 | 🟧 | 🟧 | 🟧 | 🟧 | 🟧 | 🟧 | |
| Tecnologías y frameworks | | | 🟥 | 🟥 | 🟥 | 🟥 | 🟥 | 🟥 | 🟥 | |
| Pruebas y correcciones | | | | | | | | | 🔵 | 🔵 |
| Validación final | | | | | | | | | 🔵 | 🔵 |

### Leyenda

- 🟦 Planificación e investigación
- 🟩 BEM
- 🟨 SASS / SCSS
- 🟪 Diseño de etiquetas y selectores
- 🟧 Verificación y test
- 🟥 Tecnologías y frameworks
- 🔵 Pruebas y validación final

---

# 6. 🔗 Dependencias entre tareas

Las tareas se organizaron teniendo en cuenta las dependencias existentes entre ellas:

```text
Planificación e investigación
            │
            ▼
Diseño de etiquetas, clases,
pseudoclases y pseudoelementos
            │
            ▼
      BEM + planificación
            │
            ▼
        SASS / SCSS
            │
            ▼
Tecnologías y frameworks
            │
            ▼
   Verificación y pruebas
            │
            ▼
 Corrección de errores
            │
            ▼
     Validación final

```
