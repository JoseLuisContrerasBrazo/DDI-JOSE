# Sprint 3 — Procesado de vídeo y audio

**Proyecto:** ERP Netherwave
**Tarea:** Procesar secuencias multimedia para la interfaz web: compresión, ajuste de tasas de bits (bitrate) y exportación en formatos abiertos multipropósito (MP4/WebM para vídeo, MP3/OGG para audio).
**Responsable:** Marco López Alonso

En este documento 1 KB son 1.024 bytes. Todas las cifras se han medido sobre los archivos reales con `ffprobe` y `ffmpeg`.

---

## 1. Punto de partida

| Versión del vídeo de login | Peso | Resolución | FPS | Bitrate de vídeo | Audio |
|---|---|---|---|---|---|
| Versión anterior (commit `5a776ab`) | 547 KB | 1280 × 720 | 60 | 557 kbps | No |
| Versión del equipo (commit `50d82aa`) | 1.530 KB | 1280 × 720 | 60 | 1.562 kbps | AAC 128 kbps |

Problemas detectados en la versión del equipo:

1. **Peso:** casi tres veces más que la versión anterior, sin que un fondo tapado por una capa oscura lo necesitara.
2. **Contenido:** el nombre del producto aparecía partido en dos líneas («NET» / «HERWAVE»), unas barras diagonales lo cruzaban y había un panel con textos y cifras en inglés que no correspondían a la aplicación.
3. **Sin formato WebM:** solo existía el MP4.
4. **La pista de audio no suena.** Es una señal constante, sin ondas: el análisis da un desplazamiento de continua (offset DC) de +0,9475, el 100 % de la energía por debajo de 20 Hz y una sonoridad de −32,4 LUFS. Un altavoz no puede reproducir una señal constante, por eso no se oye nada. Su volumen "RMS" de −0,5 dBFS engaña: viene del propio desplazamiento, no de sonido.
5. **Sin audio en MP3/OGG**, que es lo que pide la tarea.
6. **Póster roto:** una regla de `main.css` apuntaba a `login-red-digital-poster.webp`, un archivo que no existe (error 404).

---

## 2. Vídeo

### 2.1 Nuevo vídeo de origen

Como el contenido del vídeo tenía errores y no se conservaban los archivos de origen, se ha generado una animación nueva con el script `docs/sprint-03/generar-video-fondo.py` (Python con NumPy y Pillow):

- Red digital en azul marino y cian: rejilla que se desplaza, nodos conectados en movimiento, paquetes de datos que viajan entre nodos y dos ondas luminosas.
- **Marca a la izquierda**: el símbolo del logotipo del proyecto (`assets/svg/netherwave-logo.svg`), el nombre NETHERWAVE en una sola línea y el lema «ERP · BUSINESS MANAGEMENT», en tipografía Inter. Lleva un halo cian que pulsa suavemente y un brillo que recorre el nombre una vez por bucle, y la red se atenúa detrás para que ninguna línea cruce las letras.
- **Colocada donde siempre se ve**: el vídeo se recorta según la forma de la pantalla (`object-fit: cover`) y el formulario tapa el centro. La marca ocupa la franja x = 195–405 del vídeo, que queda visible al lado del formulario en todas las pantallas habituales: Full HD, portátiles 16:9 y 16:10, monitores 5:4 de aula y proyectores 4:3 (ver apartado 6).
- **Bucle perfecto de 8 segundos**: todo el movimiento se repite exactamente cada 8 s, así que no hace falta ningún fundido entre el final y el principio.
- Se dibuja al doble de resolución y se reduce, para que las líneas tengan los bordes suaves.
- El script genera un **máster sin pérdidas** (FFV1, 1280 × 720, 60 FPS, 480 fotogramas, unos 180 MB) y el póster. El máster no se sube al repositorio: se puede regenerar con el script.

Partir de un máster sin pérdidas permite medir la calidad de cada exportación con honestidad: se compara con el original perfecto, no con otro archivo ya comprimido.

### 2.2 Qué se decidió y por qué

| Decisión | Motivo |
|---|---|
| Sin pista de audio (`-an`) | El fondo del login va siempre silenciado; el sonido es un recurso aparte (apartado 3). |
| 30 FPS en lugar de 60 | En un fondo lento no se nota, y con el mismo bitrate cada fotograma recibe el doble de datos (ver tabla). |
| Dos pasadas | El codificador analiza el vídeo primero y reparte mejor los datos donde hay más movimiento. |
| WebM (VP9) a 350 kbps y MP4 (H.264) a 500 kbps | Se busca la misma calidad en los dos (SSIM ≈ 0,98). VP9 lo consigue con un 30 % menos de bitrate. |
| WebM primero en el HTML | El navegador usa la primera fuente que soporta; el MP4 queda para los que no leen WebM. |
| `-movflags +faststart` | Pone la información de inicio al principio del MP4, para que empiece a verse antes de descargarse entero. |
| `-map_metadata -1` | Elimina metadatos innecesarios. |

El peso sale de bitrate × duración: 350 kbps × 8 s = 2.800 kbit ≈ 342 KB, que es justo lo que pesa el WebM.

### 2.3 Pruebas de bitrate

Comparadas con el máster sin pérdidas, a 30 FPS. SSIM mide la similitud con el original (1 es idéntico; por encima de 0,95 se considera buena calidad) y PSNR la fidelidad en decibelios (más es mejor).

| Códec | Bitrate | FPS | Peso | SSIM | PSNR |
|---|---|---|---|---|---|
| H.264 (MP4) | 250 kbps | 30 | 264 KB | 0,9567 | 39,1 dB |
| H.264 (MP4) | 350 kbps | 30 | 368 KB | 0,9690 | 40,7 dB |
| H.264 (MP4) | **500 kbps** | 30 | **515 KB** | **0,9792** | **42,5 dB** |
| H.264 (MP4) | 700 kbps | 30 | 704 KB | 0,9844 | 44,2 dB |
| H.264 (MP4) | 500 kbps | 60 | 545 KB | 0,9666 | 39,6 dB |
| VP9 (WebM) | 250 kbps | 30 | 246 KB | 0,9699 | 41,3 dB |
| VP9 (WebM) | **350 kbps** | 30 | **342 KB** | **0,9778** | **42,7 dB** |
| VP9 (WebM) | 500 kbps | 30 | 488 KB | 0,9840 | 44,4 dB |
| VP9 (WebM) | 700 kbps | 30 | 687 KB | 0,9878 | 45,8 dB |

Conclusiones:

- **VP9 es más eficiente que H.264**: con 350 kbps llega prácticamente a la misma calidad (0,9778) que H.264 con 500 kbps (0,9792): un 30 % menos de bitrate y un tercio menos de peso.
- **A partir de esa calidad, subir el bitrate compensa poco**: pasar el WebM de 350 a 700 kbps duplica el peso para ganar solo 0,01 de SSIM.
- **30 FPS vale más que 60 FPS al mismo bitrate**: el MP4 a 60 FPS pesa más (545 frente a 515 KB) y tiene peor calidad (0,9666 frente a 0,9792), porque reparte los mismos datos entre el doble de fotogramas.
- **El nombre se mantiene nítido**: medido solo en la zona de la marca, el SSIM es de 0,976 en el WebM y en el MP4, y a ojo las letras se ven limpias en los dos.
- **A ojo**, el WebM suaviza un poco los enlaces más tenues de la red. Queda tapado por la capa oscura del login.
- **El bucle no tiene salto**: la diferencia media entre el último y el primer fotograma es de 0,90 sobre 255 en el WebM y de 1,12 en el MP4, del mismo orden que el cambio normal entre dos fotogramas seguidos (0,55 de media).

### 2.4 Comandos

```
# 1. Generar el máster sin pérdidas y el póster
python generar-video-fondo.py

# 2. WebM (VP9), dos pasadas
ffmpeg -y -i video-fondo-master.mkv -an -vf "fps=30" -pix_fmt yuv420p -c:v libvpx-vp9 -b:v 350k -row-mt 1 -cpu-used 1 -deadline good -pass 1 -f webm NUL
ffmpeg -y -i video-fondo-master.mkv -an -vf "fps=30" -pix_fmt yuv420p -c:v libvpx-vp9 -b:v 350k -row-mt 1 -cpu-used 1 -deadline good -pass 2 -map_metadata -1 -fflags +bitexact login-netherwave-ambient.webm

# 3. MP4 (H.264), dos pasadas
ffmpeg -y -i video-fondo-master.mkv -an -vf "fps=30" -pix_fmt yuv420p -c:v libx264 -profile:v high -preset slower -b:v 500k -pass 1 -f mp4 NUL
ffmpeg -y -i video-fondo-master.mkv -an -vf "fps=30" -pix_fmt yuv420p -c:v libx264 -profile:v high -preset slower -b:v 500k -pass 2 -movflags +faststart -map_metadata -1 -fflags +bitexact login-netherwave-ambient.mp4
```

En Windows la primera pasada escribe en `NUL`; en Linux o macOS se usa `/dev/null`. El póster se guarda como `login-netherwave-poster.webp`.

---

## 3. Audio

### 3.1 Creación

El sonido ambiental es un recurso original, sin material de terceros: un acorde sostenido en La (notas La, Mi, Si y Do sostenido) hecho con ondas sinusoidales y una reverberación sintética. Lo genera el script `docs/sprint-03/sintetizar-audio-ambiental.py` (Python con NumPy), que produce `ambiente.wav`: 8 s, estéreo, 44,1 kHz. Dura lo mismo que el vídeo para que el reproductor los sincronice.

Ajustes de nivel: pico de −9 dBFS y sonoridad de −19,4 LUFS, un nivel de fondo suave. Se elimina cualquier componente continua. Con el volumen por defecto del reproductor (0,7) queda aún más suave.

### 3.2 Comparación con el audio anterior

| | Audio del equipo (AAC dentro del MP4) | Audio nuevo |
|---|---|---|
| Contenido | Señal constante | Acorde en La |
| Offset DC | +0,9475 | 0,0000 |
| Energía por debajo de 20 Hz | 100 % | 0 % |
| Notas dominantes | Ninguna | 110, 165, 247 y 330 Hz |
| Sonoridad | −32,4 LUFS | −19,4 LUFS |
| Pico | 0,0 dBFS | −9,0 dBFS |

### 3.3 Exportación a MP3 y OGG

| Bitrate | MP3 | OGG (Vorbis) |
|---|---|---|
| 64 kbps | 63 KB | 35 KB |
| **96 kbps** | **94 KB** | **49 KB** |
| 128 kbps | 126 KB | 62 KB |

Se elige **96 kbps**. El MP3 usa un bitrate constante, así que siempre gasta el bitrate pedido; Vorbis es variable y, con un sonido tan simple, gasta solo unos 50 kbps reales, por eso pesa la mitad. Tras la exportación se comprobó que la sonoridad (−19,9 LUFS en MP3 y −19,4 en OGG) y las notas se mantienen.

```
python sintetizar-audio-ambiental.py
ffmpeg -y -i ambiente.wav -c:a libmp3lame -b:a 96k -joint_stereo 1 -map_metadata -1 -id3v2_version 0 -write_xing 0 ambiente-netherwave.mp3
ffmpeg -y -i ambiente.wav -c:a libvorbis -b:a 96k -map_metadata -1 ambiente-netherwave.ogg
```

---

## 4. Integración en la web

**Vídeo** (inicio de sesión y reproductor del dashboard). El navegador usa la primera fuente que soporta:

```html
<video muted loop playsinline poster="../assets/media/login-netherwave-poster.webp">
  <source src="../assets/media/login-netherwave-ambient.webm" type="video/webm">
  <source src="../assets/media/login-netherwave-ambient.mp4" type="video/mp4">
</video>
```

**Audio** (reproductor del dashboard), sin controles propios: lo gobiernan los botones del reproductor.

```html
<audio id="nwMediaAudio" preload="metadata" muted>
  <source src="../assets/media/ambiente-netherwave.ogg" type="audio/ogg">
  <source src="../assets/media/ambiente-netherwave.mp3" type="audio/mpeg">
</audio>
```

En `app.js` se añadió un bloque que mantiene el audio sincronizado con el vídeo: lo reproduce y lo pausa con él, copia su volumen y su estado de silencio, sigue sus saltos de posición y lo detiene al terminar. Si se separan más de 0,3 s, lo recoloca. El sonido solo se oye cuando el usuario pulsa reproducir y activa el sonido.

También se corrigió la ruta del póster de respaldo en `main.css`.

**Logotipo también en el formulario.** Además de en el vídeo, la cabecera del formulario muestra el logotipo `assets/svg/netherwave-logo.svg`, el mismo de la barra lateral. En móvil el vídeo no se reproduce y sus laterales quedan recortados, así que la marca del vídeo no se ve; el logotipo del formulario sí. Además, los lectores de pantalla lo leen por su texto alternativo, cosa que no pueden hacer con el texto de un vídeo.

```html
<img class="login__logo" src="../assets/svg/netherwave-logo.svg"
     alt="Netherwave — ERP Business Management" width="220" height="59">
```

---

## 5. Resultados

| | Antes (equipo) | Después | Cambio |
|---|---|---|---|
| Vídeo que descarga el navegador | 1.530 KB (MP4) | 342 KB (WebM) | −78 % |
| Vídeo alternativo | — | 515 KB (MP4) | −66 % frente a 1.530 KB |
| Frente a la versión anterior (`5a776ab`, 547 KB) | | 342 KB (WebM) | −37 % |
| FPS | 60 | 30 | |
| Contenido | Nombre partido, barras diagonales, panel en inglés | Red digital con el logotipo y el nombre en una línea, bucle perfecto | |
| Póster | 51 KB, y 404 en el CSS | 26 KB, sin errores | −49 % |
| Pista de audio en el vídeo | AAC 128 kbps, inaudible | Ninguna | |
| Formatos de vídeo | MP4 | WebM y MP4 | |
| Formatos de audio | Ninguno separado | OGG (49 KB) y MP3 (94 KB), audibles | |

---

## 6. Verificación

Se probó en un navegador automatizado (Chromium), con las páginas servidas por un servidor que soporta peticiones por rangos:

- El login y el reproductor del dashboard eligen el WebM, y el reproductor elige el OGG. No hay errores ni 404 en ninguna pantalla.
- Vídeo y audio duran 8 s. Con el sonido activado avanzan juntos, con un desfase por debajo de 0,3 s, que no se percibe porque el sonido es un fondo continuo sin golpes que coincidan con la imagen.
- Silenciar, cambiar el volumen, pausar, saltar de posición y terminar el vídeo se reflejan en el audio.
- Las alternativas MP4 y MP3 solo se han verificado con `ffprobe`, porque el navegador de pruebas elige antes WebM y OGG.
- La marca del vídeo se ve entera y sin quedar tapada por el formulario en 1920 × 1080, 1440 × 900, 1366 × 768, 1280 × 1024 y 1024 × 768.

---

## 7. Limitaciones

- La calidad se midió con SSIM y PSNR, no con VMAF, y se comprobó a ojo. Un SSIM alto no sustituye a mirar el vídeo.
- Para saltar de posición en un audio, el servidor debe aceptar peticiones por rangos. Live Server, `npm start` y GitHub Pages las aceptan; el servidor `http.server` de Python no.
- El vídeo antiguo de 1.530 KB sigue en el historial de Git aunque ya no esté en el proyecto. Quitarlo exigiría reescribir el historial compartido del equipo, y no compensa por 1,5 MB.
