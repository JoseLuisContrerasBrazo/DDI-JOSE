# Netherwave ERP — Guía de ejecución del DDL

## Archivo

`01_creacion_tablas.sql`

## Objetivo

Crear las 12 tablas del modelo lógico de Netherwave en Oracle AI Database 26ai Free, incluyendo claves primarias, claves foráneas, restricciones `CHECK`, índices y comentarios de documentación.

## Antes de ejecutar

1. Tener disponible una instancia Oracle AI Database 26ai Free.
2. Crear y utilizar el esquema/usuario de aplicación de Netherwave, evitando ejecutar la aplicación con un usuario administrador.
3. Revisar que el esquema esté vacío o que se haya preparado un procedimiento de limpieza controlado. Este script no es un script de actualización: no elimina ni reemplaza tablas existentes.
4. Confirmar que el modelo y los nombres de estados/métodos de pago estén aprobados.

## Ejecución

Desde SQLcl o SQL*Plus, conectado al esquema de aplicación:

```sql
@documentacion/BD/01_creacion_tablas.sql
```

También puede abrirse el archivo en Oracle SQL Developer y ejecutarse conectado al esquema correcto.

## Comprobación posterior

```sql
SELECT table_name
FROM user_tables
ORDER BY table_name;

SELECT constraint_name, table_name, constraint_type, status
FROM user_constraints
ORDER BY table_name, constraint_name;

SELECT index_name, table_name
FROM user_indexes
ORDER BY table_name, index_name;
```

Se deben encontrar estas 12 tablas: `CATEGORIA_PRODUCTO`, `CLIENTE`, `CONFIGURACION_EMPRESA`, `DETALLE_FACTURA`, `FACTURA`, `MOVIMIENTO_STOCK`, `PAGO`, `PERMISO`, `PRODUCTO`, `ROL`, `ROL_PERMISO` y `USUARIO`.

## Consideraciones funcionales importantes

- El script incorpora `sentido_ajuste` (`SUMA`/`RESTA`) para los movimientos `AJUSTE`.
- La restricción de stock no negativo está en `PRODUCTO`; el backend deberá actualizar el stock y registrar el movimiento dentro de la misma transacción.
- La suma de pagos no puede superar el total de una factura. Esta regla requiere lógica transaccional en backend o un mecanismo Oracle específico; no se garantiza con un `CHECK` de fila.
- La coherencia matemática entre las líneas y los totales de la factura también debe validarse al emitirla.
- Los estados de cliente, producto, usuario y factura, así como los métodos de pago, aún deben cerrarse funcionalmente antes de añadir sus restricciones de catálogo.
- `CONFIGURACION_EMPRESA` permite como máximo una fila mediante `configuracion_id = 1`.
- `password_hash` debe contener un hash seguro generado por el backend (Argon2id o bcrypt), nunca la contraseña en texto plano.

## Limitación de esta entrega

El script se ha preparado documentalmente, pero no se ha ejecutado contra una instancia Oracle. La creación real deberá verificarse en el entorno Oracle utilizado por el equipo.
