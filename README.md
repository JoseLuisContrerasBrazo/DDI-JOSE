# Netherwave ERP

Proyecto frontend HTML/CSS/JavaScript con servidor Node.js + Express para entrega estática y gestión técnica de recursos multimedia.

## Requisitos

- Node.js 20 o superior
- npm

## Inicio rápido

Desde la carpeta raíz del repositorio:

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

Abre `http://localhost:3000`.

## Acceso de demostración

El rol se identifica a partir del correo y la contraseña introducidos. Para probar los perfiles con rapidez, el campo **Perfil de demostración** rellena el correo de la cuenta elegida; la contraseña hay que escribirla. Las cuentas de demostración usan la contraseña `12345678`:

| Perfil | Correo |
|---|---|
| Administrador | `admin@netherwave.com` |
| Gerente | `gerente@netherwave.com` |
| Administración | `administracion@netherwave.com` |
| Almacén | `almacen@netherwave.com` |

El rol determina la página inicial y los módulos visibles. Las contraseñas no se guardan en texto plano: `roles.js` y `localStorage` solo contienen un hash SHA-256 con una sal aleatoria por usuario, y las cuentas guardadas por versiones anteriores se convierten automáticamente. Aun así, esta autenticación es únicamente una simulación frontend. **No debe utilizarse en producción**: una versión real necesita backend de autenticación, un algoritmo de hash lento (bcrypt o Argon2), sesiones seguras y autorización en el servidor.

## API multimedia

- `GET /api/health`: estado del servicio.
- `GET /api/media`: listado de metadatos de medios.
- `POST /api/media`: subida multipart mediante el campo `file`.
- `GET /media/:filename`: entrega de un archivo almacenado.

Para proteger las subidas en un entorno público, configura `MEDIA_UPLOAD_TOKEN` en `.env`. No publiques el archivo `.env`.

## Estructura relevante

- `netherwave-HTML-CSS/`: frontend.
- `assets/`: recursos gráficos, imágenes, vídeo y animaciones.
- `storage/media/`: almacenamiento local de archivos recibidos por la API (no público).
- `server.js`: servidor Express.
- `docs/sprint-03/`: documentación técnica de T-3.6.

## Experiencia multimedia y accesibilidad

El dashboard incorpora un centro multimedia de demostración que reutiliza los recursos locales del proyecto:

- Reproductor de vídeo con controles propios para reproducir/pausar, buscar una posición, activar/silenciar y ajustar volumen.
- Vista de la animación vectorial del logotipo y de la animación de sincronización mediante sprite.
- Animaciones de entrada para indicadores y paneles, y crecimiento progresivo de las barras del gráfico.
- Avisos visuales no bloqueantes para operaciones de guardado, eliminación y exportación.
- Control **Reducir animaciones**, persistido en el navegador, además de soporte para `prefers-reduced-motion`.
- Transición breve al navegar entre páginas internas.

Los recursos se cargan desde `assets/anim/` y `assets/media/`; no se han añadido dependencias JavaScript externas ni nuevos recursos de terceros. Estas mejoras son de interfaz y demostración: no convierten los datos de ejemplo en información en tiempo real.

## Documentación

- [Documentación general del Sprint 3](DocumentacionSprint03.md)
- [T-3.6 — Backend & Media Delivery](docs/sprint-03/T-3.6-BACKEND-MEDIA-DELIVERY.md)
- [Procesado de vídeo y audio (MP4/WebM, MP3/OGG)](docs/sprint-03/PROCESADO-AUDIO-VIDEO.md)
- [Registro de licencias y procedencia](LICENSES.md)

## Alcance

La API implementa entrega y almacenamiento técnico de medios. El login y los permisos actuales son una demostración frontend; no constituyen autenticación ni autorización real en el servidor. Tampoco se añade lógica de negocio de servidor para clientes, productos o facturas.


## Correcciones de la revisión multimedia y configuración

- El gráfico de ventas fuerza la visibilidad de las etiquetas monetarias sobre cada barra para evitar que queden ocultas por el contenedor.
- La pestaña **Usuarios y Permisos** incorpora alta, edición y eliminación de usuarios, creación/eliminación de roles personalizados y matriz de permisos por módulo. Los roles personalizados se pueden asignar a usuarios y se aplican en el login de demostración.
- Las pestañas **Impuestos y Divisas**, **Seguridad y Notificaciones** e **Integraciones API** disponen de formularios y guardado local en el navegador.
- El vídeo de login es una animación de red digital generada por código (`docs/sprint-03/generar-video-fondo.py`), con el logotipo y el nombre de Netherwave a la izquierda y en bucle perfecto de 8 segundos. Se exporta a 30 FPS sin pista de audio en WebM (VP9, 350 kbps, 342 KB) y MP4 (H.264, 500 kbps, 515 KB). El sonido ambiental es un recurso aparte, en OGG y MP3, que el reproductor del centro multimedia sincroniza con el vídeo. El login mantiene el vídeo silenciado automáticamente por las restricciones habituales de reproducción automática; el reproductor del centro multimedia permite activar el sonido manualmente.
- La configuración de usuarios, roles y preferencias utiliza `localStorage`; sigue siendo una demostración frontend y no un sistema multiusuario seguro de producción.


## Documentación organizada
La documentación separada por áreas está en [`documentacion/README.md`](documentacion/README.md): DDI, PI y diseño de base de datos (BD).
