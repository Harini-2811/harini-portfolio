import { useEffect, useRef } from 'react';

/*
  Animated tile background for the whole site.
  One grid of faint rounded tiles covers the screen. Each section lights the tiles in its own moving pattern,
  the patterns cross-fade (with a soft wave) as you scroll from one section to the next,
  tiles glow near the mouse, and a click sends out a ripple.
*/

const TILE_COLOR = '#EADBC3'; // cream, same as the theme accent

// Calm settings: how fast the patterns move, how bright they get, and how strong the mouse and click effects are
const SPEED = 0.45; // 1 = original speed
const PATTERN_GLOW = 0.06;
const MOUSE_GLOW = 0.07;
const CLICK_RIPPLE = 0.08;
const SECTION_WAVE = 0.035;
const MAX_ALPHA = 0.16; // no tile ever gets brighter than this

const pos = (v) => (v > 0 ? v : 0);
const rnd = (i) => {
  const v = Math.sin(i * 91.7) * 4373.1;
  return v - Math.floor(v);
};

// Moving patterns. Each returns how lit a tile is (0 to about 1) at centre (x, y), column i, row j, time t.
const PATTERNS = {
  // rings spreading out from behind the photo (right side of the hero)
  rings: (x, y, i, j, t, W, H) => {
    const d = Math.hypot(x - W * (W < 1024 ? 0.5 : 0.72), y - H * (W < 1024 ? 0.3 : 0.5));
    return pos(Math.sin(d / 85 - t * 1.3)) ** 3 * pos(1 - d / (W * 0.8)) * 1.1;
  },
  // a diagonal band of light sweeping across
  sweep: (x, y, i, j, t, W, H) => {
    const a = (((t * 0.13) % 1.5) - 0.25) * W + (y - H / 2) * 0.35;
    return pos(1 - Math.abs(x - a) / 230) ** 2;
  },
  // two soft lights circling each other
  orbs: (x, y, i, j, t, W, H) =>
    Math.max(
      pos(1 - Math.hypot(x - W * (0.5 + 0.46 * Math.sin(t * 0.4)), y - H * (0.4 + 0.3 * Math.cos(t * 0.55))) / 260),
      pos(1 - Math.hypot(x - W * (0.5 - 0.46 * Math.sin(t * 0.4)), y - H * (0.6 - 0.3 * Math.cos(t * 0.55))) / 260),
    ),
  // bars rising and falling, like an equaliser
  bars: (x, y, i, j, t, W, H) => {
    const u = 1 - y / H;
    const h = 0.36 + 0.2 * Math.sin(i * 0.8 + t * 0.9) + 0.12 * Math.sin(i * 2.1 - t * 0.7);
    return pos(Math.min(1, (h - u) * 6)) * (0.3 + (0.7 * u) / Math.max(0.1, h)) * 0.8;
  },
  // rings spreading from the left edge
  pulse: (x, y, i, j, t, W, H) => {
    const d = Math.hypot(x - W * 0.12, y - H * 0.5);
    return pos(Math.sin(d / 75 - t * 1.5)) ** 4 * pos(1 - d / (W * 0.95));
  },
  // a glowing horizon rising from the bottom
  horizon: (x, y, i, j, t, W, H) => {
    const u = Math.abs(x / W - 0.5) * 2;
    const h = 0.12 + u * u * 0.75 + 0.07 * Math.sin(i * 1.3 + t);
    return pos(Math.min(1, (h - (1 - y / H)) * 5)) * (0.35 + 0.65 * (1 - y / H));
  },
};

// Which pattern each section uses
const SECTION_PATTERN = {
  home: 'rings',
  about: 'sweep',
  achievements: 'pulse',
  experience: 'orbs',
  clubs: 'orbs',
  skills: 'bars',
  projects: 'orbs',
  certificates: 'sweep',
  languages: 'pulse',
  links: 'sweep',
  contact: 'horizon',
};

export default function CodeBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0;
    let H = 0;
    let zone = 'rings';
    let from = 'rings';
    let mix = 1;
    let waves = []; // [x, y, startMs, durationMs, speed, strength]
    let px = -999, py = -999, qx = -999, qy = -999, heat = 0, want = 0;
    let old = 0;
    let raf = 0;

    const paint = (ms) => {
      const t = (ms / 1000) * SPEED;
      const S = W < 700 ? 46 : 58;
      // clear the whole bitmap, whatever size it has
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      g.restore();
      g.fillStyle = TILE_COLOR;
      waves = waves.filter((v) => ms - v[2] < v[3]);
      const m = mix * mix * (3 - 2 * mix);
      const reach = Math.hypot(W, H);
      const now = PATTERNS[zone];
      const before = PATTERNS[from];
      for (let j = 0, y = 0; y < H; j++, y += S) {
        for (let i = 0, x = 0; x < W; i++, x += S) {
          const cx = x + S / 2;
          const cy = y + S / 2;
          const b = heat ? pos(1 - Math.hypot(cx - px, cy - py) / 160) : 0;
          let o =
            0.012 +
            (now(cx, cy, i, j, t, W, H) * m + (m < 1 ? before(cx, cy, i, j, t, W, H) * (1 - m) : 0)) * PATTERN_GLOW +
            b * b * MOUSE_GLOW * heat;
          for (const v of waves) {
            const a = (ms - v[2]) / v[3];
            const d = Math.abs(Math.hypot(v[0] - cx, v[1] - cy) - a * reach * v[4]);
            o += pos(1 - d / 110) * (1 - a) * v[5];
          }
          // never brighter than MAX_ALPHA, and a bad value draws nothing (instead of keeping an old opacity)
          g.globalAlpha = Number.isFinite(o) ? Math.min(MAX_ALPHA, Math.max(0, o)) : 0;
          g.beginPath();
          g.roundRect(x + 3, y + 3, S - (i % 4 === 3 ? 14 : 6), S - (j % 3 === 2 ? 14 : 6), 5);
          g.fill();
        }
      }
      g.globalAlpha = 0;
    };

    // Size from the canvas itself, so a zoom, resize or page update can never leave part of it undrawn
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = W * d;
      canvas.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      paint(performance.now());
    };

    // The section crossing the middle of the screen picks the pattern
    const pickZone = () => {
      let id = 'home';
      for (const s of document.querySelectorAll('main section[id]')) {
        if (s.getBoundingClientRect().top < H * 0.5) id = s.id;
      }
      const next = SECTION_PATTERN[id] || 'sweep';
      if (next === zone) return;
      from = zone;
      zone = next;
      mix = 0;
      if (!still) waves.push([W * 0.5, H, performance.now(), 2200, 1.1, SECTION_WAVE]);
      else paint(performance.now());
    };

    const loop = (ms) => {
      raf = requestAnimationFrame(loop);
      if (ms - old < 30 || document.hidden) return; // about 30 frames a second is plenty
      const dt = Math.min(100, ms - old);
      old = ms;
      mix = Math.min(1, mix + dt / 1800); // slower, smoother cross-fade between sections
      px += (qx - px) * 0.16;
      py += (qy - py) * 0.16;
      heat += (want - heat) * 0.05;
      paint(ms);
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (!want) {
        px = e.clientX;
        py = e.clientY;
      }
      qx = e.clientX;
      qy = e.clientY;
      want = 1;
    };
    const onLeave = () => {
      want = 0;
    };
    const onClick = (e) => {
      if (e.detail) waves.push([e.clientX, e.clientY, performance.now(), 1800, 0.6, CLICK_RIPPLE]);
    };

    size();
    pickZone();
    window.addEventListener('resize', size);
    const watch = new ResizeObserver(size);
    watch.observe(canvas);
    window.addEventListener('scroll', pickZone, { passive: true });
    if (!still) {
      mix = 1;
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      window.addEventListener('click', onClick);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener('resize', size);
      window.removeEventListener('scroll', pickZone);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-ink-950">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
