# Netherwave ERP — Diccionario de datos

**Versión:** 1.0  
**Motor previsto:** Oracle AI Database 26ai Free  
**Ámbito:** una única empresa  
**Estado:** documentación técnica del modelo lógico; pendiente de generar y ejecutar el DDL.

Este documento describe el significado funcional de cada atributo del modelo lógico definido en `BD_02_modelo-logico-oracle.md`. Los nombres y tipos se mantienen alineados con ese modelo.

## 1. Convenciones

- **PK:** clave primaria.
- **FK:** clave foránea.
- **UQ:** valor único.
- **NN:** obligatorio (`NOT NULL`).
- **CK:** restricción de comprobación (`CHECK`).
- Los identificadores son numéricos (`NUMBER`).
- Los importes y cantidades usan `NUMBER(12,2)` según el diseño actual.
- Los porcentajes usan `NUMBER(5,2)`.
- `DATE` almacena fecha y hora hasta segundos; `TIMESTAMP` permite mayor precisión temporal.
- Los campos opcionales admiten `NULL`.

## 2. Diccionario por tabla

### 2.1 CLIENTE

Almacena los datos básicos de las personas o entidades a las que se factura.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `cliente_id` | `NUMBER` | PK | Identificador interno único del cliente. |
| `razon_social` | `VARCHAR2(150)` | NN | Nombre o razón social que aparecerá en la documentación comercial. |
| `cif_nif` | `VARCHAR2(20)` | UQ, admite NULL | Identificador fiscal del cliente. Si se informa, no podrá repetirse. |
| `email` | `VARCHAR2(150)` | Opcional | Dirección de correo electrónico de contacto. |
| `telefono` | `VARCHAR2(20)` | Opcional | Teléfono de contacto. Se almacena como texto para admitir prefijos y formatos. |
| `direccion` | `VARCHAR2(250)` | Opcional | Dirección postal del cliente. |
| `sector` | `VARCHAR2(100)` | Opcional | Sector o actividad económica del cliente. |
| `estado` | `VARCHAR2(20)` | NN | Estado operativo del cliente, por ejemplo activo o inactivo. Los valores definitivos se concretarán en el DDL. |

### 2.2 CATEGORIA_PRODUCTO

Agrupa los productos del catálogo.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `categoria_id` | `NUMBER` | PK | Identificador interno de la categoría. |
| `nombre` | `VARCHAR2(100)` | NN, UQ | Nombre único de la categoría. |
| `descripcion` | `VARCHAR2(250)` | Opcional | Descripción breve de la categoría. |

### 2.3 PRODUCTO

Almacena los artículos comercializados, su clasificación y sus existencias actuales.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `producto_id` | `NUMBER` | PK | Identificador interno del producto. |
| `referencia` | `VARCHAR2(50)` | NN, UQ | Código de referencia único utilizado para identificar el producto. |
| `nombre` | `VARCHAR2(150)` | NN | Nombre comercial del producto. |
| `descripcion` | `VARCHAR2(500)` | Opcional | Descripción ampliada del producto. |
| `categoria_id` | `NUMBER` | FK, NN | Categoría a la que pertenece. Referencia a `CATEGORIA_PRODUCTO.categoria_id`. |
| `precio_venta` | `NUMBER(12,2)` | NN, CK >= 0 | Precio de venta unitario vigente. |
| `stock_actual` | `NUMBER(12,2)` | NN, CK >= 0 | Existencias actuales disponibles. Debe actualizarse junto con el registro de movimientos de stock. |
| `imagen` | `VARCHAR2(500)` | Opcional | Ruta o referencia del recurso gráfico del producto; no almacena el binario de la imagen. |
| `estado` | `VARCHAR2(20)` | NN | Estado operativo del producto, por ejemplo activo o inactivo. Los valores definitivos se concretarán en el DDL. |

### 2.4 MOVIMIENTO_STOCK

Registra la trazabilidad de las entradas, salidas y ajustes de inventario.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `movimiento_id` | `NUMBER` | PK | Identificador único del movimiento. |
| `producto_id` | `NUMBER` | FK, NN | Producto afectado. Referencia a `PRODUCTO.producto_id`. |
| `usuario_id` | `NUMBER` | FK, NN | Usuario responsable de registrar el movimiento. Referencia a `USUARIO.usuario_id`. |
| `tipo_movimiento` | `VARCHAR2(20)` | NN, CK | Tipo de operación: `ENTRADA`, `SALIDA` o `AJUSTE`. |
| `cantidad` | `NUMBER(12,2)` | NN, CK > 0 | Cantidad afectada por el movimiento. Se registra como valor positivo. |
| `fecha` | `TIMESTAMP` | NN | Fecha y hora en que se registra el movimiento. |
| `motivo` | `VARCHAR2(250)` | Opcional | Justificación o explicación del movimiento. |
| `origen` | `VARCHAR2(30)` | Opcional | Procedencia funcional del movimiento, por ejemplo ajuste manual o proceso de venta. Los valores definitivos se concretarán en el DDL. |
| `sentido_ajuste` | `VARCHAR2(10)` | Condicional | Para movimientos `AJUSTE`, indica `SUMA` o `RESTA`. Debe ser NULL para `ENTRADA` y `SALIDA`. |

**Regla definida para AJUSTE:** se incorpora `sentido_ajuste` con los valores `SUMA` y `RESTA`. La cantidad siempre se registra como positiva; el sentido determina cómo afecta al stock. Para `ENTRADA` y `SALIDA`, `sentido_ajuste` debe quedar a NULL.

### 2.5 FACTURA

Almacena la cabecera y los totales de cada factura emitida o en preparación.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `factura_id` | `NUMBER` | PK | Identificador interno de la factura. |
| `numero` | `VARCHAR2(30)` | NN, UQ | Número visible de factura. No puede repetirse. |
| `cliente_id` | `NUMBER` | FK, NN | Cliente al que se emite la factura. Referencia a `CLIENTE.cliente_id`. |
| `fecha_emision` | `DATE` | NN | Fecha de emisión de la factura. |
| `fecha_vencimiento` | `DATE` | NN | Fecha límite prevista para el pago. Debe ser igual o posterior a la fecha de emisión. |
| `base_imponible` | `NUMBER(12,2)` | NN, CK >= 0 | Suma de las bases imponibles de las líneas, antes de impuestos. |
| `total_iva` | `NUMBER(12,2)` | NN, CK >= 0 | Importe total de IVA calculado para la factura. |
| `total_factura` | `NUMBER(12,2)` | NN, CK >= 0 | Importe final que debe pagar el cliente. |
| `estado` | `VARCHAR2(25)` | NN | Situación de la factura. Estados propuestos: `BORRADOR`, `EMITIDA`, `PARCIALMENTE_PAGADA`, `PAGADA`, `VENCIDA` y `ANULADA`. |
| `observaciones` | `VARCHAR2(500)` | Opcional | Notas adicionales asociadas a la factura. |

### 2.6 DETALLE_FACTURA

Almacena cada línea de producto incluida en una factura y conserva los datos comerciales históricos aplicados en el momento de facturar.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `detalle_id` | `NUMBER` | PK | Identificador único de la línea. |
| `factura_id` | `NUMBER` | FK, NN | Factura a la que pertenece. Referencia a `FACTURA.factura_id`. |
| `producto_id` | `NUMBER` | FK, NN | Producto del catálogo asociado a la línea. Referencia a `PRODUCTO.producto_id`. |
| `descripcion` | `VARCHAR2(250)` | NN | Descripción del producto tal como se facturó. Se conserva aunque cambie posteriormente el nombre del producto. |
| `cantidad` | `NUMBER(12,2)` | NN, CK > 0 | Unidades o cantidad facturada. |
| `precio_unitario` | `NUMBER(12,2)` | NN, CK >= 0 | Precio unitario aplicado en esa factura, independiente de cambios futuros en el catálogo. |
| `tipo_iva` | `NUMBER(5,2)` | NN, CK >= 0 | Porcentaje de IVA aplicado a la línea. |
| `subtotal` | `NUMBER(12,2)` | NN, CK >= 0 | Importe de la línea según la política de cálculo y redondeo acordada. |

### 2.7 PAGO

Registra los cobros asociados a una factura. Una factura puede tener varios pagos parciales.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `pago_id` | `NUMBER` | PK | Identificador único del pago. |
| `factura_id` | `NUMBER` | FK, NN | Factura a la que se aplica el cobro. Referencia a `FACTURA.factura_id`. |
| `fecha_pago` | `TIMESTAMP` | NN | Fecha y hora en que se registra el pago. |
| `importe` | `NUMBER(12,2)` | NN, CK > 0 | Cantidad monetaria abonada en este pago. |
| `metodo_pago` | `VARCHAR2(30)` | NN | Medio utilizado para realizar el pago. |
| `referencia` | `VARCHAR2(100)` | Opcional | Identificador externo, número de operación o referencia del cobro. |

El total pagado se obtiene sumando `PAGO.importe` para una factura. El pendiente se calcula como `FACTURA.total_factura - total_pagado`. El backend debe impedir que los pagos acumulados superen el total de la factura mediante una operación transaccional.

### 2.8 USUARIO

Almacena las cuentas que pueden acceder al ERP.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `usuario_id` | `NUMBER` | PK | Identificador interno del usuario. |
| `rol_id` | `NUMBER` | FK, NN | Rol asignado al usuario. Referencia a `ROL.rol_id`. |
| `nombre` | `VARCHAR2(100)` | NN | Nombre identificativo del usuario. |
| `email` | `VARCHAR2(150)` | NN, UQ | Correo utilizado como identificador de acceso; no puede repetirse. |
| `password_hash` | `VARCHAR2(255)` | NN | Hash seguro de la contraseña. Nunca se almacena la contraseña original. |
| `estado` | `VARCHAR2(20)` | NN | Estado de la cuenta, por ejemplo activa o inactiva. Los valores definitivos se concretarán en el DDL. |

Se recomienda utilizar Argon2id o bcrypt desde el backend. La columna guarda el hash codificado generado por la biblioteca.

### 2.9 ROL

Define perfiles de autorización que pueden asignarse a los usuarios.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `rol_id` | `NUMBER` | PK | Identificador interno del rol. |
| `nombre` | `VARCHAR2(50)` | NN, UQ | Nombre único del rol. |
| `descripcion` | `VARCHAR2(250)` | Opcional | Descripción de las responsabilidades o alcance del rol. |

### 2.10 PERMISO

Define acciones o capacidades que pueden concederse a los roles.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `permiso_id` | `NUMBER` | PK | Identificador interno del permiso. |
| `codigo` | `VARCHAR2(100)` | NN, UQ | Código único y estable utilizado por la aplicación para identificar el permiso. |
| `descripcion` | `VARCHAR2(250)` | Opcional | Explicación funcional del permiso. |

### 2.11 ROL_PERMISO

Tabla intermedia que implementa la relación muchos a muchos entre roles y permisos.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `rol_id` | `NUMBER` | PK compuesta, FK, NN | Rol al que se concede el permiso. Referencia a `ROL.rol_id`. |
| `permiso_id` | `NUMBER` | PK compuesta, FK, NN | Permiso concedido al rol. Referencia a `PERMISO.permiso_id`. |

La clave primaria está formada por `(rol_id, permiso_id)`, lo que impide asignar dos veces el mismo permiso al mismo rol.

### 2.12 CONFIGURACION_EMPRESA

Almacena los datos fiscales y preferencias generales de la única empresa que utiliza el ERP.

| Campo | Tipo Oracle | Reglas | Descripción |
|---|---|---|---|
| `configuracion_id` | `NUMBER` | PK | Identificador del registro de configuración. El diseño físico deberá limitar la tabla a una única fila. |
| `razon_social` | `VARCHAR2(150)` | NN | Razón social de la empresa. |
| `cif` | `VARCHAR2(20)` | NN | Identificador fiscal de la empresa. |
| `direccion` | `VARCHAR2(250)` | Opcional | Dirección fiscal o social. |
| `email` | `VARCHAR2(150)` | Opcional | Correo de contacto de la empresa. |
| `telefono` | `VARCHAR2(20)` | Opcional | Teléfono de contacto. |
| `moneda` | `VARCHAR2(10)` | NN | Código o identificador de la moneda utilizada. Se recomienda concretar el formato, por ejemplo ISO 4217 (`EUR`). |
| `iva_predeterminado` | `NUMBER(5,2)` | NN | Porcentaje de IVA propuesto por defecto al crear líneas o documentos, sujeto a la normativa y configuración funcional. |

## 3. Reglas de integridad y validación

| Ámbito | Regla |
|---|---|
| Clientes | `cif_nif` será único cuando tenga valor. |
| Productos | `referencia` será única; `precio_venta` y `stock_actual` no podrán ser negativos. |
| Movimientos | `cantidad` será positiva y `tipo_movimiento` se limitará a `ENTRADA`, `SALIDA` o `AJUSTE`. |
| Facturas | `numero` será único; los totales no serán negativos y el vencimiento no será anterior a la emisión. |
| Líneas | `cantidad` será positiva; precio, IVA y subtotal no serán negativos. |
| Pagos | `importe` será estrictamente positivo y la suma de pagos no podrá superar el total de la factura. |
| Usuarios | `email` será único y `password_hash` obligatorio. |
| Roles | `nombre` será único. |
| Permisos | `codigo` será único. |
| Asignaciones | La pareja `(rol_id, permiso_id)` no podrá repetirse. |
| Empresa | La tabla de configuración admitirá una sola fila. |

## 4. Reglas que debe aplicar la lógica de negocio

Las siguientes reglas no se resuelven únicamente con una restricción `CHECK` sencilla y deberán implementarse en la lógica transaccional del backend o mediante mecanismos Oracle específicos cuando proceda:

1. No permitir que una salida de almacén deje el stock por debajo de cero.
2. Actualizar `PRODUCTO.stock_actual` y registrar `MOVIMIENTO_STOCK` en la misma transacción.
3. No permitir pagos acumulados superiores al total de la factura.
4. Calcular el estado de pago de la factura a partir de los pagos registrados y las reglas de vencimiento.
5. Exigir al menos una línea antes de emitir una factura.
6. Comprobar la coherencia entre las líneas, la base imponible, el IVA y el total, aplicando una política de redondeo definida.
7. Mantener la descripción, el precio unitario y el IVA históricos de cada línea.
8. Registrar correcciones de inventario mediante movimientos compensatorios cuando el movimiento original ya esté confirmado.

## 5. Decisiones que deben cerrarse antes del DDL

| Decisión | Motivo |
|---|---|
| Sentido de los ajustes de stock | **Decidido:** se añade `sentido_ajuste` (`SUMA`/`RESTA`) para los movimientos de tipo `AJUSTE`. |
| Precisión de cantidades | Confirmar si el inventario y las líneas permiten fracciones de unidad. Si solo se venden unidades enteras, conviene ajustar la precisión. |
| Estados permitidos | Cerrar los catálogos de estados de cliente, producto, usuario y factura antes de crear restricciones `CHECK`. |
| Métodos de pago | Definir los valores admitidos en `metodo_pago`. |
| IVA y redondeo | Definir los tipos de IVA aplicables y si se redondea por línea o sobre el total. |
| Configuración de empresa | Implementar una restricción física que garantice una sola fila. |
| Identificadores | Elegir columnas `GENERATED ... AS IDENTITY` o secuencias explícitas para las claves numéricas. |

## 6. Trazabilidad documental

Este diccionario desarrolla el modelo lógico descrito en `BD_02_modelo-logico-oracle.md` y el modelo conceptual de `BD_01_modelo-conceptual-entidad-relacion.md`. No implica que las tablas estén creadas ni que Oracle esté conectado a la aplicación.
