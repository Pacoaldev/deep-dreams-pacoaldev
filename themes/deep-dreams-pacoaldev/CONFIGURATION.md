# Configuration

Everything optional lives in the theme's `background` block in
`deep-dreams-pacoaldev.json`. Edit the file, save, and the app redraws within two seconds.
The preview at `previews/deep-dreams-pacoaldev.png` follows a few seconds later, with the
frame cost in the `.txt` beside it.

```json
"background": {
  "scene": "deep-dreams-pacoaldev.js",
  "sky": ["#0a3a4a", "#06222e", "#04131d"],
  "speed": 1,
  "dim": 0,
  "veil": 0.3
}
```

## The keys

| Key | Range | Default here | What it changes |
|---|---|---|---|
| `scene` | file name beside the theme | `deep-dreams-pacoaldev.js` | The scene script. Leave it alone unless you rename the file. |
| `sky` | 2–4 colors, `#rrggbb` | teal to near-black | The vertical gradient under everything, top to bottom. The scene draws its own bands over it; keep these at or below the scene's own depth colors. |
| `speed` | 0–16 | 1 | Seconds of scene time per second. `0` holds it still (good for a screenshot or a laptop on battery), `0.5` is a slow drift, `2` is restless. |
| `dim` | 0–0.9 | 0 | Darkens the scene toward `bg` (`#171717`). Raise it when long code blocks compete with the background; `0.3`–`0.5` is a quiet scene. |
| `veil` | 0–1 | 0.3 | A flat wash over the scene, before the glass panes. The higher it goes, the flatter and calmer the water reads. |

Not used by this theme, listed for completeness: `image`, `video`, `videoSpeed`, `loop`,
`fit`, `position`, `parallax`, `camera`, `cell`.

## Interface colors

`bg`, `text` and `accent` in `vars` drive the whole UI; the rest of `vars` and `colors`
refine them. Pi's full format works here too, so the same file can carry
`muted`, `dim`, `border`, `success`, `warning`, `error`, `toolTitle`, `userMessageBg`,
`selectedBg` and so on.

The app keeps text at WCAG AA on its glass: a color that reads below 4.5:1 against `bg`
(3:1 for `dim` and status colors) is brightened or darkened just enough, so pick readable
colors to keep exactly yours.

## Budget

The scene targets under 3 ms per frame on a small machine, which runs at the full 24 fps;
under 8 ms runs at Fluid's 60. Current numbers are in `previews/deep-dreams-pacoaldev.txt`.
If you raise counts in the scene, check that file before shipping.
