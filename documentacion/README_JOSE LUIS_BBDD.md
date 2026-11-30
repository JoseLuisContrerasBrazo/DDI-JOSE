# ERP Netherwave — Memoria del trabajo realizado en la base de datos Oracle

**Alumno:** José Luis Contreras Brazo  
**Proyecto:** ERP Netherwave  
**Área de trabajo:** Base de datos, backend e integración de módulos  
**Motor de base de datos:** Oracle Database 26ai Free  
**Entorno:** Docker + Node.js + Express  
**Servicio Oracle:** `FREEPDB1`

---

## 1. Preparación del entorno de base de datos

- Preparación y puesta en marcha de Oracle Database 26ai Free mediante Docker.
- Configuración y comprobación del contenedor Oracle utilizado por Netherwave: `netherwave-oracle`.
- Trabajo con el servicio/PDB `FREEPDB1`.
- Comprobación de que Oracle se encuentra operativo.
- Acceso a la base de datos mediante SQL*Plus para consultar tablas y revisar el esquema.
- Configuración de la aplicación para conectarse a Oracle desde Node.js.
- Verificación de la conexión entre el backend y Oracle.

## 2. Diseño y creación del esquema de Netherwave

Se creó el esquema relacional de la base de datos para dar soporte a los módulos principales del ERP. Se prepararon las tablas, sus campos y las relaciones necesarias entre ellas.

### Tablas creadas

| Tabla | Uso dentro del ERP |
|---|---|
| `CATEGORIA_PRODUCTO` | Almacena las categorías de los productos. |
| `PRODUCTO` | Almacena los productos, referencias, descripción, precio, existencias, imagen, estado y categoría. |
| `CLIENTE` | Almacena los datos de los clientes, como razón social, CIF/NIF, email, teléfono, dirección, sector y estado. |
| `FACTURA` | Almacena los datos generales de las facturas, cliente, fechas, importes y estado. |
| `DETALLE_FACTURA` | Almacena las líneas de factura, productos, cantidades, precios, IVA y subtotales. |
| `PAGO` | Almacena los pagos asociados a las facturas. |
| `MOVIMIENTO_STOCK` | Registra movimientos relacionados con las existencias. |
| `USUARIO` | Almacena usuarios del ERP y sus datos de acceso. |
| `ROL` | Define los roles disponibles en el sistema. |
| `PERMISO` | Define los permisos de la aplicación. |
| `ROL_PERMISO` | Relaciona los roles con los permisos asignados. |
| `CONFIGURACION_EMPRESA` | Almacena la configuración de la empresa. |

### Relaciones e integridad referencial

Se definieron las claves primarias, claves foráneas y relaciones entre las entidades para mantener la integridad de la información. Entre las relaciones principales se encuentran:

- Categoría de producto → productos.
- Cliente → facturas.
- Factura → detalles de factura.
- Producto → detalles de factura.
- Factura → pagos.
- Usuarios → roles.
- Roles ↔ permisos mediante la tabla intermedia `ROL_PERMISO`.
- Relaciones correspondientes a los movimientos de stock.

También se incorporaron restricciones de integridad para los datos y validaciones de cantidades e importes en las líneas de factura.

## 3. Configuración de la conexión Oracle en Node.js

- Integración de Oracle con el backend Node.js mediante el paquete `oracledb`.
- Configuración centralizada de la conexión en `server/config/database.js`.
- Uso de la función de conexión compartida `getConnection()` desde las rutas del servidor.
- Configuración de variables de entorno para los datos de conexión.
- Comprobación de conectividad desde el servidor.
- Uso de endpoints de comprobación de base de datos, como `/api/db-health`.
- Comprobación de las tablas disponibles desde la aplicación mediante `/api/db/tables`.

## 4. Integración de los módulos del ERP con Oracle

Se conectaron los módulos de gestión con la base de datos para trabajar con datos persistentes y no depender únicamente de información de demostración almacenada en el navegador.

### Categorías

- Integración del módulo de categorías con Oracle.
- Desarrollo e integración del archivo frontend `categorias-oracle.js`.
- Conexión de la interfaz con los endpoints del backend.
- Configuración de las operaciones CRUD de categorías:
  - Crear categorías.
  - Consultar/listar categorías.
  - Modificar categorías.
  - Eliminar categorías.
- Comprobación de que las operaciones se guardan en Oracle.

### Productos

- Integración del módulo de productos con Oracle.
- Configuración de las operaciones CRUD de productos.
- Consulta y gestión de productos almacenados en la base de datos.
- Integración de productos con sus categorías mediante la relación del esquema.
- Incorporación del selector de categorías en el formulario de productos.
- Persistencia de los productos y de los cambios realizados desde la interfaz.
- Comprobación de que los datos siguen disponibles después de recargar la página.

### Clientes

- Integración del módulo de clientes con Oracle.
- Configuración de las operaciones CRUD de clientes.
- Consulta, creación, modificación y eliminación de clientes desde el módulo.
- Persistencia de los registros en la base de datos.
- Comprobación de las operaciones desde la interfaz.

### Stock y movimientos de inventario

- Integración de la actualización de existencias con Oracle.
- Persistencia de los cambios de stock.
- Trabajo en las rutas backend para consultar y registrar movimientos de stock.
- Incorporación de validaciones relacionadas con el usuario que registra el movimiento.
- Preparación de la estructura de movimientos para su relación con el resto de los módulos del ERP.

### Facturas

- Integración del listado de facturas con Oracle.
- Desarrollo e integración del archivo frontend `facturas-oracle.js`.
- Consulta de los datos generales de factura desde la base de datos.
- Obtención de la información del cliente asociada a cada factura.
- Conexión de la tabla de facturas de la interfaz con la API.
- Eliminación de las filas de demostración del listado para mostrar los datos procedentes de Oracle.
- Comprobación de que el listado consulta la base de datos y muestra los registros reales.

## 5. Archivos y componentes trabajados

| Archivo / componente | Trabajo realizado |
|---|---|
| `server/config/database.js` | Configuración centralizada de conexión de Node.js con Oracle. |
| `server.js` | Integración y comprobación de rutas backend relacionadas con Oracle y los módulos del ERP. |
| `categorias-oracle.js` | Integración del módulo de categorías con la API y Oracle. |
| `facturas-oracle.js` | Integración del listado de facturas con Oracle. |
| Módulo de productos | Integración de productos con Oracle, CRUD y relación con categorías. |
| Módulo de clientes | Integración de clientes con Oracle y operaciones de gestión. |
| Rutas de stock en `server.js` | Consulta/actualización de existencias y gestión de movimientos de stock. |
| Configuración de entorno | Uso de variables de entorno para configurar la conexión y el servidor. |

## 6. Comprobaciones y pruebas realizadas

- Comprobación de que el contenedor Oracle está funcionando.
- Comprobación de conexión desde Node.js a Oracle.
- Consulta de las tablas existentes en el esquema.
- Verificación de persistencia de categorías.
- Verificación de persistencia de productos y de su categoría.
- Verificación de persistencia de clientes.
- Comprobación de que las modificaciones realizadas desde la interfaz se mantienen al recargar la página.
- Comprobación de la actualización de existencias.
- Comprobación de que el listado de facturas consulta Oracle.
- Retirada de datos de demostración del listado de facturas para evitar que se confundan con registros reales.

## 7. Resultado del trabajo

Se ha preparado y conectado la base de datos Oracle de Netherwave con el backend del ERP. El trabajo incluye la configuración de Oracle en Docker, la creación de las tablas y relaciones del esquema, la conexión con Node.js y la integración de los módulos de gestión con datos persistentes.

Se ha configurado el CRUD de categorías, productos y clientes, se ha integrado la gestión de existencias y movimientos de stock, y se ha conectado la consulta/listado de facturas con Oracle mediante `facturas-oracle.js`.

Este documento recoge el trabajo realizado en la parte de base de datos e integración de backend durante el desarrollo del proyecto.
