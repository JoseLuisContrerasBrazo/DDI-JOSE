# LICENSES.md

## Registro de recursos multimedia — ERP Netherwave

Este documento registra la autoría, procedencia y situación de licencia de los recursos gráficos creados para la identidad visual de ERP Netherwave.

Los siguientes recursos SVG son diseños originales preparados específicamente para este proyecto, con asistencia de IA en el proceso de diseño. No proceden de bancos de iconos ni de paquetes gráficos externos.

## Logotipo

| Campo | Información |
|---|---|
| Archivo | `netherwave-logo.svg` |
| Autoría del diseño | José Luis Contreras Brazo, con asistencia de IA |
| Procedencia | Diseño original para ERP Netherwave, basado en la propuesta visual seleccionada por el equipo |
| Formato | SVG |
| Licencia de distribución | Pendiente de aprobación del equipo |
| Ubicación | `assets/svg/netherwave-logo.svg` |

## Iconos de navegación

| Archivo | Uso | Autoría del diseño | Procedencia | Licencia |
|---|---|---|---|---|
| `inicio.svg` | Inicio / Dashboard | José Luis Contreras Brazo, con asistencia de IA | Diseño original para ERP Netherwave | Pendiente de aprobación del equipo |
| `clientes.svg` | Clientes | José Luis Contreras Brazo, con asistencia de IA | Diseño original para ERP Netherwave | Pendiente de aprobación del equipo |
| `productos.svg` | Productos | José Luis Contreras Brazo, con asistencia de IA | Diseño original para ERP Netherwave | Pendiente de aprobación del equipo |
| `facturas.svg` | Facturas | José Luis Contreras Brazo, con asistencia de IA | Diseño original para ERP Netherwave | Pendiente de aprobación del equipo |
| `configuracion.svg` | Configuración | José Luis Contreras Brazo, con asistencia de IA | Diseño original para ERP Netherwave | Pendiente de aprobación del equipo |
| `cerrar-sesion.svg` | Cerrar sesión | José Luis Contreras Brazo, con asistencia de IA | Diseño original para ERP Netherwave | Pendiente de aprobación del equipo |

## Recursos externos y tipografía

- No se han incorporado iconos descargados de bibliotecas externas en los recursos SVG enumerados.
- La tipografía **Inter** se carga desde Google Fonts mediante CSS. Consulta la licencia y condiciones de distribución de la familia tipográfica en el repositorio oficial: https://github.com/rsms/inter.
- Si se añaden nuevos recursos externos, deberán registrarse aquí indicando nombre del archivo, autor, fuente, licencia y enlace de origen.

## Consideraciones

- Los recursos vectoriales están ubicados en `assets/svg/`.
- Los SVG son diseños fuente originales. La optimización/minificación técnica final debe ser revisada y coordinada con el responsable de Multimedia.
- La licencia definitiva de distribución de los recursos propios queda pendiente de aprobación del equipo. No se atribuye una licencia MIT, Apache u otra sin acuerdo expreso.

**Proyecto:** ERP Netherwave  
**Sprint:** 3 — Tratamiento Multimedia y Optimización Web  
**Responsable de diseño e integración:** José Luis Contreras Brazo

## Fondo multimedia del inicio de sesión

| Archivo | Autoría | Procedencia | Formato / características | Licencia |
|---|---|---|---|---|
| `assets/media/login-netherwave-ambient.webm` | Animación: Marco López Alonso, con asistencia de IA · Logotipo: José Luis Contreras Brazo | Animación de red digital generada por código con el script `docs/sprint-03/generar-video-fondo.py` (rejilla, nodos, enlaces, paquetes de datos y ondas), con el símbolo del logotipo del proyecto, el nombre y el lema en tipografía Inter; sin imágenes ni vídeos de terceros | WebM, vídeo VP9, sin pista de audio, 1280 × 720, 30 FPS, 350 kbps, 8 segundos en bucle, 342 KB | Recurso original del proyecto; sujeto a las condiciones de distribución del repositorio |
| `assets/media/login-netherwave-ambient.mp4` | Animación: Marco López Alonso, con asistencia de IA · Logotipo: José Luis Contreras Brazo | La misma animación, exportada en MP4 como alternativa para navegadores sin WebM | MP4, vídeo H.264 (High), sin pista de audio, 1280 × 720, 30 FPS, 500 kbps, 8 segundos en bucle, 515 KB | Recurso original del proyecto; sujeto a las condiciones de distribución del repositorio |
| `assets/media/login-netherwave-poster.webp` | Marco López Alonso, con asistencia de IA | Primer fotograma de la animación, generado por el mismo script | WebP, 1280 × 720, 26 KB | Recurso original del proyecto; sujeto a las condiciones de distribución del repositorio |
| `assets/media/ambiente-netherwave.ogg` | Marco López Alonso, con asistencia de IA | Sonido ambiental sintetizado por código con el script `docs/sprint-03/sintetizar-audio-ambiental.py`; sin material de terceros | OGG (Vorbis), estéreo, 44,1 kHz, 96 kbps, 8 segundos, 49 KB | Recurso original del proyecto; sujeto a las condiciones de distribución del repositorio |
| `assets/media/ambiente-netherwave.mp3` | Marco López Alonso, con asistencia de IA | El mismo sonido ambiental, exportado en MP3 | MP3, estéreo, 44,1 kHz, 96 kbps, 8 segundos, 94 KB | Recurso original del proyecto; sujeto a las condiciones de distribución del repositorio |

### Audio ambiental

El sonido ambiental es un recurso independiente del vídeo, sintetizado por código (Python con NumPy): un acorde sostenido en La (notas La, Mi, Si y Do sostenido) con una reverberación sintética, generado específicamente para ERP Netherwave.

- No utiliza grabaciones, samples ni composiciones musicales de terceros.
- Se entrega en OGG (Vorbis) y MP3, a 96 kbps y en estéreo. El navegador usa el primero que sabe reproducir.
- Nivel de unos −19,5 LUFS, pico de −9 dBFS y sin componente continua, para que sea un sonido de fondo audible pero suave.
- El vídeo ya no incluye pista de audio. El sonido se reproduce sincronizado con él desde el reproductor multimedia del dashboard, solo cuando el usuario pulsa reproducir y activa el sonido.
- La reproducción automática del vídeo de login permanece silenciada para respetar las políticas de los navegadores.
- El script que genera el audio está en `docs/sprint-03/sintetizar-audio-ambiental.py`, de modo que el recurso es reproducible y trazable.

## Animaciones a partir de imágenes fijas

Recursos de la tarea Animaciones a partit de imagenes fijas del Sprint 3, ubicados en `assets/anim/`. Todas las animaciones parten de imágenes fijas; no se ha incorporado ningún vídeo ni GIF.

| Archivo | Autoría | Procedencia | Formato / características | Licencia |
|---|---|---|---|---|
| `frames/sync-01.png` … `sync-08.png` | Marcos Martínez Cossío, con asistencia de IA | Fotogramas originales generados por código a partir de formas geométricas, con la paleta de `scss/abstracts/_variables.scss` | PNG con transparencia, 96 × 96, 8 fotogramas | Pendiente de aprobación del equipo |
| `frames/kpi-01.png` … `kpi-06.png` | Marcos Martínez Cossío, con asistencia de IA | Fotogramas originales generados por código; estados de una tarjeta del panel | PNG con transparencia, 280 × 160, 6 fotogramas | Pendiente de aprobación del equipo |
| `sprite-sync.png` / `sprite-sync.webp` | Marcos Martínez Cossío | Hoja de sprites montada a partir de los 8 fotogramas anteriores | 768 × 96; WebP sin pérdida, 14,0 KB | Pendiente de aprobación del equipo |
| `sprite-kpi.png` / `sprite-kpi.webp` | Marcos Martínez Cossío | Hoja de sprites montada a partir de los 6 fotogramas anteriores | 1680 × 160; WebP sin pérdida, 16,9 KB | Pendiente de aprobación del equipo |
| `icons-sprite.svg` | Diseño: José Luis Contreras Brazo · Empaquetado: Marcos Martínez Cossío | Son los mismos iconos de `assets/svg/`, agrupados en un único archivo mediante etiquetas `<symbol>`. No se ha modificado ningún trazo | SVG, 6 símbolos de 24 × 24 | La misma que los iconos originales |
| `logo-netherwave-anim.svg` | Diseño: José Luis Contreras Brazo · Animación: Marcos Martínez Cossío | Copia exacta de `assets/svg/netherwave-logo.svg` con una hoja de estilos añadida. El dibujo no se ha modificado y el archivo original se mantiene intacto | SVG con animación CSS | La misma que el logotipo original |
| `anim.css` | Marcos Martínez Cossío | Hoja de estilos original para este proyecto | CSS | Pendiente de aprobación del equipo |
| `demo-animaciones.html` | Marcos Martínez Cossío | Página de demostración para la Sprint Review | HTML | Pendiente de aprobación del equipo |

### Tipografía

La familia **Inter**, ya registrada más arriba, aparece además rasterizada dentro de los fotogramas de la tarjeta de facturación. Se utiliza bajo la SIL Open Font License, que permite su uso y modificación siempre que la tipografía modificada no se venda por separado. Al estar dibujada dentro de una imagen, no se redistribuye el archivo de la fuente.

### Nota sobre contenido generado con asistencia de IA

Los fotogramas de `assets/anim/frames/` se han producido con asistencia de IA, mediante un script de Python que dibuja formas geométricas (círculos, arcos y rectángulos) con los colores de las variables del proyecto.

Se hace constar porque la ley reconoce la autoría de propiedad intelectual únicamente a personas físicas, y los términos de servicio de las herramientas de IA no siempre garantizan que lo generado esté libre de derechos de terceros. En este caso:

- No se ha utilizado ningún modelo generador de imágenes entrenado con obras ajenas. Los fotogramas son figuras geométricas dibujadas por código.
- No se ha copiado ningún logotipo, icono ni ilustración de terceros. El logotipo y los iconos son los que ya tenía el proyecto.
- El script que genera los fotogramas está a disposición del equipo, de modo que los recursos son reproducibles y trazables.

**Responsable de la tarea:** Marcos Martínez Cossío — Especialista en Interactividad

## Backend y almacenamiento multimedia

Las dependencias del servidor se declaran en `package.json`: Express, Helmet, Multer y dotenv. Consulta las licencias oficiales y las condiciones de las versiones instaladas antes de redistribuir el proyecto.

- Los archivos subidos mediante la API se guardan en `storage/media/`, fuera de la raíz pública.
- `storage/media/` se excluye del repositorio, salvo el archivo `.gitkeep`.
- Cualquier recurso externo nuevo debe registrarse indicando autor, fuente, licencia y enlace de origen.


## Incremento de interfaz multimedia — dashboard

La ampliación de experiencia multimedia del dashboard reutiliza recursos que ya estaban registrados en este documento (`assets/anim/` y `assets/media/login-netherwave-ambient.mp4` / `login-netherwave-poster.webp`). Se han añadido controles HTML/CSS/JavaScript y estilos de interacción propios del proyecto, sin incorporar bibliotecas, tipografías, imágenes ni vídeos externos nuevos. Por tanto, no se generan nuevas atribuciones de terceros en este incremento.


## Audio ambiental del vídeo de login

El audio ambiental ya no va dentro del MP4: es un recurso aparte (`assets/media/ambiente-netherwave.ogg` y `.mp3`), descrito en la sección «Audio ambiental» de este documento. No utiliza grabaciones, samples ni composiciones de terceros. La reproducción del vídeo de login permanece silenciada automáticamente; el reproductor multimedia interno permite activar el sonido mediante interacción del usuario.

## Vídeo de fondo del inicio de sesión (revisión del Sprint 3)

El vídeo anterior (`login-netherwave-ambient.mp4` de 1.530 KB) mostraba el nombre del producto partido en dos líneas («NET» / «HERWAVE»), unas barras diagonales que lo cruzaban y un panel con textos y cifras en inglés que no correspondían a la aplicación. Se ha sustituido por una animación nueva generada por código:

- Se genera con `docs/sprint-03/generar-video-fondo.py` (Python con NumPy y Pillow, y FFmpeg para el máster sin pérdidas).
- Muestra la marca a la izquierda: el símbolo del logotipo del proyecto (`assets/svg/netherwave-logo.svg`, diseño de José Luis Contreras Brazo), redibujado a partir de su trazo, y el nombre NETHERWAVE con el lema en tipografía **Inter**, que se usa bajo la SIL Open Font License. Al estar dibujada dentro de la imagen, no se redistribuye el archivo de la fuente.
- El formulario de acceso también muestra el logotipo SVG, para que la marca se vea en móvil, donde el vídeo no se reproduce y sus laterales quedan recortados.
- No usa imágenes ni vídeos de terceros. Los colores son los de la paleta del proyecto.
- El movimiento se repite exactamente cada 8 segundos, de modo que el bucle no tiene saltos.
- El script es reproducible: con los mismos parámetros genera el mismo resultado.
