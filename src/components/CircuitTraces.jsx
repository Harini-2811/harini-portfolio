import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { clearContent, contentRects } from './contentRects.js';

const STEP = 28; // circuit grid, px
const LINE = 'rgba(205,211,217,0.11)';
const PAD = 'rgba(215,221,227,0.2)';
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** Faint circuit-board traces with small pulses of light running along them, kept clear of content. */
export default function CircuitTraces() {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const base = document.createElement('canvas'); // traces are drawn once here, then copied each frame
    const layer = canvasRef.current;
    const bctx = base.getContext('2d');
    const ctx = layer.getContext('2d');
    let width = 0;
    let height = 0;
    let traces = [];
    let pulses = [];
    let frame;
    let last = performance.now();
    let nextPulse = last + 800;

    // A trace runs straight, then bends 45 degrees, a few times
    const build = (w, h) => {
      const used = new Set();
      const key = (x, y) => `${Math.round(x / (STEP / 2))},${Math.round(y / (STEP / 2))}`;
      const free = (pts) => pts.every(([x, y]) => !used.has(key(x, y)));
      const sample = (line) => {
        const out = [];
        for (let i = 1; i < line.length; i++) {
          const [ax, ay] = line[i - 1];
          const [bx, by] = line[i];
          const n = Math.ceil(Math.hypot(bx - ax, by - ay) / (STEP / 3));
          for (let k = 0; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
        }
        return out;
      };
      const list = [];
      const target = Math.round((w * h) / 17000);
      for (let tries = 0; list.length < target && tries < target * 12; tries++) {
        let x = Math.round((Math.random() * w) / STEP) * STEP;
        let y = Math.round((Math.random() * h) / STEP) * STEP;
        let d = Math.floor(Math.random() * 4) * 2; // start straight
        const line = [[x, y]];
        const turns = 2 + Math.floor(Math.random() * 3);
        for (let t = 0; t < turns; t++) {
          const len = (2 + Math.floor(Math.random() * 6)) * STEP;
          const [dx, dy] = DIRS[d];
          const f = dx && dy ? 1 / Math.SQRT2 : 1;
          x += Math.round((dx * len * f) / STEP) * STEP;
          y += Math.round((dy * len * f) / STEP) * STEP;
          line.push([x, y]);
          d = (d + (Math.random() < 0.5 ? 1 : 7)) % 8;
        }
        // Some traces run as a bus of parallel lines
        const lanes = Math.random() < 0.3 ? 2 + Math.floor(Math.random() * 3) : 1;
        const group = [];
        for (let l = 0; l < lanes; l++) group.push(offset(line, l * 7));
        const pts = group.flatMap(sample);
        if (!free(pts)) continue;
        pts.forEach(([px, py]) => used.add(key(px, py)));
        group.forEach((g) => list.push(measure(g)));
      }
      return list;
    };

    // Parallel copy of a line, shifted sideways
    const offset = (line, s) => {
      if (!s) return line;
      const n = (a, b) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      };
      return line.map((p, i) => {
        const n1 = n(line[Math.max(0, i - 1)], line[Math.max(1, i)]);
        const n2 = n(line[Math.min(line.length - 2, i)], line[Math.min(line.length - 1, i + 1)]);
        const k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
        return [p[0] + ((n1[0] + n2[0]) / k) * s, p[1] + ((n1[1] + n2[1]) / k) * s];
      });
    };

    const measure = (pts) => {
      const at = [0];
      for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { pts, at, length: at[at.length - 1] };
    };

    const pointAt = (t, s) => {
      const d = Math.min(Math.max(s, 0), t.length);
      let i = 1;
      while (i < t.at.length - 1 && t.at[i] < d) i++;
      const k = (d - t.at[i - 1]) / (t.at[i] - t.at[i - 1] || 1);
      const [ax, ay] = t.pts[i - 1];
      const [bx, by] = t.pts[i];
      return [ax + (bx - ax) * k, ay + (by - ay) * k];
    };

    const drawBase = () => {
      bctx.clearRect(0, 0, base.width, base.height);
      bctx.lineWidth = 1;
      bctx.lineJoin = 'round';
      bctx.strokeStyle = LINE;
      for (const t of traces) {
        bctx.beginPath();
        t.pts.forEach(([x, y], i) => (i ? bctx.lineTo(x, y) : bctx.moveTo(x, y)));
        bctx.stroke();
      }
      // pads at the ends, like solder points
      bctx.strokeStyle = PAD;
      bctx.fillStyle = 'rgba(18,19,21,1)';
      for (const t of traces) {
        for (const [x, y] of [t.pts[0], t.pts[t.pts.length - 1]]) {
          bctx.beginPath();
          bctx.arc(x, y, 2.4, 0, Math.PI * 2);
          bctx.fill();
          bctx.stroke();
        }
      }
    };

    const render = (dt, now) => {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(base, 0, 0, width, height);
      if (!reduce) drawPulses(dt, now);
      clearContent(ctx, contentRects(reduce));
    };

    const drawPulses = (dt, now) => {
      if (now >= nextPulse && pulses.length < 5 && traces.length) {
        const long = traces.filter((t) => t.length > STEP * 8);
        const t = (long.length ? long : traces)[Math.floor(Math.random() * (long.length || traces.length))];
        pulses.push({ t, s: 0, speed: 110 + Math.random() * 70, back: Math.random() < 0.5 });
        nextPulse = now + 700 + Math.random() * 1300;
      }
      ctx.lineCap = 'round';
      pulses = pulses.filter((p) => {
        p.s += p.speed * dt;
        const tail = 70;
        if (p.s - tail > p.t.length) return false;
        const pos = (s) => pointAt(p.t, p.back ? p.t.length - s : s);
        const STEPS = 12;
        for (let i = 0; i < STEPS; i++) {
          const a = p.s - (tail * i) / STEPS;
          const b = p.s - (tail * (i + 1)) / STEPS;
          if (a < 0 || b > p.t.length) continue;
          const k = 1 - i / STEPS;
          const [ax, ay] = pos(Math.min(a, p.t.length));
          const [bx, by] = pos(Math.max(b, 0));
          ctx.strokeStyle = `rgba(235,238,241,${0.55 * k * k})`;
          ctx.lineWidth = 0.6 + 1.1 * k;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
        if (p.s <= p.t.length) {
          const [hx, hy] = pos(p.s);
          ctx.save();
          ctx.shadowColor = 'rgba(255,255,255,0.9)';
          ctx.shadowBlur = 12;
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.arc(hx, hy, 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        return true;
      });
    };

    const loop = (now) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      render(dt, now);
      frame = requestAnimationFrame(loop);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      last = performance.now();
      // With reduced motion there are no pulses: draw only when the page moves
      frame = requestAnimationFrame(reduce ? () => render(0, last) : loop);
    };

    const resize = () => {
      if (window.innerWidth === width && traces.length) return; // phones resize height on scroll
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.screen.height > window.innerHeight ? Math.max(window.innerHeight, window.screen.height) : window.innerHeight;
      for (const [c, x] of [[base, bctx], [layer, ctx]]) {
        c.width = width * dpr;
        c.height = height * dpr;
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      layer.style.width = `${width}px`;
      layer.style.height = `${height}px`;
      traces = build(width, height);
      pulses = [];
      drawBase();
      restart();
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', restart);
    if (reduce) window.addEventListener('scroll', restart, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', restart);
      window.removeEventListener('scroll', restart);
    };
  }, [reduce]);

  return (
    <div className="circuit absolute inset-0">
      <canvas ref={canvasRef} className="absolute left-0 top-0" />
    </div>
  );
}
