# Netherwave ERP — Modelo conceptual entidad-relación

**Estado:** propuesta preliminar para revisión del profesor y del equipo.  
**Alcance:** una única empresa. No es multiempresa.  
**Motor previsto:** Oracle AI Database 26ai Free, sujeto a validación del entorno docente.  
**Importante:** no se han creado tablas ni se ha conectado la aplicación a Oracle.

## 1. Decisiones funcionales
- Clientes: datos básicos (razón social, CIF/NIF, email, teléfono y dirección).
- Almacén: registro de entradas, salidas y ajustes mediante movimientos.
- Facturación: facturas completas con vencimiento, estados, líneas y pagos parciales.
- Seguridad: usuarios, roles y permisos.
- Empresa: una única configuración fiscal.

## 2. Entidades
1. CLIENTE
2. CATEGORIA_PRODUCTO
3. PRODUCTO
4. MOVIMIENTO_STOCK
5. FACTURA
6. DETALLE_FACTURA
7. PAGO
8. USUARIO
9. ROL
10. PERMISO
11. ROL_PERMISO
12. CONFIGURACION_EMPRESA

## 3. Diagrama entidad-relación

```mermaid
erDiagram
    CLIENTE ||--o{ FACTURA : recibe
    FACTURA ||--|{ DETALLE_FACTURA : contiene
    PRODUCTO ||--o{ DETALLE_FACTURA : aparece_en
    CATEGORIA_PRODUCTO ||--o{ PRODUCTO : clasifica
    PRODUCTO ||--o{ MOVIMIENTO_STOCK : registra
    USUARIO ||--o{ MOVIMIENTO_STOCK : realiza
    FACTURA ||--o{ PAGO : recibe
    ROL ||--o{ USUARIO : asignado_a
    ROL ||--o{ ROL_PERMISO : dispone_de
    PERMISO ||--o{ ROL_PERMISO : concede
```

## 4. Interpretación de relaciones
| Relación | Cardinalidad | Regla |
|---|---|---|
| CLIENTE–FACTURA | 1:N | Un cliente puede tener varias facturas. |
| FACTURA–DETALLE_FACTURA | 1:N | Una factura contiene una o varias líneas. |
| PRODUCTO–DETALLE_FACTURA | 1:N | Un producto puede aparecer en distintas facturas. |
| CATEGORIA_PRODUCTO–PRODUCTO | 1:N | Una categoría clasifica varios productos. |
| PRODUCTO–MOVIMIENTO_STOCK | 1:N | Un producto acumula movimientos de almacén. |
| USUARIO–MOVIMIENTO_STOCK | 1:N | Un usuario registra movimientos. |
| FACTURA–PAGO | 1:N | Una factura admite pagos parciales. |
| ROL–USUARIO | 1:N | Un rol puede asignarse a varios usuarios. |
| ROL–PERMISO | N:M | Se resuelve mediante ROL_PERMISO. |

## 5. Pagos parciales
Una factura puede recibir varios pagos. El importe pendiente se calcula como `total_factura - SUM(PAGO.importe)`. El backend deberá impedir que los pagos acumulados superen el total facturado y actualizar el estado de la factura de forma transaccional.

## 6. Almacén
Cada movimiento registra producto, usuario responsable, tipo, cantidad, fecha, motivo y origen. Las salidas no podrán dejar existencias negativas. Las correcciones de movimientos confirmados se registrarán mediante movimientos compensatorios, manteniendo trazabilidad.

## 7. Decisiones pendientes
- Confirmar con el profesor los campos fiscales y estados de factura.
- Definir si se gestionarán devoluciones y rectificativas.
- Confirmar si se requiere control de lotes o almacenes múltiples. El modelo actual no los contempla.
- Validar si `CONFIGURACION_EMPRESA` tendrá un único registro protegido por restricción.

## 8. Estado
Modelo conceptual propuesto. Pendiente de validación; no representa una base de datos implementada.
