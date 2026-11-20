# 5.4.1. Justificación de las decisiones de diseño

## 1. Justificación de la estructura (Layout)

Se ha optado por una **arquitectura de shell con sidebar fijo + topbar**, patrón estándar en aplicaciones empresariales modernas (utilizado por referentes del sector como SAP, Odoo o Holded). Esta decisión se fundamenta en:

- **Navegación eficiente:** El usuario accede a cualquier módulo del ERP en un solo clic, sin perder el contexto de trabajo. Esto reduce la carga cognitiva y el número de interacciones necesarias.
- **Escalabilidad:** Permite añadir nuevos módulos al menú lateral sin necesidad de rediseñar la interfaz, facilitando el crecimiento futuro del producto.
- **Familiaridad:** Los usuarios de software empresarial ya conocen este patrón, lo que reduce drásticamente la curva de aprendizaje.
- **Separación de responsabilidades visuales:** El sidebar gestiona la navegación, el topbar las acciones contextuales (búsqueda, notificaciones, perfil) y el área central el contenido principal.

## 2. Justificación de la paleta de colores

La paleta se basa en **azules corporativos** (`#2563EB` como color primario) por tres razones fundamentales:

### 2.1. Psicología del color
El azul transmite **confianza, profesionalidad y estabilidad**, valores esenciales para un software que maneja datos financieros y de negocio de una PYME. Estudios de psicología del color en entornos empresariales (Heller, 2004) respaldan esta elección.

### 2.2. Accesibilidad y contraste
El color primario `#2563EB` sobre fondo blanco `#FFFFFF` cumple un ratio de contraste de **4.6:1**, superando el mínimo exigido por las **directrices WCAG 2.1 nivel AA** (4.5:1 para texto normal). Esto garantiza la legibilidad para usuarios con dificultades visuales.

### 2.3. Reducción de fatiga visual
Los fondos gris muy claro (`#F3F4F6`) en lugar de blanco puro reducen la fatiga visual en sesiones de trabajo prolongadas, típicas de un ERP donde los usuarios pasan varias horas diarias frente a la pantalla.

### 2.4. Uso semántico del color
Los colores verde (`#22C55E`), rojo (`#EF4444`) y ámbar (`#F59E0B`) se reservan **exclusivamente para estados del sistema** (éxito, error, alerta), evitando usarlos de forma decorativa. Esto permite al usuario asociarlos inmediatamente a su significado funcional.

## 3. Justificación de la tipografía

Se ha seleccionado la familia tipográfica **Inter** (alternativa: Roboto) por los siguientes motivos:

- **Diseño específico para interfaces:** Inter fue creada por Rasmus Andersson específicamente para pantallas de ordenador, optimizando la legibilidad en tamaños pequeños.
- **Variantes numéricas tabulares:** Incluye números de ancho fijo, ideales para mostrar cifras en dashboards y tablas financieras (alineación vertical perfecta).
- **Licencia abierta:** Distribuida bajo licencia OFL (Open Font License), sin costes ni restricciones de uso comercial.
- **Alto rendimiento:** Excelente renderizado en todos los sistemas operativos y navegadores modernos.

La escala tipográfica jerárquica (H1: 30px, H2: 24px, H3: 18px, Body: 14px, Small: 12px) garantiza una **jerarquía visual clara** que guía al usuario por el contenido.

## 4. Justificación del sistema de espaciado y sombras

### 4.1. Grid de 8px
Todos los márgenes, paddings y gaps siguen múltiplos de 8px (8, 16, 24, 32, 48). Este sistema, adoptado por Material Design y Apple HIG, proporciona:
- **Consistencia visual** en toda la aplicación.
- **Facilidad de mantenimiento** para el equipo de desarrollo.
- **Alineación perfecta** entre componentes.

### 4.2. Sistema de elevación (sombras)
Se definen tres niveles de sombra para jerarquizar las capas visuales:
- **Sombra suave (sm):** Tarjetas planas sobre el fondo.
- **Sombra media (md):** Dropdowns y menús desplegables.
- **Sombra pronunciada (lg):** Modales y diálogos críticos.

Esto crea una sensación de **profundidad y orden** sin recargar visualmente la interfaz.

## 5. Cumplimiento de principios de accesibilidad

El diseño cumple con las **WCAG 2.1 nivel AA** en los siguientes aspectos:
- Contraste texto/fondo ≥ 4.5:1 en todos los elementos.
- Navegación posible mediante teclado (orden de tabulación lógico).
- Textos redimensionables hasta 200% sin pérdida de funcionalidad.
- Uso de etiquetas semánticas y textos alternativos en elementos visuales.
- Indicadores visuales múltiples (no solo color) para estados importantes.

## 6. Referencias

[1] E. Heller, *Psychology of Color: How Colors Affect Feelings*. ECO, 2004.

[2] W3C, "Web Content Accessibility Guidelines (WCAG) 2.1", 2018. [Online]. Available: https://www.w3.org/TR/WCAG21/

[3] R. Andersson, "Inter Font Family", 2023. [Online]. Available: https://rsms.me/inter/

[4] Google, "Material Design Guidelines", 2023. [Online]. Available: https://material.io/design