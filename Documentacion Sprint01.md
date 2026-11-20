# Coevaluación

**Integrantes del equipo:**

| Integrante | Calificación |
| :--- | :---: |
| Marcos Martínez Cossío | 100% |
| Jose Luis Contreras Brazo | 100% |
| Marco López Alonso | 100% |
| David Delgado Alonso | 100% |

# Presentación del Proyecto

En esta sección encontrarás la presentación oficial del proyecto, diseñada en **Canva**.

## Acceso a la presentación

Puedes visualizar la presentación completa en el siguiente enlace:

Sprint 1: **👉 **[Ver presentación en Canva](https://www.canva.com/design/DAHXJwUkXp8/NI5Rr1iy9iiwiaLDN5uvmQ/edit)****

# Plan de diseño de la interfaz

## 1. Análisis inicial

### 1.1. Identificación del público objetivo

Nuestro ERP está pensado las pymes, sobre todo las más pequeñas como son las tiendas, talleres, pequeños negocios o empresas de servicios con pocos empleados. Dentro de estas empresas hay varios tipos de usuario:

- **El dueño o gerente.** Es quien toma las decisiones. Quiere ver rápido cómo va el negocio ya sea ventas, cobros pendientes, stock. Y muchas veces lo consulta desde el móvil.
- **El personal de administración.** Es quien más va a usar la aplicación en el día a día, hace presupuestos y facturas, da de alta clientes y controla los cobros.
- **El empleado de almacén.** Solo necesita ver y actualizar el inventario ya sea de entradas, salidas y productos que se están acabando.

En general, son personas que no saben de informática, no tienen tiempo para aprender un programa que sea dificil y hasta ahora se han apañado con Excel, Word, una libreta o WhatsApp. Su edad y experiencia con la tecnología es muy variada, así que la interfaz tiene que ser fácil para cualquiera.

### 1.2. Objetivos principales de la interfaz

Lo primero que tuvimos en cuenta para diseñar la interfaz es que la iba a usar gente que no sabe de informática. El dueño de una tienda o de un taller no tiene tiempo de aprender un programa difícil, así que lo principal era que fuera fácil de usar desde el primer día.

Por eso usamos palabras normales, como *clientes*, *facturas* o *productos*, y pusimos lo que más se usa siempre a mano. La idea es que nadie tenga que ponerse a buscar dónde está cada cosa, sino facilitar y agilizar el trabajo, que esa es la intención.

También queríamos que fuera rápido. Si alguien tiene que hacer diez facturas al día, no puede tardar cinco minutos en cada una. Por eso muchos campos se rellenan solos, como la fecha o el IVA, y un presupuesto se puede pasar a factura sin volver a escribirlo todo.

Otra cosa importante era que al entrar se viera enseguida cómo va el negocio. Por eso la pantalla de inicio enseña lo básico:

- Lo que se ha vendido este mes.
- Lo que falta por cobrar y las facturas pendientes.
- Los productos que se están acabando.
- La última actividad.
- Los clientes activos.

Intentamos que toda la aplicación funcione igual. Los listados, los buscadores y los botones están siempre en el mismo sitio, así que si aprendes a usar una parte, ya sabes usar las demás.

También quisimos que fuera difícil equivocarse. Si metes un dato mal, como un NIF incorrecto, la aplicación te avisa en el momento, y antes de borrar algo te pregunta si estás seguro, para evitar que se hagan cosas que el cliente no quiere.

Además, se puede usar desde el móvil o la tablet, no solo desde el ordenador, para que el dueño pueda mirar cómo va todo aunque esté fuera, o por si tiene alguna urgencia y no tiene el ordenador a mano.

Por último, cada usuario ve solo lo que le hace falta. El administrador puede verlo todo, pero un empleado del almacén solo ve la parte del inventario. Así no se lía con cosas que no le tocan y los datos están más protegidos: cada uno tiene su rol dentro del ERP.

### 1.3. Benchmarking: referencias de 2 sitios similares

Antes de ponernos a diseñar, miramos cómo lo hacen otros programas de gestión que ya existen, para coger ideas y ver qué podíamos hacer mejor.

#### Holded

Holded es un programa de gestión en la nube, español, que usan muchos autónomos y pymes. Tiene facturación, contabilidad, inventario, clientes y más cosas.

| Lo que nos gusta | Lo que mejoraríamos |
|---|---|
| El diseño es moderno y limpio. | Tiene tantas opciones que al principio agobia. |
| El menú lateral es claro, con iconos y texto. | Algunas cosas importantes están escondidas en submenús. |
| El panel de inicio tiene gráficas y resúmenes. | Para una empresa muy pequeña sobran muchas funciones. |

**Qué cogemos:** el menú lateral fijo y el panel de inicio con tarjetas de resumen.

#### Odoo

Odoo es un ERP muy conocido, de código abierto y por módulos, cada empresa instala las partes que necesita, como ventas, inventario o facturación.

| Lo que nos gusta | Lo que mejoraríamos |
|---|---|
| Todos los módulos tienen el mismo diseño. | Para configurarlo bien hace falta saber de informática. |
| Los listados tienen buscador y filtros. | Usa muchas palabras técnicas. |
| Se puede pasar de presupuesto a factura. | Muchas funciones útiles son de pago. |

**Qué cogemos:** que todo funcione igual en toda la aplicación, los listados con buscador y filtros, y pasar de presupuesto a factura sin volver a escribirlo.

## 2. Plan de diseño de la interfaz

### 2.1. Definición de requerimientos funcionales y estéticos

## Requerimientos Funcionales (RF-UI)

| Código | Requisito | Criterio de Aceptación | Prioridad |
|--------|-----------|------------------------|-----------|
| RF-UI-01 | Menú lateral de navegación | El usuario puede acceder a cualquier módulo con un solo clic desde cualquier pantalla interior. | Alta |
| RF-UI-02 | Menú colapsable en móvil  | El menú se despliega como overlay al pulsar el icono hamburguesa y se cierra al seleccionar una opción. | Alta |
| RF-UI-03 | Dashboard con KPIs | Se visualizan al menos 4 tarjetas con datos actualizados al cargar la página. | Alta |
| RF-UI-04 | Tablas de datos interactivas | La búsqueda devuelve resultados en menos de 300ms y la paginación muestra 10/25/50 registros por página. | Alta |
| RF-UI-05 | Formularios con validación visual | El usuario recibe feedback visual inmediato (bordes rojo/verde) al escribir, sin necesidad de enviar el formulario. | Alta |
| RF-UI-06 | Sistema de notificaciones  | La notificación aparece en menos de 200ms tras la acción y desaparece automáticamente a los 4 segundos. | Media |
| RF-UI-07 | Breadcrumbs  | El usuario puede volver a niveles superiores haciendo clic en cualquier elemento del breadcrumb. | Media |
| RF-UI-08 | Modales de confirmación | El modal muestra el nombre del elemento a eliminar y los botones "Cancelar" y "Confirmar". | Media |
| RF-UI-09 | Estados de carga | Las operaciones que tarden más de 300ms mostrarán un indicador de carga (spinner o skeleton). | Media |
| RF-UI-10 | Atajos de teclado | Los atajos funcionan en todas las vistas y no interfieren con la escritura en campos de texto. | Baja |

------------------------------------------------------------------------------------------------------------------------------------------------------

##  Requerimientos Estéticos (RE-UI)

| Código | Requisito | Criterio de Aceptación | Prioridad |
|--------|-----------|------------------------|-----------|
| RE-UI-01 | Paleta de colores corporativa | Todos los componentes del sistema usan exclusivamente los colores definidos en los design tokens. | Alta |
| RE-UI-02 | Tipografía sans-serif moderna  | El texto es legible en tamaños pequeños (12px) y cumple contraste WCAG AA. | Alta |
| RE-UI-03 | Escala tipográfica consistente | Todos los textos de la aplicación respetan la escala H1(30px), H2(24px), H3(18px), Body(14px), Small(12px). | Alta |
| RE-UI-04 | Sistema de espaciado basado en 8px | No existen espaciados "mágicos" fuera de la escala 4-8-16-24-32-48px. | Alta |
| RE-UI-05 | Bordes redondeados uniformes (6-8px) | La sensación visual es suave y moderna, sin esquinas agresivas. | Media |
| RE-UI-06 | Sistema de sombras (elevation) | Tarjetas planas (sm), dropdowns (md) y modales (lg) tienen sombras diferenciadas. | Media |
| RE-UI-07 | Iconografía coherente (Lucide/Heroicons) | Todos los iconos tienen el mismo grosor de trazo, estilo y tamaño relativo. | Media |
| RE-UI-08 | Jerarquía visual clara | El usuario identifica en menos de 1 segundo cuál es la acción principal de cada pantalla. | Media |
| RE-UI-09 | Colores semánticos reservados | No se usan colores semánticos (verde/rojo/ámbar) con fines decorativos. | Media |
| RE-UI-10 | Contraste accesible  | Validado mediante herramienta de accesibilidad (Lighthouse/WAVE). | Alta |

### 2.2. Elaboración de bocetos (wireframes)

#### Página de inicio
(https://github.com/marcosmartinez25-debug/Proyecto_Disenio_de_Interfaces_Web/blob/main/docs/ui-design/wireframes/login-wireframe.png)

#### Sección interior
(https://github.com/marcosmartinez25-debug/Proyecto_Disenio_de_Interfaces_Web/blob/main/docs/ui-design/wireframes/dashboard-wireframe.png)

### 2.3. Mockup y prototipo

Mockup (https://github.com/marcosmartinez25-debug/Proyecto_Disenio_de_Interfaces_Web/blob/main/docs/ui-design/MokupYPrototipo/mockup-netherwave.png)

Prototipo (https://stitch.google.com/preview/13931424284855847978?node-id=7904f0f3f3f04680a4f40df2df13459b)
### 2.4. Justificación de las decisiones de diseño

#### Colores

La paleta se basa en **azules corporativos** (`#2563EB` como color primario) por tres razones fundamentales:

### 2.1. Psicología del color
El azul transmite **confianza, profesionalidad y estabilidad**, valores esenciales para un software que maneja datos financieros y de negocio de una PYME. Estudios de psicología del color en entornos empresariales (Heller, 2004) respaldan esta elección.

### 2.2. Accesibilidad y contraste
El color primario `#2563EB` sobre fondo blanco `#FFFFFF` cumple un ratio de contraste de **4.6:1**, superando el mínimo exigido por las **directrices WCAG 2.1 nivel AA** (4.5:1 para texto normal). Esto garantiza la legibilidad para usuarios con dificultades visuales.

### 2.3. Reducción de fatiga visual
Los fondos gris muy claro (`#F3F4F6`) en lugar de blanco puro reducen la fatiga visual en sesiones de trabajo prolongadas, típicas de un ERP donde los usuarios pasan varias horas diarias frente a la pantalla.

### 2.4. Uso semántico del color
Los colores verde (`#22C55E`), rojo (`#EF4444`) y ámbar (`#F59E0B`) se reservan **exclusivamente para estados del sistema** (éxito, error, alerta), evitando usarlos de forma decorativa. Esto permite al usuario asociarlos inmediatamente a su significado funcional.


#### Tipografía

Hemos seleccionado la familia tipográfica **Inter** (alternativa: Roboto) por los siguientes motivos:

- **Diseño específico para interfaces:** Inter fue creada por Rasmus Andersson específicamente para pantallas de ordenador, optimizando la legibilidad en tamaños pequeños.
- **Variantes numéricas tabulares:** Incluye números de ancho fijo, ideales para mostrar cifras en dashboards y tablas financieras (alineación vertical perfecta).
- **Licencia abierta:** Distribuida bajo licencia OFL (Open Font License), sin costes ni restricciones de uso comercial.
- **Alto rendimiento:** Excelente renderizado en todos los sistemas operativos y navegadores modernos.

La escala tipográfica jerárquica (H1: 30px, H2: 24px, H3: 18px, Body: 14px, Small: 12px) garantiza una **jerarquía visual clara** que guía al usuario por el contenido.


#### Estructura

Hemos optado por una **arquitectura de shell con sidebar fijo + topbar**, patrón estándar en aplicaciones empresariales modernas (utilizado por referentes del sector como SAP, Odoo o Holded). Esta decisión se fundamenta en:

- **Navegación eficiente:** El usuario accede a cualquier módulo del ERP en un solo clic, sin perder el contexto de trabajo. Esto reduce la carga cognitiva y el número de interacciones necesarias.
- **Escalabilidad:** Permite añadir nuevos módulos al menú lateral sin necesidad de rediseñar la interfaz, facilitando el crecimiento futuro del producto.
- **Familiaridad:** Los usuarios de software empresarial ya conocen este patrón, lo que reduce drásticamente la curva de aprendizaje.
- **Separación de responsabilidades visuales:** El sidebar gestiona la navegación, el topbar las acciones contextuales (búsqueda, notificaciones, perfil) y el área central el contenido principal.

## 3. Cronograma de ejecución SPRINT 1

### 3.1. Fases del proyecto

**Fases del Proyecto: Desarrollo de Interfaz para ERP**

#### 1. Fase de Análisis

**Objetivo:** Definir los módulos, los roles de usuario y los requisitos del sistema.

**Tareas a realizar:**

- Identificar y listar los módulos principales del ERP (ej. inventario, ventas, contabilidad).
- Definir los tipos de usuarios y permisos (ej. Administrador, Empleado, Gestor).
- Realizar el benchmarking de otros software de gestión similares.

#### 2. Fase de Diseño

**Objetivo:** Plasmar visualmente la estructura, navegación y estética de las pantallas del ERP.

**Tareas a realizar:**

- Establecer los requerimientos estéticos y funcionales (colores mediante la psicología del color, el tipo de tipografía limpia para datos).
- Crear los bocetos o wireframes (panel principal/dashboard y tablas de gestión).
- Desarrollar el mockup y prototipo interactivo (en Stitch).

#### 3. Fase de Validación

**Objetivo:** Comprobar que la interfaz es intuitiva y eficiente para el flujo de trabajo del ERP.

**Tareas a realizar:**

- Realizar pruebas internas con el equipo simulando tareas reales del ERP.
- Verificar la legibilidad de las tablas de datos y la rapidez de acceso a los menús.
- Recopilar impresiones o posibles fallos de usabilidad.

#### 4. Fase de Ajustes

**Objetivo:** Aplicar las correcciones necesarias y cerrar la documentación final.

**Tareas a realizar:**

- Modificar los elementos del diseño que no hayan quedado claros en la validación.
- Pulir detalles finales de la interfaz.
- Consolidar los resultados junto con el presupuesto básico del proyecto.

### 3.2. Diagrama de Gantt SRINT 1

| Tarea del proyecto | Tiempo de tarea (Horas estimadas) |
| :--- | :---: |
| **1. Análisis inicial** | **6 días** |
| - Identificación del público objetivo | 3 días |
| - Objetivos principales de la interfaz | 2 días |
| - Benchmarking: referencias de 2 sitios similares | 1 día |
| **2. Plan de diseño de la interfaz** | **4 días** |
| - Definición de requerimientos funcionales y estéticos | 1 día |
| - Elaboración de bocetos (wireframes) | 1 día |
| - Mockup y Prototipo | 2 días |
| - Justificación de las decisiones de diseño | 6 días |
| **3. Cronograma de ejecución** | **3 días** |
| - Dividir el proyecto en fases (análisis, diseño, validación, ajustes) | 2 día |
| - Representar los tiempos estimados en tabla o diagrama | 1 días |
| **4. Presupuesto básico** | **6 días** |
| - Estimar costes de recursos humanos (horas de trabajo del equipo) | 2 días |
| - Herramientas o licencias necesarias | 2 días |
| - Otros gastos (pruebas de usuarios, imágenes, iconos, etc.) | 2 días |

## 4. Presupuesto básico

### 4.1. Recursos humanos

La fase de diseño de la interfaz requiere, sobre todo, tiempo y dedicación. Antes de que exista una pantalla funcional, es necesario comprender las necesidades de los usuarios, elaborar bocetos, definir la estructura de las distintas secciones y comprobar que la navegación resulte sencilla e intuitiva. Aunque pueda carecer una parte menos visible del proyecto, la verdad es que gran parte del trabajo se encuentra precisamente en esta etapa de planificación.

Teniendo en cuenta que Netherwave está pensado para pequeñas empresas con recursos limitados, se estima una dedicación aproximada de 40 horas de trabajo repartidas entre diferentes tareas de investigación, wireframes, diseño visual y prototipo. Tomando como referencia un coste medio de 15€ por hora, similar al de perfiles junior o prácticas profesionales, el coste total asociado a los recursos humanos seria de aproximadamente 550€.

Esta partida representa la mayor inversión del proyecto. Y es que, más allá de las herramientas utilizadas, crear una interfaz cómoda, clara y fácil de usar depende principalmente del tiempo invertido en pensar cómo interactuará el usuario con el sistema.

### 4.2. Herramientas y licencias

Uno de los puntos fuertes de Netherwave es que se apoya en herramientas accesibles y tecnologías de código abierto, lo que permite reducir considerablemente los costes iniciales. Para el diseño de la interfaz se utilizará Figma en su versión gratuita, mientras que GitHub servirá para almacenar y organizar el trabajo realizado durante el desarrollo.

Además, las tecnologías elegidas para construir el sistema, como Node.js y PostgreSQL, no requieren el pago de licencias. Esto supone una ventaja importante para una pequeña empresa, ya que evita asumir costes elevados desde el inicio y permite destinar los recursos disponibles a aspectos más relevantes del proyecto.

Por este motivo, los gastos relacionados con herramientas son mínimos. Únicamente se contempla la contratación de un pequeño servicio de alojamiento temporal para mostrar una versión de demostración del sistema, con un coste estimado de **20 €**.

### 4.3. Otros gastos

Además de los costes anteriores, resulta conveniente reservar una pequeña cantidad para cubrir necesidades complementarias que puedan surgir durante el desarrollo. Entre ellas se encuentran la realización de pruebas con usuarios potenciales, la impresión de algunos bocetos o documentos de apoyo y la posible adquisición de recursos gráficos específicos.

--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
