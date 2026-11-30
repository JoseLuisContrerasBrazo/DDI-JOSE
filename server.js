/**
 * Netherwave ERP — entrega estática y multimedia con Express.
 */

"use strict";

require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const { pipeline } = require("stream/promises");
const { getConnection } = require("./server/config/database");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const ROOT = __dirname;
const FRONTEND = path.join(ROOT, "netherwave-HTML-CSS");
const ASSETS = path.join(ROOT, "assets");

const UPLOAD_DIR = path.resolve(
    process.env.MEDIA_STORAGE_DIR ||
    path.join(ROOT, "storage", "media")
);

const MAX_FILE_SIZE = 20 * 1024 * 1024;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "100kb" }));

// ==========================================
// ORACLE - COMPROBACIÓN DE CONEXIÓN
// ==========================================

app.get("/api/db-health", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(
            "SELECT 'Oracle conectado correctamente' FROM DUAL"
        );

        res.set("Cache-Control", "no-store");

        res.json({
            status: "ok",
            database: "Oracle",
            message: result.rows[0][0]
        });
    } catch (error) {
        console.error("[Oracle]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudo conectar con Oracle."
        });
    } finally {
        if (connection) await connection.close();
    }
});

// ==========================================
// ORACLE - LISTADO DE TABLAS
// ==========================================

app.get("/api/db/tables", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(`
            SELECT table_name
            FROM user_tables
            ORDER BY table_name
        `);

        res.set("Cache-Control", "no-store");

        res.json({
            status: "ok",
            total: result.rows.length,
            tablas: result.rows.map(row => row[0])
        });
    } catch (error) {
        console.error("[Oracle tablas]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudieron consultar las tablas."
        });
    } finally {
        if (connection) await connection.close();
    }
});

// ==========================================
// ORACLE - ESTRUCTURA DE LAS TABLAS
// ==========================================

app.get("/api/db/structure", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(`
            SELECT
                table_name,
                column_name,
                data_type,
                data_length,
                nullable
            FROM user_tab_columns
            ORDER BY table_name, column_id
        `);

        res.set("Cache-Control", "no-store");

        res.json({
            status: "ok",
            totalColumnas: result.rows.length,
            columnas: result.rows.map(row => ({
                tabla: row[0],
                columna: row[1],
                tipo: row[2],
                longitud: row[3],
                permiteNulos: row[4]
            }))
        });
    } catch (error) {
        console.error("[Oracle estructura]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudo consultar la estructura."
        });
    } finally {
        if (connection) await connection.close();
    }
});

// ==========================================
// ORACLE - CRUD DE CLIENTES
// ==========================================

// GET: listar clientes
app.get("/api/clientes", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(`
            SELECT
                CLIENTE_ID,
                RAZON_SOCIAL,
                CIF_NIF,
                EMAIL,
                TELEFONO,
                DIRECCION,
                SECTOR,
                ESTADO
            FROM CLIENTE
            ORDER BY CLIENTE_ID DESC
        `);

        res.set("Cache-Control", "no-store");

        const clientes = result.rows.map(row => ({
            cliente_id: row[0],
            razon_social: row[1],
            cif_nif: row[2],
            email: row[3],
            telefono: row[4],
            direccion: row[5],
            sector: row[6],
            estado: row[7]
        }));

        res.json({
            status: "ok",
            total: clientes.length,
            clientes
        });
    } catch (error) {
        console.error("[Oracle clientes GET]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudieron consultar los clientes."
        });
    } finally {
        if (connection) await connection.close();
    }
});

// POST: crear cliente
app.post("/api/clientes", async (req, res) => {
    let connection;

    try {
        const {
            razon_social,
            cif_nif,
            email,
            telefono,
            direccion,
            sector,
            estado
        } = req.body;

        if (typeof razon_social !== "string" || !razon_social.trim()) {
            return res.status(400).json({
                error: "La razón social es obligatoria."
            });
        }

        if (typeof estado !== "string" || !estado.trim()) {
            return res.status(400).json({
                error: "El estado es obligatorio."
            });
        }

        connection = await getConnection();

        await connection.execute(`
            INSERT INTO CLIENTE (
                RAZON_SOCIAL,
                CIF_NIF,
                EMAIL,
                TELEFONO,
                DIRECCION,
                SECTOR,
                ESTADO
            ) VALUES (
                :razon_social,
                :cif_nif,
                :email,
                :telefono,
                :direccion,
                :sector,
                :estado
            )
        `, {
            razon_social: razon_social.trim(),
            cif_nif: typeof cif_nif === "string" && cif_nif.trim() ? cif_nif.trim() : null,
            email: typeof email === "string" && email.trim() ? email.trim() : null,
            telefono: typeof telefono === "string" && telefono.trim() ? telefono.trim() : null,
            direccion: typeof direccion === "string" && direccion.trim() ? direccion.trim() : null,
            sector: typeof sector === "string" && sector.trim() ? sector.trim() : null,
            estado: estado.trim()
        }, {
            autoCommit: true
        });

        res.status(201).json({
            status: "ok",
            message: "Cliente creado correctamente."
        });
    } catch (error) {
        console.error("[Oracle clientes POST]", error);

        if (error.errorNum === 1) {
            return res.status(409).json({
                error: "Ya existe un cliente con ese CIF/NIF."
            });
        }

        res.status(500).json({
            error: "No se pudo crear el cliente."
        });
    } finally {
        if (connection) await connection.close();
    }
});

// PUT: actualizar cliente
app.put("/api/clientes/:id", async (req, res) => {
    let connection;

    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "El identificador del cliente no es válido."
            });
        }

        const {
            razon_social,
            cif_nif,
            email,
            telefono,
            direccion,
            sector,
            estado
        } = req.body;

        if (typeof razon_social !== "string" || !razon_social.trim()) {
            return res.status(400).json({
                error: "La razón social es obligatoria."
            });
        }

        if (typeof estado !== "string" || !estado.trim()) {
            return res.status(400).json({
                error: "El estado es obligatorio."
            });
        }

        connection = await getConnection();

        const result = await connection.execute(`
            UPDATE CLIENTE
            SET
                RAZON_SOCIAL = :razon_social,
                CIF_NIF = :cif_nif,
                EMAIL = :email,
                TELEFONO = :telefono,
                DIRECCION = :direccion,
                SECTOR = :sector,
                ESTADO = :estado
            WHERE CLIENTE_ID = :id
        `, {
            id,
            razon_social: razon_social.trim(),
            cif_nif: typeof cif_nif === "string" && cif_nif.trim() ? cif_nif.trim() : null,
            email: typeof email === "string" && email.trim() ? email.trim() : null,
            telefono: typeof telefono === "string" && telefono.trim() ? telefono.trim() : null,
            direccion: typeof direccion === "string" && direccion.trim() ? direccion.trim() : null,
            sector: typeof sector === "string" && sector.trim() ? sector.trim() : null,
            estado: estado.trim()
        }, {
            autoCommit: true
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                error: "Cliente no encontrado."
            });
        }

        res.json({
            status: "ok",
            message: "Cliente actualizado correctamente."
        });
    } catch (error) {
        console.error("[Oracle clientes PUT]", error);

        if (error.errorNum === 1) {
            return res.status(409).json({
                error: "Ya existe otro cliente con ese CIF/NIF."
            });
        }

        res.status(500).json({
            error: "No se pudo actualizar el cliente."
        });
    } finally {
        if (connection) await connection.close();
    }
});

// DELETE: eliminar cliente
app.delete("/api/clientes/:id", async (req, res) => {
    let connection;

    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "El identificador del cliente no es válido."
            });
        }

        connection = await getConnection();

        const result = await connection.execute(`
            DELETE FROM CLIENTE
            WHERE CLIENTE_ID = :id
        `, { id }, {
            autoCommit: true
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                error: "Cliente no encontrado."
            });
        }

        res.json({
            status: "ok",
            message: "Cliente eliminado correctamente."
        });
    } catch (error) {
        console.error("[Oracle clientes DELETE]", error);

        if (error.errorNum === 2292) {
            return res.status(409).json({
                error: "No se puede eliminar el cliente porque tiene facturas asociadas."
            });
        }

        res.status(500).json({
            error: "No se pudo eliminar el cliente."
        });
    } finally {
        if (connection) await connection.close();
    }
});

// ==========================================
// ORACLE - MOVIMIENTOS DE STOCK
// ==========================================

// GET: consultar historial de movimientos

app.get("/api/movimientos", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(`
            SELECT
                M.MOVIMIENTO_ID,
                M.PRODUCTO_ID,
                P.NOMBRE,
                M.USUARIO_ID,
                U.NOMBRE,
                M.TIPO_MOVIMIENTO,
                M.CANTIDAD,
                M.FECHA,
                M.MOTIVO,
                M.ORIGEN,
                M.SENTIDO_AJUSTE
            FROM MOVIMIENTO_STOCK M
            INNER JOIN PRODUCTO P
                ON P.PRODUCTO_ID = M.PRODUCTO_ID
            INNER JOIN USUARIO U
                ON U.USUARIO_ID = M.USUARIO_ID
            ORDER BY M.FECHA DESC, M.MOVIMIENTO_ID DESC
        `);

        res.set("Cache-Control", "no-store");

        const movimientos = result.rows.map(row => ({
            movimiento_id: row[0],
            producto_id: row[1],
            producto: row[2],
            usuario_id: row[3],
            usuario: row[4],
            tipo_movimiento: row[5],
            cantidad: row[6],
            fecha: row[7],
            motivo: row[8],
            origen: row[9],
            sentido_ajuste: row[10]
        }));

        res.json({
            status: "ok",
            total: movimientos.length,
            movimientos
        });

    } catch (error) {
        console.error("[Oracle movimientos GET]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudieron consultar los movimientos."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// POST: registrar movimiento y actualizar stock

app.post("/api/movimientos", async (req, res) => {
    let connection;

    try {
        const {
            producto_id,
            usuario_id,
            tipo_movimiento,
            cantidad,
            motivo,
            sentido_ajuste
        } = req.body;

        const productoId = Number(producto_id);
        const usuarioId = Number(usuario_id);
        const cantidadMovimiento = Number(cantidad);

        const tiposPermitidos = ["ENTRADA", "SALIDA", "AJUSTE"];

        if (!Number.isSafeInteger(productoId) || productoId <= 0) {
            return res.status(400).json({
                error: "El producto indicado no es válido."
            });
        }

        if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({
                error: "El usuario indicado no es válido."
            });
        }

        if (!tiposPermitidos.includes(tipo_movimiento)) {
            return res.status(400).json({
                error: "El tipo debe ser ENTRADA, SALIDA o AJUSTE."
            });
        }

        if (
    !Number.isSafeInteger(cantidadMovimiento) ||
    cantidadMovimiento <= 0
) {
            return res.status(400).json({
                error: "La cantidad debe ser mayor que cero."
            });
        }

        let sentido = null;

        if (tipo_movimiento === "AJUSTE") {
            if (!["SUMA", "RESTA"].includes(sentido_ajuste)) {
                return res.status(400).json({
                    error: "Un ajuste necesita sentido SUMA o RESTA."
                });
            }

            sentido = sentido_ajuste;
        }

        if (
            motivo !== undefined &&
            motivo !== null &&
            typeof motivo !== "string"
        ) {
            return res.status(400).json({
                error: "El motivo debe ser texto."
            });
        }

        connection = await getConnection();

        // Comprobar que el usuario existe y está activo.

        const usuario = await connection.execute(`
            SELECT USUARIO_ID
            FROM USUARIO
            WHERE USUARIO_ID = :usuario_id
              AND ESTADO = 'ACTIVO'
        `, {
            usuario_id: usuarioId
        });

        if (usuario.rows.length === 0) {
            return res.status(404).json({
                error: "El usuario no existe o no está activo."
            });
        }

        // Bloquear el producto durante la operación.

        const producto = await connection.execute(`
            SELECT STOCK_ACTUAL
            FROM PRODUCTO
            WHERE PRODUCTO_ID = :producto_id
            FOR UPDATE
        `, {
            producto_id: productoId
        });

        if (producto.rows.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                error: "El producto no existe."
            });
        }

        const stockAnterior = Number(producto.rows[0][0]);

        let nuevoStock = stockAnterior;

        if (tipo_movimiento === "ENTRADA") {
            nuevoStock += cantidadMovimiento;
        }

        if (tipo_movimiento === "SALIDA") {
            nuevoStock -= cantidadMovimiento;
        }

        if (tipo_movimiento === "AJUSTE") {
            nuevoStock = sentido === "SUMA"
                ? stockAnterior + cantidadMovimiento
                : stockAnterior - cantidadMovimiento;
        }

        if (nuevoStock < 0) {
            await connection.rollback();

            return res.status(400).json({
                error: "No hay stock suficiente para realizar esta operación.",
                stock_actual: stockAnterior
            });
        }

        // Registrar el movimiento.
        // MOVIMIENTO_ID se genera automáticamente en Oracle.

        await connection.execute(`
            INSERT INTO MOVIMIENTO_STOCK (
                PRODUCTO_ID,
                USUARIO_ID,
                TIPO_MOVIMIENTO,
                CANTIDAD,
                FECHA,
                MOTIVO,
                ORIGEN,
                SENTIDO_AJUSTE
            ) VALUES (
                :producto_id,
                :usuario_id,
                :tipo_movimiento,
                :cantidad,
                SYSTIMESTAMP,
                :motivo,
                'API',
                :sentido_ajuste
            )
        `, {
            producto_id: productoId,
            usuario_id: usuarioId,
            tipo_movimiento,
            cantidad: cantidadMovimiento,
            motivo: motivo?.trim() || null,
            sentido_ajuste: sentido
        });

        // Actualizar el stock del producto.

        await connection.execute(`
            UPDATE PRODUCTO
            SET STOCK_ACTUAL = :nuevo_stock
            WHERE PRODUCTO_ID = :producto_id
        `, {
            nuevo_stock: nuevoStock,
            producto_id: productoId
        });

        // Confirmar ambas operaciones.

        await connection.commit();

        res.status(201).json({
            status: "ok",
            message: "Movimiento registrado correctamente.",
            movimiento: {
                producto_id: productoId,
                usuario_id: usuarioId,
                tipo_movimiento,
                cantidad: cantidadMovimiento,
                stock_anterior: stockAnterior,
                stock_nuevo: nuevoStock,
                sentido_ajuste: sentido
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("[Oracle movimientos POST]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudo registrar el movimiento."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// ==========================================
// ORACLE - CRUD DE PRODUCTOS
// ==========================================

// GET: listar productos
app.get("/api/productos", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(`
            SELECT
                P.PRODUCTO_ID,
                P.REFERENCIA,
                P.NOMBRE,
                P.DESCRIPCION,
                P.CATEGORIA_ID,
                C.NOMBRE AS CATEGORIA_NOMBRE,
                P.PRECIO_VENTA,
                P.STOCK_ACTUAL,
                P.IMAGEN,
                P.ESTADO
            FROM PRODUCTO P
            LEFT JOIN CATEGORIA_PRODUCTO C
                ON C.CATEGORIA_ID = P.CATEGORIA_ID
            ORDER BY P.PRODUCTO_ID DESC
        `);

        const productos = result.rows.map(row => ({
            producto_id: row[0],
            referencia: row[1],
            nombre: row[2],
            descripcion: row[3],
            categoria_id: row[4],
            categoria_nombre: row[5],
            precio_venta: row[6],
            stock_actual: row[7],
            imagen: row[8],
            estado: row[9]
        }));

        res.set("Cache-Control", "no-store");

        res.json({
            status: "ok",
            total: productos.length,
            productos
        });

    } catch (error) {
        console.error("[Oracle productos GET]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudieron consultar los productos."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// POST: crear producto
app.post("/api/productos", async (req, res) => {
    let connection;

    try {
        const {
            referencia,
            nombre,
            descripcion,
            categoria_id,
            precio_venta,
            stock_actual,
            imagen,
            estado
        } = req.body;

        if (typeof referencia !== "string" || !referencia.trim()) {
            return res.status(400).json({
                error: "La referencia es obligatoria."
            });
        }

        if (typeof nombre !== "string" || !nombre.trim()) {
            return res.status(400).json({
                error: "El nombre es obligatorio."
            });
        }

        if (!Number.isFinite(Number(precio_venta)) || Number(precio_venta) < 0) {
            return res.status(400).json({
                error: "El precio debe ser un número igual o superior a cero."
            });
        }

        if (!Number.isInteger(Number(stock_actual)) || Number(stock_actual) < 0) {
            return res.status(400).json({
                error: "El stock debe ser un número entero igual o superior a cero."
            });
        }

        if (!["ACTIVO", "INACTIVO"].includes(estado)) {
            return res.status(400).json({
                error: "El estado debe ser ACTIVO o INACTIVO."
            });
        }

        const categoriaId = categoria_id === null || categoria_id === ""
            ? null
            : Number(categoria_id);

        if (
            categoriaId !== null &&
            (!Number.isSafeInteger(categoriaId) || categoriaId <= 0)
        ) {
            return res.status(400).json({
                error: "La categoría indicada no es válida."
            });
        }

        connection = await getConnection();

        await connection.execute(`
            INSERT INTO PRODUCTO (
                REFERENCIA,
                NOMBRE,
                DESCRIPCION,
                CATEGORIA_ID,
                PRECIO_VENTA,
                STOCK_ACTUAL,
                IMAGEN,
                ESTADO
            ) VALUES (
                :referencia,
                :nombre,
                :descripcion,
                :categoria_id,
                :precio_venta,
                :stock_actual,
                :imagen,
                :estado
            )
        `, {
            referencia: referencia.trim(),
            nombre: nombre.trim(),
            descripcion: descripcion?.trim() || null,
            categoria_id: categoriaId,
            precio_venta: Number(precio_venta),
            stock_actual: Number(stock_actual),
            imagen: imagen?.trim() || null,
            estado
        }, {
            autoCommit: true
        });

        res.status(201).json({
            status: "ok",
            message: "Producto creado correctamente."
        });

    } catch (error) {
        console.error("[Oracle productos POST]", error);

        if (error.errorNum === 1) {
            return res.status(409).json({
                error: "Ya existe un producto con esa referencia."
            });
        }

        if (error.errorNum === 2291) {
            return res.status(400).json({
                error: "La categoría indicada no existe."
            });
        }

        res.status(500).json({
            error: "No se pudo crear el producto."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// PUT: actualizar producto
app.put("/api/productos/:id", async (req, res) => {
    let connection;

    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "El identificador del producto no es válido."
            });
        }

        const {
            referencia,
            nombre,
            descripcion,
            categoria_id,
            precio_venta,
            stock_actual,
            imagen,
            estado
        } = req.body;

        if (typeof referencia !== "string" || !referencia.trim()) {
            return res.status(400).json({
                error: "La referencia es obligatoria."
            });
        }

        if (typeof nombre !== "string" || !nombre.trim()) {
            return res.status(400).json({
                error: "El nombre es obligatorio."
            });
        }

        if (!Number.isFinite(Number(precio_venta)) || Number(precio_venta) < 0) {
            return res.status(400).json({
                error: "El precio no es válido."
            });
        }

        if (!Number.isInteger(Number(stock_actual)) || Number(stock_actual) < 0) {
            return res.status(400).json({
                error: "El stock no es válido."
            });
        }

        if (!["ACTIVO", "INACTIVO"].includes(estado)) {
            return res.status(400).json({
                error: "El estado no es válido."
            });
        }

        const categoriaId = categoria_id === null || categoria_id === ""
            ? null
            : Number(categoria_id);

        if (
            categoriaId !== null &&
            (!Number.isSafeInteger(categoriaId) || categoriaId <= 0)
        ) {
            return res.status(400).json({
                error: "La categoría indicada no es válida."
            });
        }

        connection = await getConnection();

        const result = await connection.execute(`
            UPDATE PRODUCTO
            SET
                REFERENCIA = :referencia,
                NOMBRE = :nombre,
                DESCRIPCION = :descripcion,
                CATEGORIA_ID = :categoria_id,
                PRECIO_VENTA = :precio_venta,
                STOCK_ACTUAL = :stock_actual,
                IMAGEN = :imagen,
                ESTADO = :estado
            WHERE PRODUCTO_ID = :id
        `, {
            id,
            referencia: referencia.trim(),
            nombre: nombre.trim(),
            descripcion: descripcion?.trim() || null,
            categoria_id: categoriaId,
            precio_venta: Number(precio_venta),
            stock_actual: Number(stock_actual),
            imagen: imagen?.trim() || null,
            estado
        }, {
            autoCommit: true
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                error: "Producto no encontrado."
            });
        }

        res.json({
            status: "ok",
            message: "Producto actualizado correctamente."
        });

    } catch (error) {
        console.error("[Oracle productos PUT]", error);

        if (error.errorNum === 1) {
            return res.status(409).json({
                error: "Ya existe otro producto con esa referencia."
            });
        }

        if (error.errorNum === 2291) {
            return res.status(400).json({
                error: "La categoría indicada no existe."
            });
        }

        res.status(500).json({
            error: "No se pudo actualizar el producto."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// DELETE: eliminar producto
app.delete("/api/productos/:id", async (req, res) => {
    let connection;

    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "El identificador del producto no es válido."
            });
        }

        connection = await getConnection();

        const result = await connection.execute(`
            DELETE FROM PRODUCTO
            WHERE PRODUCTO_ID = :id
        `, {
            id
        }, {
            autoCommit: true
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                error: "Producto no encontrado."
            });
        }

        res.json({
            status: "ok",
            message: "Producto eliminado correctamente."
        });

    } catch (error) {
        console.error("[Oracle productos DELETE]", error);

        if (error.errorNum === 2292) {
            return res.status(409).json({
                error: "No se puede eliminar el producto porque tiene movimientos o facturas asociados."
            });
        }

        res.status(500).json({
            error: "No se pudo eliminar el producto."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// ==========================================
// CRUD DE CATEGORÍAS
// ==========================================

// GET: listar categorías
app.get("/api/categorias", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(`
            SELECT CATEGORIA_ID, NOMBRE, DESCRIPCION
            FROM CATEGORIA_PRODUCTO
            ORDER BY CATEGORIA_ID DESC
        `);

        const categorias = result.rows.map(row => ({
            categoria_id: row[0],
            nombre: row[1],
            descripcion: row[2]
        }));

        res.json({
            status: "ok",
            total: categorias.length,
            categorias
        });

    } catch (error) {
        console.error("[Oracle categorías GET]", error);

        res.status(500).json({
            error: "No se pudieron obtener las categorías."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// POST: crear categoría
app.post("/api/categorias", async (req, res) => {
    let connection;

    try {
        const nombre = String(req.body.nombre || "").trim();
        const descripcion = req.body.descripcion
            ? String(req.body.descripcion).trim()
            : null;

        if (!nombre || nombre.length > 100) {
            return res.status(400).json({
                error: "El nombre es obligatorio y no puede superar 100 caracteres."
            });
        }

        if (descripcion && descripcion.length > 250) {
            return res.status(400).json({
                error: "La descripción no puede superar 250 caracteres."
            });
        }

        connection = await getConnection();

        const result = await connection.execute(`
            INSERT INTO CATEGORIA_PRODUCTO (NOMBRE, DESCRIPCION)
            VALUES (:nombre, :descripcion)
        `, {
            nombre,
            descripcion
        }, {
            autoCommit: true
        });

        res.status(201).json({
            status: "ok",
            message: "Categoría creada correctamente."
        });

    } catch (error) {
        console.error("[Oracle categorías POST]", error);

        if (error.errorNum === 1) {
            return res.status(409).json({
                error: "Ya existe una categoría con ese nombre."
            });
        }

        res.status(500).json({
            error: "No se pudo crear la categoría."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// PUT: modificar categoría
app.put("/api/categorias/:id", async (req, res) => {
    let connection;

    try {
        const id = Number(req.params.id);
        const nombre = String(req.body.nombre || "").trim();
        const descripcion = req.body.descripcion
            ? String(req.body.descripcion).trim()
            : null;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "El identificador de la categoría no es válido."
            });
        }

        if (!nombre || nombre.length > 100) {
            return res.status(400).json({
                error: "El nombre es obligatorio y no puede superar 100 caracteres."
            });
        }

        if (descripcion && descripcion.length > 250) {
            return res.status(400).json({
                error: "La descripción no puede superar 250 caracteres."
            });
        }

        connection = await getConnection();

        const result = await connection.execute(`
            UPDATE CATEGORIA_PRODUCTO
            SET NOMBRE = :nombre,
                DESCRIPCION = :descripcion
            WHERE CATEGORIA_ID = :id
        `, {
            id,
            nombre,
            descripcion
        }, {
            autoCommit: true
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                error: "Categoría no encontrada."
            });
        }

        res.json({
            status: "ok",
            message: "Categoría actualizada correctamente."
        });

    } catch (error) {
        console.error("[Oracle categorías PUT]", error);

        if (error.errorNum === 1) {
            return res.status(409).json({
                error: "Ya existe una categoría con ese nombre."
            });
        }

        res.status(500).json({
            error: "No se pudo actualizar la categoría."
        });

    } finally {
        if (connection) await connection.close();
    }
});


// DELETE: eliminar categoría
app.delete("/api/categorias/:id", async (req, res) => {
    let connection;

    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "El identificador de la categoría no es válido."
            });
        }

        connection = await getConnection();

        const result = await connection.execute(`
            DELETE FROM CATEGORIA_PRODUCTO
            WHERE CATEGORIA_ID = :id
        `, {
            id
        }, {
            autoCommit: true
        });

        if (result.rowsAffected === 0) {
            return res.status(404).json({
                error: "Categoría no encontrada."
            });
        }

        res.json({
            status: "ok",
            message: "Categoría eliminada correctamente."
        });

    } catch (error) {
        console.error("[Oracle categorías DELETE]", error);

        if (error.errorNum === 2292) {
            return res.status(409).json({
                error: "No se puede eliminar la categoría porque tiene productos asociados."
            });
        }

        res.status(500).json({
            error: "No se pudo eliminar la categoría."
        });

    } finally {
        if (connection) await connection.close();
    }
});



// ==========================================
// SERVIDOR - COMPROBACIÓN GENERAL
// ==========================================

app.get("/api/health", (req, res) => {
    res.set("Cache-Control", "no-store");

    res.json({
        status: "ok",
        service: "netherwave-media",
        timestamp: new Date().toISOString()
    });
});


// ==========================================
// ARCHIVOS ESTÁTICOS
// ==========================================

app.use(express.static(FRONTEND, {
    index: false,
    etag: true,
    lastModified: true,
    maxAge: 0,

    setHeaders(res, file) {
        res.setHeader(
            "Cache-Control",
            file.endsWith(".html")
                ? "no-cache, max-age=0, must-revalidate"
                : "public, max-age=3600, stale-while-revalidate=86400"
        );
    }
}));

app.use("/assets", express.static(ASSETS, {
    fallthrough: false,
    etag: true,
    lastModified: true,
    maxAge: "1d",

    setHeaders(res) {
        res.setHeader(
            "Cache-Control",
            "public, max-age=86400, stale-while-revalidate=604800"
        );
    }
}));

// ==========================================
// MULTIMEDIA
// ==========================================

const types = new Map([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/webp", ".webp"],
    ["image/gif", ".gif"],
    ["image/svg+xml", ".svg"],
    ["video/mp4", ".mp4"],
    ["video/webm", ".webm"]
]);

const mimeByExtension = new Map(
    [...types].map(([mime, extension]) => [extension, mime])
);

const upload = multer({
    storage: multer.diskStorage({
        destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),

        filename: (_req, file, cb) => {
            cb(null, `${randomUUID()}${types.get(file.mimetype)}`);
        }
    }),

    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1
    },

    fileFilter: (_req, file, cb) => {
        types.has(file.mimetype)
            ? cb(null, true)
            : cb(new Error(
                "Formato no permitido. Usa JPG, PNG, WebP, GIF, SVG, MP4 o WebM."
            ));
    }
});

function authUpload(req, res, next) {
    const token = process.env.MEDIA_UPLOAD_TOKEN;

    if (!token) return next();

    if ((req.get("authorization") || "") !== `Bearer ${token}`) {
        return res.status(401).json({
            error: "No autorizado para subir archivos multimedia."
        });
    }

    next();
}

function storedPath(name) {
    if (!/^[0-9a-f-]{36}\.(jpg|png|webp|gif|svg|mp4|webm)$/i.test(name)) {
        return null;
    }

    const filePath = path.resolve(UPLOAD_DIR, name);

    return filePath.startsWith(`${UPLOAD_DIR}${path.sep}`)
        ? filePath
        : null;
}

async function validSignature(file) {
    const handle = await fs.promises.open(file.path, "r");

    try {
        const buffer = Buffer.alloc(16);
        const { bytesRead } = await handle.read(buffer, 0, 16, 0);
        const head = buffer.subarray(0, bytesRead);

        switch (file.mimetype) {
            case "image/jpeg":
                return head[0] === 255 &&
                    head[1] === 216 &&
                    head[2] === 255;

            case "image/png":
                return head.subarray(0, 8).equals(
                    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
                );

            case "image/gif":
                return head.toString("ascii", 0, 4) === "GIF8";

            case "image/webp":
                return head.toString("ascii", 0, 4) === "RIFF" &&
                    head.toString("ascii", 8, 12) === "WEBP";

            case "video/mp4":
                return head.toString("ascii", 4, 8) === "ftyp";

            case "video/webm":
                return head.subarray(0, 4).equals(
                    Buffer.from([26, 69, 223, 163])
                );

            case "image/svg+xml": {
                const content = await fs.promises.readFile(
                    file.path,
                    "utf8"
                );

                return /<svg[\s>]/i.test(content) &&
                    !/<script|onload\s*=|javascript:|<foreignObject/i.test(content);
            }

            default:
                return false;
        }
    } finally {
        await handle.close();
    }
}

// ==========================================
// API - LISTADO MULTIMEDIA
// ==========================================

app.get("/api/media", async (req, res, next) => {
    try {
        const names = await fs.promises.readdir(UPLOAD_DIR);

        const items = (
            await Promise.all(names.map(async id => {
                const filePath = storedPath(id);

                if (!filePath) return null;

                const stats = await fs.promises.stat(filePath);

                if (!stats.isFile()) return null;

                return {
                    id,
                    url: `/media/${encodeURIComponent(id)}`,
                    size: stats.size,
                    modifiedAt: stats.mtime.toISOString()
                };
            }))
        ).filter(Boolean);

        res.set("Cache-Control", "no-store");
        res.json({ items });
    } catch (error) {
        next(error);
    }
});

// ==========================================
// API - SUBIDA MULTIMEDIA
// ==========================================

app.post(
    "/api/media",
    authUpload,
    upload.single("file"),
    async (req, res, next) => {
        if (!req.file) {
            return res.status(400).json({
                error: "Adjunta el archivo en el campo 'file'."
            });
        }

        try {
            if (!(await validSignature(req.file))) {
                await fs.promises.unlink(req.file.path).catch(() => {});

                return res.status(415).json({
                    error: "El contenido no coincide con el tipo declarado o no es seguro."
                });
            }

            res.status(201).json({
                message: "Archivo recibido correctamente.",
                item: {
                    id: req.file.filename,
                    url: `/media/${encodeURIComponent(req.file.filename)}`,
                    mimeType: req.file.mimetype,
                    size: req.file.size
                }
            });
        } catch (error) {
            next(error);
        }
    }
);

// ==========================================
// ENTREGA MULTIMEDIA Y CACHE HTTP
// ==========================================

app.get("/media/:filename", async (req, res, next) => {
    const filePath = storedPath(req.params.filename);

    if (!filePath) {
        return res.status(404).json({
            error: "Recurso multimedia no encontrado."
        });
    }

    try {
        const stats = await fs.promises.stat(filePath);

        if (!stats.isFile()) {
            return res.status(404).json({
                error: "Recurso multimedia no encontrado."
            });
        }

        const etag = `"${stats.size.toString(16)}-${Math.trunc(stats.mtimeMs).toString(16)}"`;

        res.set({
            "Cache-Control": "public, max-age=31536000, immutable",
            "Content-Length": String(stats.size),
            "ETag": etag,
            "Last-Modified": stats.mtime.toUTCString(),
            "X-Content-Type-Options": "nosniff"
        });

        if (req.get("if-none-match") === etag) {
            return res.status(304).end();
        }

        const modifiedSince = req.get("if-modified-since");

        if (
            modifiedSince &&
            new Date(modifiedSince).getTime() >=
            Math.floor(stats.mtimeMs / 1000) * 1000
        ) {
            return res.status(304).end();
        }

        const mime = mimeByExtension.get(
            path.extname(filePath).toLowerCase()
        );

        if (mime) res.type(mime);

        await pipeline(fs.createReadStream(filePath), res);
    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                error: "Recurso no encontrado."
            });
        }

        next(error);
    }
});

// ==========================================
// RUTA PRINCIPAL
// ==========================================

app.get("/", (req, res) => {
    res.redirect(302, "/inicioSesion.html");
});



/* ==========================================
   ORACLE - LISTADO DE FACTURAS
========================================== */

// GET: listar facturas con el nombre del cliente
app.get("/api/facturas", async (req, res) => {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(`
            SELECT
                F.FACTURA_ID,
                F.NUMERO,
                F.CLIENTE_ID,
                C.RAZON_SOCIAL,
                F.FECHA_EMISION,
                F.FECHA_VENCIMIENTO,
                F.BASE_IMPONIBLE,
                F.TOTAL_IVA,
                F.TOTAL_FACTURA,
                F.ESTADO
            FROM FACTURA F
            INNER JOIN CLIENTE C
                ON C.CLIENTE_ID = F.CLIENTE_ID
            ORDER BY F.FACTURA_ID DESC
        `);

        const facturas = result.rows.map(row => ({
            factura_id: row[0],
            numero: row[1],
            cliente_id: row[2],
            cliente: row[3],
            fecha_emision: row[4],
            fecha_vencimiento: row[5],
            base_imponible: row[6],
            total_iva: row[7],
            total_factura: row[8],
            estado: row[9]
        }));

        res.set("Cache-Control", "no-store");

        res.json({
            status: "ok",
            total: facturas.length,
            facturas
        });

    } catch (error) {
        console.error("[Oracle facturas GET]", error);

        res.status(500).json({
            status: "error",
            message: "No se pudieron consultar las facturas."
        });

    } finally {
        if (connection) await connection.close();
    }
});



// ==========================================
// ERRORES 404 Y GESTIÓN DE ERRORES
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        error: "Ruta no encontrada."
    });
});

app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(
            err.code === "LIMIT_FILE_SIZE" ? 413 : 400
        ).json({
            error: err.code === "LIMIT_FILE_SIZE"
                ? "Máximo 20 MB por archivo."
                : err.message
        });
    }

    if (err.message?.startsWith("Formato no permitido")) {
        return res.status(415).json({
            error: err.message
        });
    }

    if (err.status === 404) {
        return res.status(404).json({
            error: "Recurso no encontrado."
        });
    }

    console.error("[Netherwave]", err);

    res.status(500).json({
        error: "Error interno del servidor."
    });
});

// ==========================================
// INICIO DEL SERVIDOR
// ==========================================

app.listen(PORT, () => {
    console.log(
        `Netherwave ERP disponible en http://localhost:${PORT}`
    );
});