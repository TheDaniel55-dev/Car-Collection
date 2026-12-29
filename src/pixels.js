// Preparing a photo so that raised letters can be read. Number crunching only, in its own file: the build protects it more
// lightly than the rest (see vite.config.js), because full obfuscation made reading a photo four times slower.

/* ---- preparing the photo. All of it by hand on plain numbers: canvas scaling and filters differ between
   browsers, and reading raised letters changes completely with them. ---- */

/** Brightness of the photo as running sums, so any area can be averaged at once. */
export function sums(c) {
  const W = c.width, H = c.height; const p = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const I = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) { let a = 0; for (let q = 0; q < W; q++) { const i = (y * W + q) * 4; a += 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; I[(y + 1) * (W + 1) + q + 1] = I[y * (W + 1) + q + 1] + a; } }
  return { I, W, H };
}

/** The middle part of the photo (1 = all of it) at `size` px for the whole long side, smoothed `soft` times to calm the grain of the plastic, then turned. */
export function view({ I, W, H }, size, deg, soft, part = 1) {
  const z = Math.max(W, H) / size; const S = W + 1;
  const pw = part === 1 ? 1 : (deg % 180 ? part * 0.93 : part), ph = part === 1 ? 1 : (deg % 180 ? part : part * 0.93); // a little wider along the text
  const w = Math.max(1, Math.floor((W * pw) / z)), h = Math.max(1, Math.floor((H * ph) / z)); const ox = (W * (1 - pw)) / 2, oy = (H * (1 - ph)) / 2;
  const at = (x, y) => {
    const a = Math.min(W, Math.floor(x)), b = Math.min(H, Math.floor(y)); const fx = Math.min(W, x) - a, fy = Math.min(H, y) - b; const a2 = Math.min(W, a + 1), b2 = Math.min(H, b + 1);
    return I[b * S + a] * (1 - fx) * (1 - fy) + I[b * S + a2] * fx * (1 - fy) + I[b2 * S + a] * (1 - fx) * fy + I[b2 * S + a2] * fx * fy;
  };
  const g = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) {
    const x0 = ox + q * z, y0 = oy + y * z;
    g[y * w + q] = (at(x0 + z, y0 + z) - at(x0, y0 + z) - at(x0 + z, y0) + at(x0, y0)) / (z * z);
  }
  const t = new Float32Array(w * h);
  for (let n = 0; n < soft; n++) {
    for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const i = y * w + q; t[i] = (g[q ? i - 1 : i] + 2 * g[i] + g[q < w - 1 ? i + 1 : i]) / 4; }
    for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const i = y * w + q; g[i] = (t[y ? i - w : i] + 2 * t[i] + t[y < h - 1 ? i + w : i]) / 4; }
  }
  if (!deg) return { g, w, h };
  const side = deg % 180 !== 0; const o = new Float32Array(w * h); const ow = side ? h : w;
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) {
    const X = deg === 90 ? h - 1 - y : deg === 270 ? y : w - 1 - q; const Y = deg === 90 ? q : deg === 270 ? w - 1 - q : h - 1 - y;
    o[Y * ow + X] = g[y * w + q];
  }
  return { g: o, w: ow, h: side ? w : h };
}

/** Letters are raised, not printed: same colour as the base, only edges and shadows. Contrast is judged against the surroundings. */
export function relief({ g, w: W, h: H }, win = 71) {
  const S = W + 1; const A = new Float64Array(S * (H + 1)); const B = new Float64Array(S * (H + 1));
  for (let y = 0; y < H; y++) { let a = 0, b = 0; for (let q = 0; q < W; q++) { const v = g[y * W + q]; a += v; b += v * v; const k = (y + 1) * S + q + 1; A[k] = A[k - S] + a; B[k] = B[k - S] + b; } }
  const r = win >> 1; const o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) {
    const y0 = Math.max(0, y - r) * S, y1 = Math.min(H, y + r + 1) * S, x0 = Math.max(0, q - r), x1 = Math.min(W, q + r + 1);
    const n = ((y1 - y0) / S) * (x1 - x0); const m = (A[y1 + x1] - A[y0 + x1] - A[y1 + x0] + A[y0 + x0]) / n;
    const sd = Math.sqrt(Math.max(0, (B[y1 + x1] - B[y0 + x1] - B[y1 + x0] + B[y0 + x0]) / n - m * m));
    o[y * W + q] = 128 + ((g[y * W + q] - m) / (sd + 8)) * 60;
  }
  return { g: o, w: W, h: H };
}

export function picture({ g, w, h }) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const d = x.createImageData(w, h);
  for (let i = 0; i < g.length; i++) { const k = i * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = g[i]; d.data[k + 3] = 255; }
  x.putImageData(d, 0, 0);
  return c;
}
