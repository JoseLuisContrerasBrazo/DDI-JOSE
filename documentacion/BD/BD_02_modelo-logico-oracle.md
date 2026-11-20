# Netherwave ERP — Modelo lógico Oracle

**Estado:** diseño propuesto, pendiente de aprobación.  
**Ámbito:** una sola empresa.  
**Implementación:** todavía no se han ejecutado scripts SQL ni conectado Oracle.

## Convenciones
- Identificadores: `NUMBER` como claves primarias.
- Importes: `NUMBER(12,2)`.
- Porcentajes: `NUMBER(5,2)`.
- Textos: `VARCHAR2(n)`.
- Fechas: `DATE`; eventos con hora: `TIMESTAMP`.
- Claves foráneas para todas las relaciones indicadas.

## Tablas y atributos

### CLIENTE
| Campo | Tipo | Restricción |
|---|---|---|
| cliente_id | NUMBER | PK |
| razon_social | VARCHAR2(150) | NOT NULL |
| cif_nif | VARCHAR2(20) | UNIQUE, admite NULL |
| email | VARCHAR2(150) | |
| telefono | VARCHAR2(20) | |
| direccion | VARCHAR2(250) | |
| sector | VARCHAR2(100) | |
| estado | VARCHAR2(20) | NOT NULL |

### CATEGORIA_PRODUCTO
| Campo | Tipo | Restricción |
|---|---|---|
| categoria_id | NUMBER | PK |
| nombre | VARCHAR2(100) | NOT NULL, UNIQUE |
| descripcion | VARCHAR2(250) | |

### PRODUCTO
| Campo | Tipo | Restricción |
|---|---|---|
| producto_id | NUMBER | PK |
| referencia | VARCHAR2(50) | NOT NULL, UNIQUE |
| nombre | VARCHAR2(150) | NOT NULL |
| descripcion | VARCHAR2(500) | |
| categoria_id | NUMBER | FK, NOT NULL |
| precio_venta | NUMBER(12,2) | NOT NULL, CHECK >= 0 |
| stock_actual | NUMBER(12,2) | NOT NULL, CHECK >= 0 |
| imagen | VARCHAR2(500) | |
| estado | VARCHAR2(20) | NOT NULL |

### MOVIMIENTO_STOCK
| Campo | Tipo | Restricción |
|---|---|---|
| movimiento_id | NUMBER | PK |
| producto_id | NUMBER | FK, NOT NULL |
| usuario_id | NUMBER | FK, NOT NULL |
| tipo_movimiento | VARCHAR2(20) | NOT NULL, CHECK |
| cantidad | NUMBER(12,2) | NOT NULL, CHECK > 0 |
| fecha | TIMESTAMP | NOT NULL |
| motivo | VARCHAR2(250) | |
| origen | VARCHAR2(30) | |

Tipos permitidos: `ENTRADA`, `SALIDA`, `AJUSTE`. Para AJUSTE, el backend deberá definir si la cantidad representa diferencia con signo o cantidad absoluta; se recomienda guardar cantidad positiva y un campo `sentido_ajuste` (`SUMA`/`RESTA`) para evitar ambigüedad.

### FACTURA
| Campo | Tipo | Restricción |
|---|---|---|
| factura_id | NUMBER | PK |
| numero | VARCHAR2(30) | NOT NULL, UNIQUE |
| cliente_id | NUMBER | FK, NOT NULL |
| fecha_emision | DATE | NOT NULL |
| fecha_vencimiento | DATE | NOT NULL |
| base_imponible | NUMBER(12,2) | NOT NULL, CHECK >= 0 |
| total_iva | NUMBER(12,2) | NOT NULL, CHECK >= 0 |
| total_factura | NUMBER(12,2) | NOT NULL, CHECK >= 0 |
| estado | VARCHAR2(25) | NOT NULL |
| observaciones | VARCHAR2(500) | |

Estados propuestos: `BORRADOR`, `EMITIDA`, `PARCIALMENTE_PAGADA`, `PAGADA`, `VENCIDA`, `ANULADA`. La transición de estados y su coherencia con pagos se controlará desde el backend.

### DETALLE_FACTURA
| Campo | Tipo | Restricción |
|---|---|---|
| detalle_id | NUMBER | PK |
| factura_id | NUMBER | FK, NOT NULL |
| producto_id | NUMBER | FK, NOT NULL |
| descripcion | VARCHAR2(250) | NOT NULL |
| cantidad | NUMBER(12,2) | NOT NULL, CHECK > 0 |
| precio_unitario | NUMBER(12,2) | NOT NULL, CHECK >= 0 |
| tipo_iva | NUMBER(5,2) | NOT NULL, CHECK >= 0 |
| subtotal | NUMBER(12,2) | NOT NULL, CHECK >= 0 |

### PAGO
| Campo | Tipo | Restricción |
|---|---|---|
| pago_id | NUMBER | PK |
| factura_id | NUMBER | FK, NOT NULL |
| fecha_pago | TIMESTAMP | NOT NULL |
| importe | NUMBER(12,2) | NOT NULL, CHECK > 0 |
| metodo_pago | VARCHAR2(30) | NOT NULL |
| referencia | VARCHAR2(100) | |

Una factura admite varios pagos. El límite acumulado se validará transaccionalmente en backend.

### USUARIO
| Campo | Tipo | Restricción |
|---|---|---|
| usuario_id | NUMBER | PK |
| rol_id | NUMBER | FK, NOT NULL |
| nombre | VARCHAR2(100) | NOT NULL |
| email | VARCHAR2(150) | NOT NULL, UNIQUE |
| password_hash | VARCHAR2(255) | NOT NULL |
| estado | VARCHAR2(20) | NOT NULL |

Se recomienda Argon2id o bcrypt. No se almacena la contraseña en texto plano ni se necesita una columna salt separada si la biblioteca almacena la sal en el hash codificado.

### ROL
| Campo | Tipo | Restricción |
|---|---|---|
| rol_id | NUMBER | PK |
| nombre | VARCHAR2(50) | NOT NULL, UNIQUE |
| descripcion | VARCHAR2(250) | |

### PERMISO
| Campo | Tipo | Restricción |
|---|---|---|
| permiso_id | NUMBER | PK |
| codigo | VARCHAR2(100) | NOT NULL, UNIQUE |
| descripcion | VARCHAR2(250) | |

### ROL_PERMISO
| Campo | Tipo | Restricción |
|---|---|---|
| rol_id | NUMBER | PK compuesta, FK a ROL |
| permiso_id | NUMBER | PK compuesta, FK a PERMISO |

### CONFIGURACION_EMPRESA
| Campo | Tipo | Restricción |
|---|---|---|
| configuracion_id | NUMBER | PK |
| razon_social | VARCHAR2(150) | NOT NULL |
| cif | VARCHAR2(20) | NOT NULL |
| direccion | VARCHAR2(250) | |
| email | VARCHAR2(150) | |
| telefono | VARCHAR2(20) | |
| moneda | VARCHAR2(10) | NOT NULL |
| iva_predeterminado | NUMBER(5,2) | NOT NULL |

Se debe imponer desde el diseño físico que solo exista un registro de configuración (por ejemplo, una columna constante con restricción UNIQUE o una clave fija igual a 1).

## Restricciones globales y reglas de negocio
- CIF/NIF de cliente único cuando se informe; referencia de producto, número de factura y email de usuario únicos.
- Precios, importes e IVA no negativos; cantidades de detalle y pago positivas.
- Stock nunca negativo.
- Una factura emitida debe contener al menos una línea.
- La suma de líneas debe cuadrar con base imponible e IVA, aplicando la política de redondeo acordada.
- Los pagos acumulados no pueden superar el total de la factura.
- El stock se actualizará en la misma transacción que registra el movimiento.
- Las líneas conservan descripción, precio e IVA históricos.

## Índices recomendados
- `FACTURA(cliente_id, fecha_emision)`
- `DETALLE_FACTURA(factura_id)`
- `PAGO(factura_id, fecha_pago)`
- `MOVIMIENTO_STOCK(producto_id, fecha)`
- `USUARIO(rol_id)`
- `PRODUCTO(categoria_id)`

## Pendiente de aprobación
El modelo no contempla todavía devoluciones/abonos, múltiples almacenes, lotes ni varias direcciones de clientes. Estas funciones solo se añadirán si el alcance funcional las exige.
