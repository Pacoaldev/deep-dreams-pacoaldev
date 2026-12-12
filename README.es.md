# Deep-Dreams(Pacoaldev)

*[English](README.md)*

Un tema animado submarino para **Gentle Shell Desktop** (GPUI): un estudio de luz en agua
profunda detrás de la interfaz, con una UI fría y casi neutra por encima.

- **Interfaz:** superficies grafito (página `#171717`, paneles `#191919`), texto claro
  (`#f5f5f5`) y acento cian (`#0ea5e9`). Aviso en naranja cálido, éxito en verde, error en
  rojo suave.
- **Escena:** degradado vertical de profundidad, banda difusa de superficie con cáusticas a
  la deriva, rayos volumétricos casi invisibles, un chorro de 16 burbujas y 9 grupos de 420
  microburbujas que suben por ese mismo chorro. Cada elemento es un resplandor radial suave:
  sin trazos ni bordes duros.
- **Coste:** 2,7 ms por fotograma de media, 3,7 ms en el peor caso, 1401 formas en el
  fotograma más cargado. Corre a los 24 fps completos (Smooth) y a 60 fps (Fluid).

## Capturas

Una sesión real de Gentle Shell Desktop con el tema: barra lateral, editor y compositor
sobre el agua, con los paneles de cristal dejando pasar la escena.

![Una sesión de Gentle Shell Desktop usando Deep-Dreams(Pacoaldev)](assets/gentle-shell.png)

El fondo animado, 17 segundos (1920 x 1080, 25 fps, 11,3 MB):

![El fondo animado Deep-Dreams(Pacoaldev)](assets/preview.gif)

La escena en sí, en una ventana de 1280 x 800 en cuatro momentos (t = 2, 8, 20 y 45 s):

![El fondo animado Deep-Dreams(Pacoaldev) en cuatro momentos](assets/preview.png)

## Instalación

1. **Importa el archivo** (recomendado): Configuration › Theme › **Import…** y elige
   [`themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.gentletheme`](themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.gentletheme).
   Lleva la escena dentro de `background.sceneCode`, así que no hace falta nada más.
2. **O copia los dos archivos** en la carpeta de temas de la app:
   `deep-dreams-pacoaldev.json` y `deep-dreams-pacoaldev.js`. En Windows esa carpeta es
   `%APPDATA%\gentle-shell-gpui\themes`.

   ```bash
   curl -fsSL -O https://raw.githubusercontent.com/Pacoaldev/deep-dreams-pacoaldev/main/themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.json
   curl -fsSL -O https://raw.githubusercontent.com/Pacoaldev/deep-dreams-pacoaldev/main/themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.js
   ```

   Después elige *Deep-Dreams(Pacoaldev)* en Configuration › Theme › Animated backgrounds.
3. No hace falta reiniciar: la app detecta los temas nuevos o editados en dos segundos. Unos
   segundos después escribe la vista previa en `previews/deep-dreams-pacoaldev.png`, con el
   coste por fotograma en el `.txt` de al lado.

## Configuración

`background` acepta las mismas claves que cualquier tema animado. Consulta
[CONFIGURATION.md](themes/deep-dreams-pacoaldev/CONFIGURATION.md) para las que merece la
pena tocar (speed, veil, dim, sky) y qué cambia cada una.

## Paleta

| Rol | Color |
|---|---|
| Página | `#171717` |
| Panel / elemento | `#191919` |
| Superficie sutil | `#202020` |
| Borde | `#2e2e2e` |
| Texto | `#f5f5f5` |
| Atenuado / tenue | `#c9c9c9` / `#9c9c9c` |
| Acento / activo | `#0ea5e9` / `#38bdf8` |
| Éxito | `#22c55e` |
| Aviso | `#f97316` |
| Error | `#f87171` |
| Cielo de la escena (arriba a abajo) | `#0a3a4a` → `#06222e` → `#04131d` |

## Archivos

```
themes/deep-dreams-pacoaldev/
  deep-dreams-pacoaldev.gentletheme   import autocontenido (escena dentro de sceneCode)
  deep-dreams-pacoaldev.json          fuente del tema, nombra el archivo de escena
  deep-dreams-pacoaldev.js            la escena: dibujo puro, sin I/O ni dependencias
  CONFIGURATION.md                    los ajustes de `background`
assets/gentle-shell.png               una sesión real con el tema
assets/preview.gif                    12 s del fondo animado
assets/preview.png                    la escena en cuatro momentos
```

## Compatibilidad

Solo Gentle Shell Desktop (GPUI). El JSON lleva un bloque `background`, que el esquema de
temas de Pi rechaza, así que no pongas estos archivos en la carpeta de temas de Pi. La escena
no tiene dependencias, ni acceso a red, ni acceso a archivos: es código de dibujo plano que
ejecuta el runtime de escenas de la app.

## Regenerar el GIF de la vista previa

La vista previa se graba del escritorio con el capturador de frames por GPU de FFmpeg y se
codifica con [gifski](https://gif.ski), no con el GIF propio de FFmpeg: el dithering temporal
de gifski mantiene el degradado del agua sin la rejilla del dither ordenado, con una fracción
del tamaño. Con Gentle Shell a pantalla completa y una sesión vacía:

```bash
ffmpeg -f lavfi -i "ddagrab=framerate=30:output_fmt=bgra:draw_mouse=0" \
  -vf "hwdownload,format=bgra" -t 12 -c:v libx264 -crf 16 -preset ultrafast clean.mp4
mkdir frames && ffmpeg -i clean.mp4 -vf "fps=12,scale=1280:-1:flags=lanczos" frames/f_%04d.png
gifski -o assets/preview.gif --fps 12 --width 1280 --quality 75 frames/*.png
```

`gdigrab` con el título de una ventana devuelve frames negros en una ventana compuesta por
GPU como la de Gentle Shell, así que la captura tiene que ir por `ddagrab`.

## Licencia

MIT. Ver [LICENSE](LICENSE).
