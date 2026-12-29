import { useEffect, useRef } from 'react';

/*
  Background for the whole site: a rich warm black with soft light and grain, and a grid of very faint rounded tiles.
  The tiles stay completely still. On top, a few specks of beige dust drift slowly and twinkle,
  and specks that pass close to each other are joined by a hairline, like a quiet network.
  The dust ignores scrolling, clicks and the mouse, and stays still for people who prefer reduced motion.
*/

const TILE_COLOR = '#EADBC3'; // cream, same as the theme accent
const TILE_ALPHA = 0.007; // how visible the tiles are (very subtle)

const DUST_RGB = '234, 219, 195';
const LINK_DIST = 110; // how close two specks must be before a hairline joins them

function Dust() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, lastW = -1, specks = [], frame = 0, last = 0;

    const make = () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.5 + Math.random() * 1.1, // tiny: half a pixel to 1.6px
      vx: (Math.random() - 0.5) * 9, // a few pixels a second, in any direction
      vy: (Math.random() - 0.5) * 9,
      a: 0.12 + Math.random() * 0.28, // brightness
      tw: Math.random() * Math.PI * 2, // twinkle phase
      ts: 0.4 + Math.random() * 0.8, // twinkle speed
    });

    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = W * d;
      canvas.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      // re-scatter only when the width changes, so a phone's address bar hiding doesn't make the dust jump
      if (W !== lastW) {
        lastW = W;
        const count = Math.round(Math.min(W < 768 ? 26 : 70, (W * H) / (W < 768 ? 14000 : 20000)));
        specks = Array.from({ length: count }, make);
      }
    };

    const draw = (dt) => {
      g.clearRect(0, 0, W, H);
      const links = W >= 768; // phones: dust only, no lines, to keep it calm
      for (const p of specks) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.tw += p.ts * dt;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
      if (links) {
        g.lineWidth = 0.6;
        for (let i = 0; i < specks.length; i++) {
          for (let j = i + 1; j < specks.length; j++) {
            const a = specks[i], b = specks[j];
            const dx = a.x - b.x, dy = a.y - b.y, dist = Math.hypot(dx, dy);
            if (dist < LINK_DIST) {
              g.strokeStyle = `rgba(${DUST_RGB}, ${0.07 * (1 - dist / LINK_DIST)})`;
              g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
            }
          }
        }
      }
      for (const p of specks) {
        const alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
        g.fillStyle = `rgba(${DUST_RGB}, ${alpha})`;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
    };

    const tick = (t) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      draw(dt);
      frame = requestAnimationFrame(tick);
    };

    size();
    if (still) draw(0); else frame = requestAnimationFrame(tick);
    const onResize = () => { size(); if (still) draw(0); };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', onResize); };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export default function CodeBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas.getContext('2d');

    const paint = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      const W = canvas.clientWidth || window.innerWidth;
      const H = canvas.clientHeight || window.innerHeight;
      canvas.width = W * d;
      canvas.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = TILE_COLOR;
      g.globalAlpha = W < 768 ? TILE_ALPHA * 0.45 : TILE_ALPHA; // phones: tiles almost invisible, so they never distract
      const S = W < 700 ? 46 : 58;
      for (let j = 0, y = 0; y < H; j++, y += S) {
        for (let i = 0, x = 0; x < W; i++, x += S) {
          g.beginPath();
          g.roundRect(x + 3, y + 3, S - (i % 4 === 3 ? 14 : 6), S - (j % 3 === 2 ? 14 : 6), 5);
          g.fill();
        }
      }
    };

    paint();
    const watch = new ResizeObserver(paint);
    watch.observe(canvas);
    window.addEventListener('resize', paint);
    return () => {
      watch.disconnect();
      window.removeEventListener('resize', paint);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-ink-950">
      {/* rich black with beige light glowing in from the edges and the top; the centre stays deepest */}
      <div
        className="absolute inset-0 hidden md:block"
        style={{
          background: [
            // beige light glowing in from the left and right edges, like warm light behind the screen
            'radial-gradient(32% 80% at -6% 62%, rgba(234, 219, 195, 0.32), rgba(205, 165, 120, 0.13) 40%, transparent 78%)',
            'radial-gradient(32% 80% at 106% 34%, rgba(234, 219, 195, 0.28), rgba(205, 165, 120, 0.11) 40%, transparent 78%)',
            // a soft wash of light from the top
            'radial-gradient(55% 28% at 50% -6%, rgba(234, 219, 195, 0.1), transparent 80%)',
            // the middle stays the deepest black, so the content sits on rich darkness
            'radial-gradient(42% 60% at 50% 50%, rgba(0, 0, 0, 0.5), transparent 85%)',
          ].join(', '),
        }}
      />
      {/* phones: warm black with soft light from the top */}
      <div
        className="absolute inset-0 md:hidden"
        style={{
          background: [
            // phones: the laptop's warm black, lit from above like a soft spotlight, with a hint of warmth at the
            // bottom and gently darker corners. Side glows look like smudges on a narrow screen, so there are none.
            'radial-gradient(140% 55% at 50% -6%, rgba(234, 219, 195, 0.22), rgba(205, 165, 120, 0.08) 45%, transparent 78%)',
            'radial-gradient(120% 32% at 50% 108%, rgba(205, 165, 120, 0.1), transparent 70%)',
            'radial-gradient(150% 100% at 50% 45%, transparent 55%, rgba(0, 0, 0, 0.45))',
          ].join(', '),
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <Dust />
      {/* very fine film grain so the black has texture instead of looking flat */}
      <div className="bg-grain absolute inset-0 opacity-[0.025] mix-blend-soft-light md:opacity-[0.05]" />
    </div>
  );
}
