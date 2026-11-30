-- ================================================================
-- NETHERWAVE ERP - Inicializacion base (Oracle 26ai Free)
-- Archivo: 02_inicializacion_base.sql
--
-- Ejecutar conectado como NETHERWAVE_APP en FREEPDB1.
-- Este script es REEJECUTABLE: usa MERGE / NOT EXISTS y no duplica
-- la configuracion, roles, permisos ni relaciones ya insertadas.
--
-- No crea clientes, productos, facturas ni movimientos ficticios.
-- El CIF queda como PENDIENTE para que se sustituya por el dato
-- que corresponda antes de usar la aplicacion fuera de pruebas.
-- ================================================================

SET SERVEROUTPUT ON
SET VERIFY OFF
WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK

PROMPT === 1. Configuracion inicial de Netherwave ===

MERGE INTO CONFIGURACION_EMPRESA destino
USING (
    SELECT
        1 AS configuracion_id,
        'Netherwave' AS razon_social,
        'PENDIENTE' AS cif,
        'EUR' AS moneda,
        21 AS iva_predeterminado
    FROM dual
) origen
ON (destino.configuracion_id = origen.configuracion_id)
WHEN NOT MATCHED THEN
    INSERT (
        configuracion_id, razon_social, cif, moneda, iva_predeterminado
    )
    VALUES (
        origen.configuracion_id, origen.razon_social, origen.cif,
        origen.moneda, origen.iva_predeterminado
    );

PROMPT === 2. Roles del ERP ===

MERGE INTO ROL destino
USING (
    SELECT 'administrador' nombre, 'Acceso completo a todos los modulos del ERP.' descripcion FROM dual
    UNION ALL
    SELECT 'gerente', 'Acceso a todos los modulos de gestion.' FROM dual
    UNION ALL
    SELECT 'administracion', 'Acceso a inicio, clientes y facturacion.' FROM dual
    UNION ALL
    SELECT 'almacen', 'Acceso al modulo de productos y almacen.' FROM dual
) origen
ON (LOWER(destino.nombre) = LOWER(origen.nombre))
WHEN NOT MATCHED THEN
    INSERT (nombre, descripcion)
    VALUES (origen.nombre, origen.descripcion);

PROMPT === 3. Permisos por modulo ===

MERGE INTO PERMISO destino
USING (
    SELECT 'modulo.inicio.ver' codigo, 'Acceder al modulo de inicio.' descripcion FROM dual
    UNION ALL
    SELECT 'modulo.clientes.ver', 'Acceder al modulo de clientes.' FROM dual
    UNION ALL
    SELECT 'modulo.productos.ver', 'Acceder al modulo de productos y almacen.' FROM dual
    UNION ALL
    SELECT 'modulo.facturas.ver', 'Acceder al modulo de facturacion.' FROM dual
    UNION ALL
    SELECT 'modulo.configuracion.ver', 'Acceder al modulo de configuracion.' FROM dual
) origen
ON (destino.codigo = origen.codigo)
WHEN NOT MATCHED THEN
    INSERT (codigo, descripcion)
    VALUES (origen.codigo, origen.descripcion);

PROMPT === 4. Asociar permisos a roles ===

-- Administrador y gerente: todos los modulos.
INSERT INTO ROL_PERMISO (rol_id, permiso_id)
SELECT r.rol_id, p.permiso_id
FROM ROL r
CROSS JOIN PERMISO p
WHERE r.nombre IN ('administrador', 'gerente')
  AND p.codigo IN (
      'modulo.inicio.ver',
      'modulo.clientes.ver',
      'modulo.productos.ver',
      'modulo.facturas.ver',
      'modulo.configuracion.ver'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM ROL_PERMISO rp
      WHERE rp.rol_id = r.rol_id
        AND rp.permiso_id = p.permiso_id
  );

-- Administracion: inicio, clientes y facturas.
INSERT INTO ROL_PERMISO (rol_id, permiso_id)
SELECT r.rol_id, p.permiso_id
FROM ROL r
CROSS JOIN PERMISO p
WHERE r.nombre = 'administracion'
  AND p.codigo IN (
      'modulo.inicio.ver',
      'modulo.clientes.ver',
      'modulo.facturas.ver'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM ROL_PERMISO rp
      WHERE rp.rol_id = r.rol_id
        AND rp.permiso_id = p.permiso_id
  );

-- Almacen: solo productos.
INSERT INTO ROL_PERMISO (rol_id, permiso_id)
SELECT r.rol_id, p.permiso_id
FROM ROL r
CROSS JOIN PERMISO p
WHERE r.nombre = 'almacen'
  AND p.codigo = 'modulo.productos.ver'
  AND NOT EXISTS (
      SELECT 1
      FROM ROL_PERMISO rp
      WHERE rp.rol_id = r.rol_id
        AND rp.permiso_id = p.permiso_id
  );

COMMIT;

PROMPT
PROMPT === 5. Comprobacion de la inicializacion ===

COLUMN NOMBRE FORMAT A20
SELECT rol_id, nombre FROM ROL ORDER BY rol_id;

COLUMN CODIGO FORMAT A30
SELECT permiso_id, codigo FROM PERMISO ORDER BY permiso_id;

SELECT r.nombre AS rol, COUNT(rp.permiso_id) AS permisos_asignados
FROM ROL r
LEFT JOIN ROL_PERMISO rp ON rp.rol_id = r.rol_id
GROUP BY r.nombre
ORDER BY r.nombre;

SELECT configuracion_id, razon_social, cif, moneda, iva_predeterminado
FROM CONFIGURACION_EMPRESA;

PROMPT
PROMPT Inicializacion base completada.
PROMPT Nota: aun no se ha creado ningun usuario ni dato comercial.
PROMPT El usuario administrador se creara al implementar autenticacion backend segura.
PROMPT Sustituye CIF=PENDIENTE por el CIF correcto antes de uso real.

EXIT
