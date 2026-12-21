import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const GAP = 22; // distance between dots, px
const SIZE = 1.1; // dot radius, px
const BASE_ALPHA = 0.23;
const SPOT = 150; // radius of the light around the mouse, px

/**
 * An even grid of tiny dots, like an LED board. The dots near the mouse light up softly;
 * on phones and with reduced motion the grid stays still.
 */
export default function DotMatrix() {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const base = document.createElement('canvas'); // dots are drawn once here, then copied each frame
    const layer = canvasRef.current;
    const bctx = base.getContext('2d');
    const ctx = layer.getContext('2d');
    const hasMouse = window.matchMedia('(pointer: fine)').matches;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let ox = 0;
    let frame;
    let last = performance.now();
    // where the light is (eased toward the mouse) and how strong it is (fades when the mouse leaves)
    const spot = { x: -999, y: -999, tx: -999, ty: -999, power: 0, on: false };

    const dotX = (c) => ox + c * GAP;
    const dotY = (r) => GAP / 2 + r * GAP;

    const drawBase = () => {
      bctx.clearRect(0, 0, width, height);
      bctx.fillStyle = `rgba(230,234,238,${BASE_ALPHA})`;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          bctx.beginPath();
          bctx.arc(dotX(c), dotY(r), SIZE, 0, Math.PI * 2);
          bctx.fill();
        }
      }
    };

    // Brighten one dot: k runs from 0 (resting) to 1 (fully lit)
    const light = (x, y, k) => {
      ctx.fillStyle = `rgba(255,255,255,${0.06 * k})`;
      ctx.beginPath();
      ctx.arc(x, y, 4.5 * k, 0, Math.PI * 2); // faint halo
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${BASE_ALPHA + 0.6 * k})`;
      ctx.beginPath();
      ctx.arc(x, y, SIZE + 0.6 * k, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawSpot = (dt) => {
      spot.power += ((spot.on ? 1 : 0) - spot.power) * Math.min(1, dt * 4);
      if (spot.power < 0.01) return;
      const ease = Math.min(1, dt * 9);
      spot.x += (spot.tx - spot.x) * ease;
      spot.y += (spot.ty - spot.y) * ease;
      const c0 = Math.max(0, Math.floor((spot.x - SPOT - ox) / GAP));
      const c1 = Math.min(cols - 1, Math.ceil((spot.x + SPOT - ox) / GAP));
      const r0 = Math.max(0, Math.floor((spot.y - SPOT - GAP / 2) / GAP));
      const r1 = Math.min(rows - 1, Math.ceil((spot.y + SPOT - GAP / 2) / GAP));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const x = dotX(c);
          const y = dotY(r);
          const d = Math.hypot(x - spot.x, y - spot.y);
          if (d >= SPOT) continue;
          const k = (1 - d / SPOT) ** 2 * spot.power;
          if (k > 0.03) light(x, y, k);
        }
      }
    };

    const render = (dt) => {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(base, 0, 0, width, height);
      if (hasMouse && !reduce) drawSpot(dt);
    };

    const loop = (now) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      render(dt);
      frame = requestAnimationFrame(loop);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      last = performance.now();
      // Without a mouse (phones) or with reduced motion nothing moves: the dots are drawn once
      frame = requestAnimationFrame(reduce || !hasMouse ? () => render(0) : loop);
    };

    const resize = () => {
      if (window.innerWidth === width && cols) return; // phones resize height on scroll
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = Math.max(window.innerHeight, window.screen.height || 0);
      for (const [c, x] of [[base, bctx], [layer, ctx]]) {
        c.width = width * dpr;
        c.height = height * dpr;
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      layer.style.width = `${width}px`;
      layer.style.height = `${height}px`;
      // centre the grid so the margins are equal on both sides
      ox = (width % GAP) / 2 + GAP / 2;
      cols = Math.floor((width - ox) / GAP) + 1;
      rows = Math.floor((height - GAP / 2) / GAP) + 1;
      drawBase();
      restart();
    };

    const onMove = (e) => {
      if (!spot.on) {
        // start the light where the mouse is, instead of sliding in from a corner
        if (spot.power < 0.05) {
          spot.x = e.clientX;
          spot.y = e.clientY;
        }
        spot.on = true;
      }
      spot.tx = e.clientX;
      spot.ty = e.clientY;
    };
    const onLeave = () => {
      spot.on = false;
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', restart);
    if (hasMouse && !reduce) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', restart);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [reduce]);

  return (
    <div className="bg-pattern absolute inset-0">
      <canvas ref={canvasRef} className="absolute left-0 top-0" />
    </div>
  );
}
