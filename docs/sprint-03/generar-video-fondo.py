"""
Netherwave ERP - Sprint 3: genera el vídeo de fondo del inicio de sesión.

Dibuja por código una red digital en tonos azul marino y cian: rejilla que se desplaza,
nodos conectados que se mueven, paquetes de datos que viajan entre nodos y dos ondas
luminosas. A la izquierda muestra la marca: el símbolo del logotipo del proyecto
(assets/svg/netherwave-logo.svg), el nombre NETHERWAVE y el lema, en tipografía Inter.
La marca está dentro de la franja que queda visible al lado del formulario en todas las
pantallas habituales (de 4:3 a 21:9). No usa imágenes ni vídeos de terceros.

Todo el movimiento se repite exactamente cada 8 segundos, así que el vídeo hace un
bucle perfecto sin necesidad de fundidos entre el final y el principio.

Salida:
  video-fondo-master.mkv   máster sin pérdidas (FFV1), 1280 x 720, 60 FPS, 8 s
  poster.webp              primer fotograma, para el atributo poster del <video>

Uso:      python generar-video-fondo.py
Requiere: Python 3, NumPy, Pillow, FFmpeg instalado en el sistema y la tipografía Inter
          (Inter-ExtraBold y Inter-SemiBold, licencia SIL Open Font License). Si no está
          instalada, se descarga de https://github.com/rsms/inter/releases y se dejan los
          dos archivos .otf junto a este script.

Los MP4 y WebM finales se exportan a partir del máster con los comandos de
PROCESADO-AUDIO-VIDEO.md.
"""
import math
import os
import subprocess
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1280, 720          # resolución final
S = 2                     # superresolución: se dibuja al doble y se reduce (bordes suaves)
FPS = 60                  # el máster va a 60 FPS; la versión web se exporta a 30
T = 8.0                   # periodo del bucle en segundos
N = int(FPS * T)          # 480 fotogramas
TAU = 2 * math.pi

# Paleta del proyecto
AZUL = (37, 99, 235)      # #2563EB
CIELO = (56, 189, 248)    # #38BDF8
CIAN = (34, 211, 238)     # #22D3EE
NODO = (147, 210, 255)

rng = np.random.default_rng(2026)

# ---------------------------------------------------------------- fondo fijo
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
arriba, abajo = np.array([6, 12, 26], np.float32), np.array([10, 24, 48], np.float32)
FONDO = arriba + (abajo - arriba) * (yy / H)[..., None]


def resplandor(cx, cy, radio, color, fuerza):
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / radio
    return np.clip(1 - d, 0, 1)[..., None] ** 2 * np.array(color, np.float32) * fuerza


BRILLO_A = resplandor(0.20 * W, 0.78 * H, 0.60 * W, AZUL, 0.30)
BRILLO_B = resplandor(0.86 * W, 0.18 * H, 0.45 * W, CIELO, 0.16)
VINETA = (1 - 0.35 * np.clip(np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) - 0.35, 0, 1))[..., None]
TRAMA = rng.uniform(-0.5, 0.5, (H, W, 1)).astype(np.float32)   # tramado fijo: evita escalones en los degradados

# ---------------------------------------------------------------- red de nodos
def repartir(n, distancia_min):
    puntos = []
    while len(puntos) < n:
        p = rng.uniform([-40, -40], [W + 40, H + 40])
        if all(math.dist(p, q) >= distancia_min for q in puntos):
            puntos.append(p)
    return np.array(puntos)


BASE = repartir(54, 92)
AMPLITUD = rng.uniform(10, 28, (len(BASE), 2))
CICLOS = rng.integers(1, 3, (len(BASE), 2))          # 1 o 2 vueltas por periodo: bucle exacto
FASE = rng.uniform(0, TAU, (len(BASE), 2))
NUCLEOS = rng.choice(len(BASE), 6, replace=False)   # nodos principales con pulso
FASE_PULSO = rng.uniform(0, 1, len(NUCLEOS))
DIST_ENLACE = 200


def posiciones(t):
    fase = TAU * CICLOS * t / T + FASE
    return BASE + AMPLITUD * np.stack([np.cos(fase[:, 0]), np.sin(fase[:, 1])], axis=1)


# Paquetes de datos: viajan entre pares de nodos vecinos
pares = [(i, j) for i in range(len(BASE)) for j in range(i + 1, len(BASE))
         if math.dist(BASE[i], BASE[j]) < DIST_ENLACE * 0.85]
PAQUETES = [pares[k] for k in rng.choice(len(pares), 22, replace=False)]
PAQ_CICLOS = rng.integers(1, 3, len(PAQUETES))
PAQ_FASE = rng.uniform(0, 1, len(PAQUETES))


def onda(t, base_y, amp1, lon1, vel1, amp2, lon2, vel2, fase2):
    x = np.linspace(-20, W + 20, 340)
    y = (base_y + amp1 * np.sin(TAU * (x / W * lon1 - vel1 * t / T))
         + amp2 * np.sin(TAU * (x / W * lon2 + vel2 * t / T) + fase2))
    return list(zip(x, y))


ONDAS = [  # (parámetros, color, grosor)
    ((0.70 * H, 38, 1.4, 1, 15, 3.1, 2, 1.3), CIELO, 2.6),
    ((0.77 * H, 26, 1.0, -1, 11, 2.3, 2, 0.4), AZUL, 2.2),
]

# ---------------------------------------------------------------- marca (fija)
def buscar_fuente(nombre):
    carpeta = os.path.dirname(os.path.abspath(__file__))
    for ext in (".otf", ".ttf"):
        for ruta in (os.path.join(carpeta, nombre + ext),
                     f"/usr/share/fonts/opentype/inter/{nombre}{ext}",
                     os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "Windows", "Fonts", nombre + ext),
                     os.path.join("C:\\Windows", "Fonts", nombre + ext),
                     os.path.expanduser(f"~/Library/Fonts/{nombre}{ext}")):
            if os.path.exists(ruta):
                return ruta
    raise SystemExit(f"No se encuentra la tipografía {nombre}. Descarga Inter de "
                     "https://github.com/rsms/inter/releases y deja el archivo junto a este script.")


MARCA_CX, MARCA_ARRIBA = 300, 268     # centro horizontal y borde superior (franja segura: x 195-405)


def capa_marca():
    """Símbolo del logotipo + NETHERWAVE + lema, dibujados al doble de tamaño y reducidos."""
    img = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Símbolo: el mismo trazo del logotipo SVG (M18 82 c13 0 21-23 31-47 5-12 13-13 19 0 11 24 19 47 33 47)
    tramos = [((18, 82), (31, 82), (39, 59), (49, 35)),
              ((49, 35), (54, 23), (62, 22), (68, 35)),
              ((68, 35), (79, 59), (87, 82), (101, 82))]
    k = 0.9                                         # escala respecto al SVG
    ox, oy = MARCA_CX - 59.5 * k, MARCA_ARRIBA - 16 * k
    radio = 6 * k * S                                # grosor del trazo: 12 en el SVG
    inicio, fin = np.array([38, 189, 248]), np.array([29, 78, 216])   # degradado #38bdf8 -> #1d4ed8
    for p0, p1, p2, p3 in tramos:
        for u in np.linspace(0, 1, 500):
            x = (1-u)**3*p0[0] + 3*(1-u)**2*u*p1[0] + 3*(1-u)*u**2*p2[0] + u**3*p3[0]
            y = (1-u)**3*p0[1] + 3*(1-u)**2*u*p1[1] + 3*(1-u)*u**2*p2[1] + u**3*p3[1]
            g = np.clip(((x - 18) * 83 + (y - 82) * -60) / (83**2 + 60**2), 0, 1)
            color = tuple(int(c) for c in inicio + (fin - inicio) * g)
            cx, cy = (ox + x * k) * S, (oy + y * k) * S
            d.ellipse([cx - radio, cy - radio, cx + radio, cy + radio], fill=(*color, 255))

    def texto(cadena, fuente, espacio, linea_base, color):
        total = sum(fuente.getlength(c) for c in cadena) + espacio * (len(cadena) - 1)
        x = MARCA_CX * S - total / 2
        for c in cadena:
            d.text((x, linea_base * S), c, font=fuente, fill=color, anchor="ls")
            x += fuente.getlength(c) + espacio

    nombre = ImageFont.truetype(buscar_fuente("Inter-ExtraBold"), 27 * S)
    lema = ImageFont.truetype(buscar_fuente("Inter-SemiBold"), 9.6 * S)
    texto("NETHERWAVE", nombre, 0.05 * 27 * S, MARCA_ARRIBA + 103, (240, 247, 255, 255))
    texto("ERP · BUSINESS MANAGEMENT", lema, 0.22 * 9.6 * S, MARCA_ARRIBA + 122, (160, 182, 210, 255))
    return img.convert("RGBa").resize((W, H), Image.LANCZOS).convert("RGBA")


_marca = capa_marca()
_a = np.asarray(_marca, np.float32) / 255
MARCA_RGB, MARCA_ALFA = _a[..., :3] * 255, _a[..., 3:4]
_alfa_img = Image.fromarray((_a[..., 3] * 255).astype(np.uint8))
MARCA_HALO = np.asarray(_alfa_img.filter(ImageFilter.GaussianBlur(12)), np.float32)[..., None] / 255
MARCA_CLARO = np.asarray(_alfa_img.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(22)), np.float32)[..., None] / 255
MARCA_CLARO = np.clip(MARCA_CLARO * 2.2, 0, 1)                   # zona donde la red se atenúa
_cols = np.where(_a[..., 3].max(axis=0) > 0.05)[0]
MARCA_X0, MARCA_X1 = int(_cols.min()), int(_cols.max())


# ---------------------------------------------------------------- un fotograma
def fotograma(i):
    t = i / FPS
    capa = Image.new("RGB", (W * S, H * S))          # trazos nítidos, al doble de tamaño
    d = ImageDraw.Draw(capa, "RGBA")
    brillo = Image.new("RGB", (W, H))                # trazos gruesos que luego se difuminan
    b = ImageDraw.Draw(brillo, "RGBA")

    # Rejilla: se desplaza exactamente una celda por periodo
    celda = 64
    dx = (t / T) * celda
    for k in range(-1, W // celda + 2):
        x = (k * celda + dx) * S
        d.line([(x, 0), (x, H * S)], fill=(40, 80, 140, 70), width=S)
    for k in range(0, H // celda + 2):
        y = (k * celda) * S
        d.line([(0, y), (W * S, y)], fill=(40, 80, 140, 55), width=S)

    # Enlaces entre nodos cercanos
    p = posiciones(t)
    for a in range(len(p)):
        for c in range(a + 1, len(p)):
            dist = math.dist(p[a], p[c])
            if dist < DIST_ENLACE:
                alfa = int(200 * (1 - dist / DIST_ENLACE) ** 1.3)
                d.line([tuple(p[a] * S), tuple(p[c] * S)], fill=(*CIELO, alfa), width=S)

    # Nodos y pulsos de los nodos principales
    for k, (x, y) in enumerate(p):
        r = 2.2 * S
        d.ellipse([x * S - r, y * S - r, x * S + r, y * S + r], fill=(*NODO, 230))
    for n, k in enumerate(NUCLEOS):
        x, y = p[k]
        u = (2 * t / T + FASE_PULSO[n]) % 1.0           # 2 pulsos por periodo
        r = (5 + 18 * u) * S
        d.ellipse([x * S - r, y * S - r, x * S + r, y * S + r], outline=(*CIAN, int(170 * (1 - u))), width=S)
        b.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(*CIAN, 200))

    # Paquetes de datos con fundido en los extremos
    for n, (a, c) in enumerate(PAQUETES):
        u = (PAQ_CICLOS[n] * t / T + PAQ_FASE[n]) % 1.0
        x, y = p[a] + (p[c] - p[a]) * u
        alfa = math.sin(math.pi * u)
        r = 2.6 * S
        d.ellipse([x * S - r, y * S - r, x * S + r, y * S + r], fill=(220, 245, 255, int(255 * alfa)))
        b.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(*CIELO, int(220 * alfa)))

    # Ondas luminosas
    for params, color, grosor in ONDAS:
        puntos = onda(t, *params)
        d.line([(x * S, y * S) for x, y in puntos], fill=(*color, 235), width=int(grosor * S), joint="curve")
        b.line(puntos, fill=(*color, 255), width=14, joint="curve")

    # Composición final
    pulso = 1 + 0.15 * math.sin(TAU * t / T)
    nitido = np.asarray(capa.resize((W, H), Image.LANCZOS), np.float32)
    halo = np.asarray(brillo.filter(ImageFilter.GaussianBlur(9)), np.float32)
    img = (FONDO + BRILLO_A * pulso + BRILLO_B * (2 - pulso) + nitido + 0.55 * halo) * VINETA

    # Marca: se atenúa la red detrás, halo cian que pulsa 2 veces por periodo y la marca encima
    img = img * (1 - 0.75 * MARCA_CLARO)
    img = img + MARCA_HALO * np.array(CIELO, np.float32) * (0.42 + 0.14 * math.sin(TAU * 2 * t / T))
    img = img * (1 - MARCA_ALFA) + MARCA_RGB * MARCA_ALFA
    # Brillo que recorre la marca una vez por periodo (entre el 25 % y el 60 % del bucle)
    u = (t / T - 0.25) / 0.35
    if 0 <= u <= 1:
        xs = MARCA_X0 - 70 + (MARCA_X1 - MARCA_X0 + 140) * u
        banda = np.exp(-(((xx + 0.45 * (yy - 330)) - xs) / 16) ** 2)[..., None]
        img = img + banda * MARCA_ALFA * 90
    img = img + TRAMA
    return np.clip(np.rint(img), 0, 255).astype(np.uint8)


def main():
    ffmpeg = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-c:v", "ffv1", "-pix_fmt", "yuv444p", "video-fondo-master.mkv"],
        stdin=subprocess.PIPE)
    with Pool() as pool:
        for i, frame in enumerate(pool.imap(fotograma, range(N), chunksize=4)):
            if i == 0:
                Image.fromarray(frame).save("poster.webp", quality=80, method=6)
            ffmpeg.stdin.write(frame.tobytes())
    ffmpeg.stdin.close()
    ffmpeg.wait()
    print(f"Generados {N} fotogramas: video-fondo-master.mkv y poster.webp")


if __name__ == "__main__":
    main()
