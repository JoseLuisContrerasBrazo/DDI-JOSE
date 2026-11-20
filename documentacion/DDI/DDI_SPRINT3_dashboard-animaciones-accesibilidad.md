# DDI — Sprint 3: dashboard, animaciones y accesibilidad

## Objetivo
Mejorar la presentación del dashboard mediante movimiento moderado, recursos multimedia reutilizados y controles de accesibilidad.

## Trabajo documentado
- Animaciones escalonadas de indicadores KPI, paneles y barras del gráfico.
- Integración de reproductor HTML5 con controles propios de reproducción, posición, volumen y silencio.
- Presentación del logotipo SVG animado y del sprite de sincronización existente.
- Notificaciones no bloqueantes mediante región `aria-live`.
- Preferencia persistente para reducir animaciones.
- Respeto de `prefers-reduced-motion`.
- Transiciones breves entre páginas internas.

## Recursos visuales
![Sprite de indicadores KPI](../../assets/anim/sprite-kpi.png)

![Sprite de sincronización](../../assets/anim/sprite-sync.png)

![Póster de vídeo de inicio](../../assets/media/login-netherwave-poster.webp)

## Limitaciones documentadas
- Los datos del dashboard siguen siendo datos de demostración, no información en tiempo real.
- La preferencia de movimiento se guarda en el navegador.
- El reproductor presenta una vista previa local, no un servicio de streaming.
- Es necesario completar pruebas manuales en escritorio, móvil, teclado y con reducción de movimiento activada.
