import { useEffect, useRef } from 'react';

/*
  Tile background for the whole site: a grid of very faint rounded tiles.
  Two soft lights drift slowly across the tiles, lighting them very slightly.
  The movement runs on its own: nothing reacts to scrolling, clicks or the mouse.
*/

const TILE_COLOR = '#EADBC3'; // cream, same as the theme accent
const BASE_ALPHA = 0.012; // how visible the tiles are
const GLOW = 0.035; // how much the drifting lights brighten the tiles (kept very subtle)
const SPEED = 0.25; // how fast the lights drift
const RADIUS = 300; // how wide each light is, in px

const pos = (v) => (v > 0 ? v : 0);

export default function CodeBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0;
    let H = 0;
    let raf = 0;
    let old = 0;

    const paint = (ms) => {
      const t = (ms / 1000) * SPEED;
      g.clearRect(0, 0, W, H);
      g.fillStyle = TILE_COLOR;
      const S = W < 700 ? 46 : 58;
      // the two lights circle slowly around each other
      const ax = W * (0.5 + 0.42 * Math.sin(t * 0.4));
      const ay = H * (0.4 + 0.28 * Math.cos(t * 0.55));
      const bx = W * (0.5 - 0.42 * Math.sin(t * 0.4));
      const by = H * (0.6 - 0.28 * Math.cos(t * 0.55));
      for (let j = 0, y = 0; y < H; j++, y += S) {
        for (let i = 0, x = 0; x < W; i++, x += S) {
          const cx = x + S / 2;
          const cy = y + S / 2;
          const light = still
            ? 0
            : Math.max(pos(1 - Math.hypot(cx - ax, cy - ay) / RADIUS), pos(1 - Math.hypot(cx - bx, cy - by) / RADIUS));
          g.globalAlpha = BASE_ALPHA + light * light * GLOW;
          g.beginPath();
          g.roundRect(x + 3, y + 3, S - (i % 4 === 3 ? 14 : 6), S - (j % 3 === 2 ? 14 : 6), 5);
          g.fill();
        }
      }
    };

    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = W * d;
      canvas.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      paint(performance.now());
    };

    // about 20 frames a second is plenty for such a slow drift
    const loop = (ms) => {
      raf = requestAnimationFrame(loop);
      if (ms - old < 50 || document.hidden) return;
      old = ms;
      paint(ms);
    };

    size();
    const watch = new ResizeObserver(size);
    watch.observe(canvas);
    window.addEventListener('resize', size);
    if (!still) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener('resize', size);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-ink-950">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
