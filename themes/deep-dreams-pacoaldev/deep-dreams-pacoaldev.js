// pacoal.dev background, underwater light study. 
// No strokes, no hard edges: every element is a soft radial glow that fades
// into the water. A vertical depth gradient, a diffuse surface band with
// drifting caustics and near-invisible volumetric rays, a jet of 16 bubbles
// (bright core, teal body, soft halo) opening as it rises, and dense
// effervescent clusters of micro-bubbles that ride the same jet.

const TOP = '#0a3a4a', DEEP = '#04131d', BAND = '#16697a';
const CORE = '#e8fbff', BODY = '#22a6b3', MID = '#48cae4', OUT = '#0096c7', RAY = '#8fe3ef';
const LENS = '#38bdf8'; // the flattened lens under the reflection

const BANDS = 40;
const BANDW = [];
for (let i = 0; i < BANDS; i++) BANDW.push(hex(mix(rgb(TOP), rgb(DEEP), i / (BANDS - 1))));

const BUB = 16;
const MICRO = 420;
const CLUSTERS = 9;
const JET = 0.72; // share of the micro-bubbles inside the jet
const MACRO_JET = 0.8; // share of the big bubbles inside it

// Rough gaussian from three hashes: most of it inside [-1, 1].
function gs(a) {
  return (hash(a, 1) + hash(a, 2) + hash(a, 3) - 1.5) * 0.85;
}

// The jet: a slow serpentine axis, narrow at the bottom, opening at the top.
// Every paint goes through these: a radial gradient with a radius of zero or
// less is invalid, and a NaN coordinate silently paints at the canvas origin,
// which is the stray dot that used to appear in the (0, 0) corner.
function __G__(g, x, y, r, color, a) {
  if (!(r > 0.5) || !(a > 0.003)) return;
  if (!(x === x) || !(y === y) || !(r === r)) return;
  g.glow(x, y, r, color, a);
}

function __C__(g, x, y, r, color, a) {
  if (!(r > 0.25) || !(a > 0.003)) return;
  if (!(x === x) || !(y === y) || !(r === r)) return;
  g.circle(x, y, r, color, a);
}

function jetX(W, H, y, t) {
  const u = 1 - clamp(y / H, 0, 1);
  return W * 0.5 + Math.sin(u * 1.3 + t * 0.07) * W * 0.018 + noise(0.5, u * 1.5 - t * 0.03) * W * 0.022;
}
function jetW(W, H, y) {
  const u = 1 - clamp(y / H, 0, 1);
  return W * (0.018 + 0.085 * u);
}

const BS = [];
for (let i = 0; i < BUB; i++) {
  BS.push({
    y: hash(i, 2),
    r: 12 + 16 * hash(i, 3),
    v: 14 + 20 * hash(i, 4),
    ux: gs(i * 3.1) * 0.6,
    amp: 4 + 12 * hash(i, 5),
    freq: 0.25 + 0.5 * hash(i, 6),
    ph: hash(i, 7) * TAU,
    core: 0.55 + 0.35 * hash(i, 8), // glint alpha, clamped 0.55..0.9
    jet: hash(i, 1) < MACRO_JET ? 1 : 0,
    fx: hash(i, 9),
    spin: (hash(i, 10) - 0.5) * 0.7,
  });
}

const CS = [];
for (let c = 0; c < CLUSTERS; c++) {
  CS.push({ y: hash(c, 31), v: 15 + 30 * hash(c, 32), ux: gs(c * 5.7) * 0.7 });
}

const MS = [];
for (let i = 0; i < MICRO; i++) {
  MS.push({
    c: i % CLUSTERS,
    ux: gs(i * 7.1),
    uy: gs(i * 9.7) * 0.75,
    r: 1 + 2.5 * hash(i, 14),
    a: 0.1 + 0.6 * hash(i, 16),
    ph: hash(i, 17) * TAU,
    jet: hash(i, 40) < JET ? 1 : 0,
    fx: hash(i, 41),
  });
}

const CAUS = [];
for (let i = 0; i < 10; i++) {
  CAUS.push({
    x: hash(i, 51),
    y: 0.02 + 0.07 * hash(i, 52),
    r: 60 + 110 * hash(i, 53),
    ph: hash(i, 54) * TAU,
    a: 0.025 + 0.045 * hash(i, 55),
  });
}

SCENES['pacoal-portfolio'] = {
  draw(g, t) {
    const W = g.width, H = g.height;

    // 1. Depth: stacked bands, no visible steps at this alpha.
    const bh = H / BANDS;
    for (let i = 0; i < BANDS; i++) g.rect(0, i * bh - 0.5, W, bh + 1, BANDW[i], 1);

    // 2. Surface light, diffuse: the top 12% fades from #16697a to nothing.
    const bandH = H * 0.12, strips = 18;
    for (let i = 0; i < strips; i++) {
      const k = i / (strips - 1);
      g.rect(0, k * bandH, W, bandH / strips + 1, BAND, 0.24 * (1 - k) * (1 - k));
    }

    // 3. Volumetric rays: soft glow chains stepping down at a slant.
    for (let b = 0; b < 3; b++) {
      const x0 = W * (0.1 + 0.3 * b) + 20 * noise(b * 4.4, t * 0.04);
      for (let k = 0; k <= 10; k++) {
        const p = k / 10;
        __G__(g, 
          x0 + p * W * 0.62,
          p * H * 1.06,
          (18 + 46 * p) * (1 + 0.06 * noise(b + k, t * 0.1)),
          RAY,
          0.04 * (1 - 0.5 * p)
        );
      }
    }

    // 4. Caustics: soft patches of light wandering along the surface.
    for (let i = 0; i < CAUS.length; i++) {
      const c = CAUS[i];
      const x = W * (c.x + 0.035 * Math.sin(t * 0.21 + c.ph));
      const y = H * (c.y + 0.015 * Math.sin(t * 0.33 + c.ph * 1.7));
      __G__(g, x, y, c.r * (1 + 0.12 * Math.sin(t * 0.45 + c.ph)), RAY, c.a * (0.6 + 0.4 * Math.sin(t * 0.5 + c.ph)));
    }

    // 5. Effervescent clusters trailing every bubble.
    const spanC = H + 90;
    for (let ci = 0; ci < CLUSTERS; ci++) {
      const c = CS[ci];
      const d = (c.y * spanC + t * c.v) % spanC;
      const cy = H + 45 - d;
      const cw = jetW(W, H, cy);
      const cx = jetX(W, H, cy, t) + c.ux * cw * 0.45;
      const fadeC = smoothstep(0, 0.08, d / spanC) * (1 - smoothstep(0.88, 1, d / spanC));
      for (let i = ci; i < MICRO; i += CLUSTERS) {
        const m = MS[i];
        let x, y, a;
        if (m.jet) {
          const wgt = jetW(W, H, cy);
          x = cx + m.ux * wgt * 0.5 + Math.sin(t * 0.9 + m.ph) * 3;
          y = cy + m.uy * wgt * 0.7;
          a = m.a * fadeC;
        } else {
          const d2 = (hash(i, 42) * spanC + t * (9 + 14 * m.ph)) % spanC;
          const p2 = d2 / spanC;
          x = (0.1 + 0.8 * hash(i, 41)) * W + Math.sin(t * 0.4 + m.ph) * 12;
          y = H + 45 - d2;
          a = m.a * smoothstep(0, 0.08, p2) * (1 - smoothstep(0.88, 1, p2)) * 0.85;
        }
        __C__(g, x, y, m.r, CORE, a);
        __G__(g, x, y, m.r * 2.6, OUT, a * 0.5);
        if (m.r > 2.4) __G__(g, x, y, m.r * 1.5, MID, a * 0.4);
      }
    }

    // 6. The bubbles: no body, no outline. A wide low reflection strip on top,
    // a soft cyan halo, and the volume summed from tiny bubbles underneath.
    const travel = H + 140;
    const rimCenters = [];
    for (let i = 0; i < BUB; i++) {
      const b = BS[i];
      const d = (b.y * travel + t * b.v) % travel;
      const prog = d / travel;
      const fade = smoothstep(0, 0.07, prog) * (1 - smoothstep(0.86, 1, prog));
      if (fade <= 0.001) continue;
      const y = H + 70 - d;
      const grow = 1 + 0.55 * prog; // opens faster as it nears the surface
      const rx = b.r * 1.75 * grow * (1 + 0.3 * prog); // ~1.8x the old footprint
      const ry = rx * (0.88 - 0.08 * prog); // round body, slightly flatter as it rises
      const x = b.jet
        ? jetX(W, H, y, t) + b.ux * jetW(W, H, y) * 0.6 + Math.sin(t * b.freq + b.ph) * b.amp
        : b.fx * W + Math.sin(t * b.freq + b.ph) * b.amp;

      // The bubble leans as it rises: a small rotation of the dome offsets.
      const rot = b.spin * 0.35 * Math.sin(t * 0.28 + b.ph);
      const cs = Math.cos(rot), sn = Math.sin(rot);
      const lean = b.ux * rx * 0.22; // no two bubbles are mirrored twins
      const at = (ox, oy) => [
        x + (ox * rx + lean * (oy < 0 ? 1 : 0)) * cs - (oy * ry) * sn,
        y + (ox * rx + lean * (oy < 0 ? 1 : 0)) * sn + (oy * ry) * cs,
      ];
      let q;

      // Same visual language as the micro-bubbles: one wide, faint cyan halo
      // plus one brighter white-cyan glint high in the bubble. Exactly one of
      // each, so there is no sampled arc and no aligned beads to read as dots.
      // Thin refraction rim: the dome split in two halves, each filled with a
      // horizontal gradient, so the light fades to nothing at both ends
      // instead of being cut by a stroke endpoint. One filo, never two.
      // Flatter, wider crest: the quartic term keeps the top almost level
      // near the middle while the ends still drop, like air rising in water.
      const domeY = (u) => -0.86 + 0.62 * u * u + 0.28 * u * u * u * u;
      // Counter-reflejo: the bottom of a lentil closes inward and upward, its
      // ends reaching up towards the crest so the body reads as one oval.
      const baseY = (u) => 0.10 + 0.36 * (1 - u * u);
      // A tapered band: thickest at the middle, thinning to nothing outward,
      // built with quadTo through sample midpoints so no segment looks
      // straight and no round bead ever sits on the edge.
      const rimHalf = (curve, span, u0, u1, from, to, alpha, thick) => {
        const p_ = g.path();
        const n = 4, pts = [];
        for (let k = 0; k <= n; k++) {
          const u = u0 + (u1 - u0) * (k / n);
          pts.push([u, ...at(u * span, curve(u))]);
        }
        const thickAt = (u) => thick * (1 - u * u) + 0.4;
        p_.moveTo(pts[0][1], pts[0][2]);
        for (let k = 1; k < pts.length; k++) {
          const prev = pts[k - 1], cur = pts[k];
          p_.quadTo(
            prev[1], prev[2],
            (prev[1] + cur[1]) / 2, (prev[2] + cur[2]) / 2
          );
        }
        p_.lineTo(pts[pts.length - 1][1], pts[pts.length - 1][2]);
        for (let k = pts.length - 1; k >= 0; k--) {
          const cur = pts[k];
          p_.lineTo(cur[1], cur[2] + thickAt(cur[0]));
        }
        p_.close();
        p_.fillGradient(90, from, to, alpha * fade);
      };
      // One rim pair per area: a second dome drawn over a neighbour is what
      // produced stacked, nested arcs.
      let rimFree = ry > 46; // only the larger bubbles carry a rim
      for (const prior of rimCenters) {
        if (Math.abs(prior.x - x) < (prior.rx + rx) * 1.9 &&
            Math.abs(prior.y - y) < (prior.ry + ry) * 1.6) {
          rimFree = false;
          break;
        }
      }
      if (rimFree) {
        rimCenters.push({ x, y, rx, ry });
        rimHalf(domeY, 0.92, -1, 0, 'rgba(72,202,228,0)', 'rgba(240,253,255,1)', 0.6, 3.8);
        rimHalf(domeY, 0.92, 0, 1, 'rgba(240,253,255,1)', 'rgba(72,202,228,0)', 0.6, 3.8);
        // Fainter counter-reflejo closes the body without drawing hard sides.
        rimHalf(baseY, 0.8, -1, 0, 'rgba(72,202,228,0)', 'rgba(140,227,239,0.8)', 0.23, 1.4);
        rimHalf(baseY, 0.8, 0, 1, 'rgba(140,227,239,0.8)', 'rgba(72,202,228,0)', 0.23, 1.4);
      }

      // Hollow body: a wider, barely there halo suggests volume without
      // covering the dark water in the middle.
      q = at(0, 0.04);
      __G__(g, q[0], q[1], rx * 1.3, OUT, 0.025 * fade);
      // One wide internal haze: volume without an opaque sphere.
      q = at(0, 0.06);
      __G__(g, q[0], q[1], rx * 0.85, MID, 0.052 * fade);


      // volume from the sum of micro-bubbles, spread across the whole lens
      const sz = 0.5 + rx / 30;
      const nMicro = 10 + Math.floor(hash(i, 11) * 8);
      for (let k = 0; k < nMicro; k++) {
        const h1 = hash(i * 31 + k, 61);
        const h2 = hash(i * 31 + k, 62);
        const h3 = hash(i * 31 + k, 63);
        const wob = Math.sin(t * 0.7 + k * 1.7 + b.ph) * 0.9;
        const mx = (h1 * 2 - 1) * rx * (1 - 0.2 * h2) + wob;
        const my = ry * (0.05 + 1.0 * h2);
        const mr = (0.4 + 1.5 * h3) * sz;
        __C__(g, x + mx * cs - my * sn, y + mx * sn + my * cs, mr, CORE, (0.2 + 0.45 * h3) * (1 - 0.3 * h2) * fade);
      }
    }
  },
};
