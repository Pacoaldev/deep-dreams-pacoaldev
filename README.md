# Deep-Dreams(Pacoaldev)

*[Spanish](README.es.md)*

An underwater animated theme for **Gentle Shell Desktop** (GPUI): a deep-water light study
behind the interface, with a cool near-neutral UI on top.

- **Interface:** graphite surfaces (`#171717` page, `#191919` panels), light text
  (`#f5f5f5`) and a cyan accent (`#0ea5e9`). Warm orange warning, green success, soft red
  error.
- **Scene:** a vertical depth gradient, a diffuse surface band with drifting caustics,
  near-invisible volumetric rays, a jet of 16 bubbles and 9 clusters of 420
  micro-bubbles riding the same jet. Every element is a soft radial glow: no strokes, no
  hard edges.
- **Cost:** 2.7 ms per frame on average, 3.7 ms at worst, 1401 shapes in the busiest frame.
  Runs at the full 24 fps (Smooth) and at 60 fps (Fluid).

## Screenshots

A real Gentle Shell Desktop session using the theme: sidebar, editor and composer over the
water, with the glass panes letting the scene through.

![A Gentle Shell Desktop session using Deep-Dreams(Pacoaldev)](assets/gentle-shell.png)

The animated background, 17 seconds of it (1920 x 1080, 25 fps, 11.3 MB):

![The Deep-Dreams(Pacoaldev) animated background](assets/preview.gif)

The scene itself, in a 1280 x 800 window at four moments (t = 2, 8, 20 and 45 s):

![The Deep-Dreams(Pacoaldev) animated background at four moments](assets/preview.png)

## Install

1. **Import the file** (recommended): Configuration › Theme › **Import…**, and choose
   [`themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.gentletheme`](themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.gentletheme).
   It carries the scene inside `background.sceneCode`, so nothing else is needed.
2. **Or copy both files** into the app's themes folder: `deep-dreams-pacoaldev.json` and
   `deep-dreams-pacoaldev.js`. On Windows that folder is
   `%APPDATA%\gentle-shell-gpui\themes`.

   ```bash
   curl -fsSL -O https://raw.githubusercontent.com/Pacoaldev/deep-dreams-pacoaldev/main/themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.json
   curl -fsSL -O https://raw.githubusercontent.com/Pacoaldev/deep-dreams-pacoaldev/main/themes/deep-dreams-pacoaldev/deep-dreams-pacoaldev.js
   ```

   Then pick *Deep-Dreams(Pacoaldev)* in Configuration › Theme › Animated backgrounds.
3. No restart: the app notices new or edited theme files within two seconds. A preview is
   written a few seconds later to `previews/deep-dreams-pacoaldev.png`, with the frame
   cost in the `.txt` beside it.

## Configuration

`background` accepts the same keys as any animated theme. See
[CONFIGURATION.md](themes/deep-dreams-pacoaldev/CONFIGURATION.md) for the ones worth
touching (speed, veil, dim, sky) and what each one changes.

## Palette

| Role | Color |
|---|---|
| Page | `#171717` |
| Panel / element | `#191919` |
| Subtle surface | `#202020` |
| Border | `#2e2e2e` |
| Text | `#f5f5f5` |
| Muted / dim | `#c9c9c9` / `#9c9c9c` |
| Accent / active | `#0ea5e9` / `#38bdf8` |
| Success | `#22c55e` |
| Warning | `#f97316` |
| Error | `#f87171` |
| Scene sky (top to bottom) | `#0a3a4a` → `#06222e` → `#04131d` |

## Files

```
themes/deep-dreams-pacoaldev/
  deep-dreams-pacoaldev.gentletheme   self-contained import (scene inside sceneCode)
  deep-dreams-pacoaldev.json          theme source, names the scene file
  deep-dreams-pacoaldev.js            the scene: pure drawing, no I/O, no dependencies
  CONFIGURATION.md                    the knobs in `background`
assets/gentle-shell.png                a real session using the theme
assets/preview.gif                    12 s of the animated background
assets/preview.png                    the scene at four moments
README.es.md                          Spanish version of this file
```

## Compatibility

Gentle Shell Desktop (GPUI) only. The JSON carries a `background` block, which Pi's theme
schema rejects, so do not drop these files into Pi's own themes folder. The scene has no
dependencies, no network access and no file access: it is plain drawing code run by the
app's scene runtime.

## Regenerating the GIF preview

The preview is recorded from the desktop with FFmpeg's GPU frame grabber, then encoded with
[gifski](https://gif.ski) rather than FFmpeg's own GIF path: gifski's temporal dithering
keeps the smooth water gradient free of the ordered-dither grid, at a fraction of the size.
Leave Gentle Shell fullscreen on an empty session and record:

```bash
ffmpeg -f lavfi -i "ddagrab=framerate=30:output_fmt=bgra:draw_mouse=0" \
  -vf "hwdownload,format=bgra" -t 12 -c:v libx264 -crf 16 -preset ultrafast clean.mp4
mkdir frames && ffmpeg -i clean.mp4 -vf "fps=12,scale=1280:-1:flags=lanczos" frames/f_%04d.png
gifski -o assets/preview.gif --fps 12 --width 1280 --quality 75 frames/*.png
```

`gdigrab` with a window title returns black frames on a GPU-composited window such as
Gentle Shell's, so the capture has to go through `ddagrab`.

## License

MIT. See [LICENSE](LICENSE).
