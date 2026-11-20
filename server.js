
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
