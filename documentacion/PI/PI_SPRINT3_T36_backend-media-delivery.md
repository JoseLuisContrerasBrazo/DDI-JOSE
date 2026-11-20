# T-3.6 — Configuración de entrega de medios en servidor, rutas estáticas y cabeceras caché

**Responsable:** José Luis Contreras  
**Rol:** Backend & Media Delivery Lead  
**Tecnología:** Node.js + Express  
**Duración planificada:** 4 horas  
**Dependencia:** T-3.1

## Objetivo

Integrar en la versión actual de Netherwave un servidor HTTP que entregue el frontend y los recursos estáticos, y que proporcione una API técnica para recibir, consultar y servir archivos multimedia. La implementación no sustituye la lógica funcional del ERP ni introduce persistencia de negocio.

## Integración con el proyecto actualizado

El servidor utiliza la estructura existente:

- `netherwave-HTML-CSS/`: páginas HTML, CSS y JavaScript del frontend.
- `assets/`: recursos multimedia, imágenes, SVG y animaciones del proyecto.
- `storage/media/`: archivos recibidos mediante la API. Se mantiene fuera de la raíz pública.
- `server.js`: configuración de Express y endpoints.
- `package.json`: dependencias y comandos de ejecución.

Se conservan las páginas, scripts, estilos y recursos del ZIP actualizado. El servidor se añade como capa de entrega, sin reemplazar el contenido más reciente del equipo.

## Endpoints

| Método | Ruta | Función |
|---|---|---|
| GET | `/` | Redirige a `inicioSesion.html` |
| GET | `/api/health` | Comprueba que el servicio está activo |
| GET | `/api/media` | Devuelve metadatos de los medios almacenados |
| POST | `/api/media` | Recibe un archivo multipart en el campo `file` |
| GET | `/media/:filename` | Entrega un archivo almacenado |

## Entrega estática y caché HTTP

- Las páginas HTML se entregan con `Cache-Control: no-cache, max-age=0, must-revalidate`, para que el navegador revalide el documento.
- Los recursos estáticos del frontend y `/assets` tienen políticas de caché diferenciadas.
- Express genera `ETag` y `Last-Modified` para los recursos estáticos.
- Los archivos multimedia subidos reciben `Cache-Control: public, max-age=31536000, immutable`, además de `ETag` y `Last-Modified`.
- Si la petición incluye un validador vigente (`If-None-Match` o `If-Modified-Since`), el endpoint de medios puede responder `304 Not Modified`.

## Recepción y seguridad básica

- Límite de subida: 20 MB y un archivo por petición.
- Tipos MIME permitidos: JPEG, PNG, WebP, GIF, SVG, MP4 y WebM.
- Los nombres de archivo se generan con UUID; no se utiliza directamente el nombre proporcionado por el cliente.
- Se comprueban firmas básicas de contenido para formatos ráster y vídeo. Para SVG se rechazan patrones activos habituales.
- El almacenamiento queda fuera de la carpeta pública y no se puede acceder directamente a él.
- Si `MEDIA_UPLOAD_TOKEN` está configurado, la subida requiere `Authorization: Bearer <token>`. Para despliegues públicos debe configurarse un token aleatorio robusto y HTTPS.

Estas comprobaciones son validación básica de formato, no sustituyen un antivirus, un análisis profundo de archivos ni un sistema completo de autorización.

## Instalación y ejecución

Requiere Node.js 20 o superior. Desde la carpeta raíz del proyecto:

```bash
npm install
```

En PowerShell:

```powershell
Copy-Item .env.example .env
npm start
```

En macOS/Linux:

```bash
cp .env.example .env
npm start
```

Abrir `http://localhost:3000`.

## Pruebas con curl

Comprobar el servicio:

```bash
curl -i http://localhost:3000/api/health
```

Consultar medios:

```bash
curl -i http://localhost:3000/api/media
```

Subir una imagen:

```bash
curl -i -X POST http://localhost:3000/api/media -F "file=@./imagen.webp"
```

Si se ha configurado `MEDIA_UPLOAD_TOKEN`:

```bash
curl -i -X POST http://localhost:3000/api/media \
  -H "Authorization: Bearer TU_TOKEN" \
  -F "file=@./imagen.webp"
```

Solicitar un archivo usando el identificador devuelto por la subida:

```bash
curl -i http://localhost:3000/media/UUID.webp
```

Comprobar revalidación HTTP:

```bash
curl -i http://localhost:3000/media/UUID.webp -H 'If-None-Match: "ETAG_DEVUELTO"'
```

Sustituir `UUID.webp` y `ETAG_DEVUELTO` por los valores reales de la respuesta.

## Límites y siguientes pasos

- El almacenamiento actual es local; para producción se recomienda almacenamiento de objetos o volumen persistente.
- La subida requiere completar autenticación y autorización de usuarios, limitación de frecuencia, monitorización, copias de seguridad y política de retención.
- La API es una capa técnica de entrega multimedia; la integración con formularios o administración visual del ERP queda fuera del alcance de T-3.6.
- La instalación de dependencias y las pruebas HTTP deben ejecutarse en el equipo de desarrollo antes de dar por validado el despliegue.
