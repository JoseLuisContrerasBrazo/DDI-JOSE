"""
Netherwave ERP - Sprint 3: sintetiza el sonido ambiental del reproductor multimedia.

Genera 'ambiente.wav' (estéreo, 44,1 kHz, 16 bits, 8 s) con un acorde sostenido en La
(La, Mi, Si, Do#) hecho solo con ondas sinusoidales y una reverberación sintética.
No usa grabaciones, samples ni música de terceros.

Uso:    python sintetizar-audio-ambiental.py
Requiere: Python 3 y NumPy.

Después se exporta con FFmpeg (ver PROCESADO-AUDIO-VIDEO.md):
    ffmpeg -i ambiente.wav -c:a libmp3lame -b:a 96k -joint_stereo 1 -map_metadata -1 ambiente-netherwave.mp3
    ffmpeg -i ambiente.wav -c:a libvorbis  -b:a 96k -map_metadata -1 ambiente-netherwave.ogg
"""
import wave
import numpy as np

SR = 44100            # frecuencia de muestreo (Hz)
DURACION = 8.0        # igual que el vídeo, para que el reproductor los sincronice
N = int(SR * DURACION)
t = np.arange(N) / SR


def voz(frecuencia, amplitud, lfo_hz, lfo_fase, desafine, panorama):
    """Una nota: dos sinusoides ligeramente desafinadas (efecto coro) con un 'respirar' lento."""
    respirar = 0.65 + 0.35 * np.sin(2 * np.pi * lfo_hz * t + lfo_fase)
    onda = np.sin(2 * np.pi * (frecuencia - desafine) * t) + np.sin(2 * np.pi * (frecuencia + desafine) * t + 0.8)
    onda += 0.28 * np.sin(2 * np.pi * 2 * frecuencia * t + 1.1)      # un armónico suave
    s = amplitud * respirar * onda
    return s * (1 - panorama), s * (1 + panorama)                    # reparto izquierda/derecha


# (frecuencia Hz, amplitud, LFO Hz, fase LFO, desafine Hz, panorama)
NOTAS = [
    (110.00, 0.50, 0.13, 0.0, 0.25, -0.30),   # La2
    (164.81, 0.45, 0.17, 1.6, 0.30, 0.25),    # Mi3
    (220.00, 0.60, 0.11, 3.1, 0.35, -0.15),   # La3
    (246.94, 0.36, 0.19, 4.4, 0.30, 0.35),    # Si3
    (277.18, 0.34, 0.14, 2.2, 0.40, -0.35),   # Do#4
    (329.63, 0.42, 0.16, 5.3, 0.35, 0.20),    # Mi4
    (440.00, 0.30, 0.21, 0.9, 0.45, 0.10),    # La4
    (880.00, 0.06, 0.27, 2.7, 0.50, -0.20),   # La5 (brillo)
]
izq = np.zeros(N)
der = np.zeros(N)
for nota in NOTAS:
    l, r = voz(*nota)
    izq += l
    der += r


def reverberacion(x, semilla, mezcla=0.35):
    """Reverb sintética: convolución con ruido de caída exponencial (1,6 s), distinto en cada canal."""
    g = np.random.default_rng(semilla)
    m = int(SR * 1.6)
    h = g.standard_normal(m) * np.exp(-(np.arange(m) / SR) / 0.38)
    h[0] = 0
    h /= np.sqrt((h ** 2).sum())
    largo = len(x) + len(h)
    cola = np.fft.irfft(np.fft.rfft(x, largo) * np.fft.rfft(h, largo), largo)[:len(x)]
    return (1 - mezcla) * x + mezcla * cola


izq = reverberacion(izq, 11)
der = reverberacion(der, 23)

# Fundido de entrada (0,35 s) y de salida (0,9 s): se reproduce una sola vez junto al vídeo
fundido = np.ones(N)
fe, fs = int(0.35 * SR), int(0.9 * SR)
fundido[:fe] = np.sin(np.linspace(0, np.pi / 2, fe)) ** 2
fundido[-fs:] = np.cos(np.linspace(0, np.pi / 2, fs)) ** 2
y = np.stack([izq * fundido, der * fundido], axis=1)

y -= y.mean(axis=0)                 # sin componente continua (offset DC = 0)
y *= 0.355 / np.abs(y).max()        # pico a -9 dBFS: sonido de fondo suave (~ -19,5 LUFS)

with wave.open("ambiente.wav", "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((y * 32767).astype("<i2").tobytes())
print("ambiente.wav generado:", N, "muestras")
