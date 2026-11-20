# Netherwave ERP — Decisiones y pendientes de base de datos

## Decisiones confirmadas por el equipo
- Una sola empresa; sin `empresa_id` en todas las tablas.
- Oracle como motor previsto.
- Almacén con historial de movimientos de entrada, salida y ajuste.
- Clientes con datos básicos.
- Facturación completa.
- Una factura puede tener pagos parciales múltiples.

## Recomendación de versión
Se propone evaluar **Oracle AI Database 26ai Free** para desarrollo académico. Antes de adoptarla definitivamente, comprobar compatibilidad con los equipos del aula, Docker/Windows y las herramientas exigidas por el profesor. La edición Free tiene límites de recursos; no se presenta como despliegue de producción.

## Pendiente de validar
1. Estados definitivos de facturas y pagos.
2. Tipos de IVA y reglas de redondeo.
3. Tratamiento de ajustes de inventario.
4. Si el registro de movimientos debe incluir referencia a factura/venta.
5. Si el profesor exige una versión concreta de Oracle.

## Orden de trabajo
1. Aprobar MER y modelo lógico.
2. Completar diccionario de datos.
3. Preparar scripts DDL con comentarios.
4. Crear esquema de aplicación con privilegios mínimos.
5. Crear tablas, restricciones e índices.
6. Cargar datos de prueba.
7. Conectar Node.js mediante el driver oficial y migrar operaciones desde `localStorage`.

**No se ha implementado ni conectado Oracle todavía.**


## Decisión confirmada: ajustes de stock

Se utilizará el campo `sentido_ajuste` en `MOVIMIENTO_STOCK`, con los valores `SUMA` y `RESTA`. La cantidad se almacenará siempre como positiva. El campo solo se informará para movimientos `AJUSTE`; para `ENTRADA` y `SALIDA` quedará a NULL.
