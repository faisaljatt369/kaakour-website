// Stand-in for Kostya's Line to Landmark film, drawn live on a canvas.
// draw(t) renders any moment: t = 0 is the hand-off frame (the logo), t = 1..5 are the ends of the five stages.
// When Kostya delivers, this file is replaced by an image-sequence player with the same draw(t) shape.
import { LOGO, FORMATS } from "./reveal.js";

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;
const rad = (d) => (d * Math.PI) / 180;

const BRASS = "201,169,98";
const BG = "#100F0D";

// Logo contours as point lists, in logo units.
const CONTOURS = LOGO.contours.map((d) =>
  d.replace(/[MZ]/g, "").trim().split(/\s*L\s*/).map((p) => p.trim().split(/\s+/).map(Number))
);
const LOGO_CX = LOGO.box.x + LOGO.box.w / 2;
const LOGO_CY = LOGO.box.y + LOGO.box.h / 2;

export function createFilm(canvas) {
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, unit = 1;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Same sizing rule as the logo reveal (an SVG with "slice" fit), so t = 0 matches its last frame exactly.
    const F = FORMATS[W / H < 1 ? "mobile" : "desktop"];
    const fit = Math.max(W / F.W, H / F.H);
    unit = (F.H * F.iconHeight * fit) / LOGO.box.h;
  }

  function draw(t) {
    const s1 = clamp01(t), s2 = clamp01(t - 1), s3 = clamp01(t - 2), s4 = clamp01(t - 3), s5 = clamp01(t - 4);
    const e1 = ease(s1), e2 = ease(s2), e3 = ease(s3), e4 = ease(s4), e5 = ease(s5);

    // Building sizes, in screen px at zoom 1 (the logo sits on its ground floor).
    const bw = LOGO.box.w * unit * 1.9;
    const bd = LOGO.box.h * unit * 1.08;
    const floors = 12;
    const fh = bd * 0.13;
    const cols = 6, rows = 5;

    // Camera: top view over the plan, then it tilts and turns as the building rises.
    const yaw = rad(lerp(0, 36, e2) + 8 * e5);
    const pitch = rad(lerp(90, 30, e2) - 8 * e3 - 3 * e5);
    const built = fh * lerp(0, 1, e2) + fh * (floors - 1) * e3;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    // Zoom out as the building rises so it always fits in about two thirds of the screen height.
    const footDepth = (bw * Math.abs(sy) + bd * cy) * sp;
    const fit = (0.66 * H) / Math.max(1, built * cp + footDepth);
    const zoom = Math.min(lerp(1, 0.94, e1) * lerp(1, 0.86, e2) * lerp(1, 0.96, e5), fit);
    // On wide screens the building moves right, clear of the stage text; on phones it moves up.
    const wide = W / H >= 1;
    const side = document.documentElement.dir === "rtl" ? -1 : 1; // Arabic text sits on the right, so the building moves left
    const ox = W / 2 + (wide ? side * W * 0.16 * e2 : 0);
    const oy = H / 2 + 0.5 * zoom * built * cp - (wide ? 0 : H * 0.1 * e2);
    const P = (x, y, z) => {
      const xr = x * cy - y * sy;
      const yr = x * sy + y * cy;
      return [ox + zoom * xr, oy + zoom * (yr * sp - z * cp)];
    };
    const path = (pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    };
    const line = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };

    // Background: the logo's near-black, warming into dusk for the last stage.
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    if (e5 > 0) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(18,24,38,${0.95 * e5})`);
      g.addColorStop(0.62, `rgba(46,34,32,${0.9 * e5})`);
      g.addColorStop(1, `rgba(16,15,13,${e5})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // Stage 1: the floor plan grid grows out of the logo.
    const x0 = -bw / 2, x1 = bw / 2, y0 = -bd / 2, y1 = bd / 2;
    const reach = Math.max(W, H) * 1.6;
    ctx.lineWidth = 1;
    if (e1 > 0) {
      ctx.strokeStyle = `rgba(${BRASS},${0.12 * e1 * (1 - 0.6 * e3)})`;
      const step = bw / cols;
      for (let i = -14; i <= 14; i++) {
        const x = i * step;
        const len = reach * e1;
        line(P(x, -len, 0), P(x, len, 0));
      }
      const stepY = bd / rows;
      for (let j = -14; j <= 14; j++) {
        const y = j * stepY;
        const len = reach * e1;
        line(P(-len, y, 0), P(len, y, 0));
      }
      ctx.save();
      ctx.shadowColor = `rgba(${BRASS},0.8)`;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = `rgba(${BRASS},${0.85 * e1})`;
      ctx.lineWidth = 1.3;
      for (let i = 0; i <= cols; i++) {
        const x = x0 + (i * bw) / cols;
        const ext = bd * 0.5 + bd * 0.9 * e1;
        line(P(x, -ext * e1 - (bd / 2) * (1 - e1), 0), P(x, ext * e1 + (bd / 2) * (1 - e1), 0));
      }
      for (let j = 0; j <= rows; j++) {
        const y = y0 + (j * bd) / rows;
        const ext = bw * 0.5 + bw * 0.6 * e1;
        line(P(-ext * e1, y, 0), P(ext * e1, y, 0));
      }
      ctx.restore();
    }

    // The logo itself, lying on the ground plane: solid at the hand-off, then it becomes an outline drawing.
    const logoFill = 1 - ease(clamp01(s1 * 1.4));
    const logoLine = (1 - e3) * (s1 > 0 ? 1 : 0);
    const logoPts = CONTOURS.map((c) => c.map(([lx, ly]) => P((lx - LOGO_CX) * unit, (ly - LOGO_CY) * unit, 0)));
    if (logoFill > 0) {
      ctx.beginPath();
      logoPts.forEach((pts) => { pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); });
      ctx.fillStyle = `rgba(255,255,255,${logoFill})`;
      ctx.fill("evenodd");
    }
    if (logoLine > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(${lerp(255, 201, e1)},${lerp(255, 169, e1)},${lerp(255, 98, e1)},${logoLine})`;
      ctx.lineWidth = 1.2;
      ctx.shadowColor = `rgba(${BRASS},0.7)`;
      ctx.shadowBlur = 8 * e1;
      logoPts.forEach((pts) => { path(pts); ctx.closePath(); ctx.stroke(); });
      ctx.restore();
    }

    if (e2 <= 0) return;

    // Stage 2: foundation slab and columns rising from the grid.
    const slab = (z, alpha) => {
      path([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]);
      ctx.closePath();
      ctx.fillStyle = `rgba(58,55,50,${alpha})`;
      ctx.fill();
    };
    slab(0, 0.55 * e2);

    const colTop = built;
    ctx.save();
    ctx.strokeStyle = `rgba(${BRASS},${0.7})`;
    ctx.lineWidth = 1.1;
    ctx.shadowColor = `rgba(${BRASS},0.6)`;
    ctx.shadowBlur = 6;
    for (let i = 0; i <= cols; i++) {
      for (let j = 0; j <= rows; j++) {
        const x = x0 + (i * bw) / cols, y = y0 + (j * bd) / rows;
        const grow = clamp01(s2 * 1.6 - (i + j) * 0.04);
        const h = Math.min(colTop, fh * grow + (colTop - fh) * (s3 > 0 ? 1 : 0));
        if (h > 0) line(P(x, y, 0), P(x, y, h));
      }
    }
    // Floor slabs as each level is reached.
    const levels = Math.floor(built / fh + 0.0001);
    for (let k = 1; k <= levels; k++) {
      const z = k * fh;
      path([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();

    if (e3 <= 0) return;

    // Stage 3: concrete fills the frame. Only faces turned towards the camera are drawn.
    const zTop = built;
    const faces = [
      { pts: [[x0, y1], [x1, y1]], shade: 0.78 },
      { pts: [[x1, y1], [x1, y0]], shade: 0.58 },
      { pts: [[x1, y0], [x0, y0]], shade: 0.5 },
      { pts: [[x0, y0], [x0, y1]], shade: 0.66 }
    ].map((f) => {
      const [a, b] = f.pts;
      const quad = [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], zTop), P(a[0], a[1], zTop)];
      const area = (quad[1][0] - quad[0][0]) * (quad[3][1] - quad[0][1]) - (quad[3][0] - quad[0][0]) * (quad[1][1] - quad[0][1]);
      return { ...f, quad, visible: area < 0 };
    });
    const concrete = 0.92 * e3;
    faces.filter((f) => f.visible).forEach((f) => {
      path(f.quad);
      ctx.closePath();
      const c = Math.round(64 * f.shade + 20);
      ctx.fillStyle = `rgba(${c + 6},${c + 3},${c},${concrete})`;
      ctx.fill();
    });
    path([P(x0, y0, zTop), P(x1, y0, zTop), P(x1, y1, zTop), P(x0, y1, zTop)]);
    ctx.closePath();
    ctx.fillStyle = `rgba(92,88,80,${concrete})`;
    ctx.fill();

    // Slab edges on the visible faces.
    ctx.strokeStyle = `rgba(${BRASS},${0.45 + 0.3 * e4})`;
    ctx.lineWidth = 1;
    faces.filter((f) => f.visible).forEach((f) => {
      const [a, b] = f.pts;
      for (let k = 0; k <= levels; k++) line(P(a[0], a[1], k * fh), P(b[0], b[1], k * fh));
      line(P(a[0], a[1], 0), P(a[0], a[1], zTop));
      line(P(b[0], b[1], 0), P(b[0], b[1], zTop));
    });

    if (e4 <= 0) return;

    // Stage 4: facade, glass and light. Windows light up floor by floor.
    faces.filter((f) => f.visible).forEach((f) => {
      const [a, b] = f.pts;
      const n = Math.abs(a[0] - b[0]) > 1 ? cols : rows;
      for (let k = 0; k < floors; k++) {
        for (let m = 0; m < n; m++) {
          const lit = clamp01(s4 * 1.8 - k * 0.09 - m * 0.035);
          if (lit <= 0) continue;
          const u0 = m / n + 0.18 / n, u1 = (m + 1) / n - 0.18 / n;
          const za = k * fh + fh * 0.2, zb = k * fh + fh * 0.82;
          const pa = [lerp(a[0], b[0], u0), lerp(a[1], b[1], u0)];
          const pb = [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1)];
          path([P(pa[0], pa[1], za), P(pb[0], pb[1], za), P(pb[0], pb[1], zb), P(pa[0], pa[1], zb)]);
          ctx.closePath();
          const warm = 0.35 + 0.65 * e5;
          ctx.fillStyle = `rgba(${Math.round(lerp(70, 243, warm))},${Math.round(lerp(80, 194, warm))},${Math.round(lerp(92, 122, warm))},${0.85 * lit})`;
          ctx.fill();
        }
      }
      // Balcony ledges along each floor.
      ctx.strokeStyle = `rgba(230,224,212,${0.55 * e4})`;
      ctx.lineWidth = 2;
      for (let k = 1; k < floors; k++) line(P(a[0], a[1], k * fh), P(b[0], b[1], k * fh));
    });

    if (e5 <= 0) return;

    // Stage 5: the landmark at dusk. Warm glow from the windows and a soft light on the ground.
    ctx.save();
    const base = P(0, 0, 0);
    const glow = ctx.createRadialGradient(base[0], base[1], 0, base[0], base[1], Math.max(W, H) * 0.45);
    glow.addColorStop(0, `rgba(243,194,122,${0.18 * e5})`);
    glow.addColorStop(1, "rgba(243,194,122,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  resize();
  return { resize, draw };
}
