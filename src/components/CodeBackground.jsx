import { useEffect, useRef } from 'react';

/*
  Background for the whole site: a rich warm black with soft light and grain, and a grid of very faint rounded tiles.
  The tiles stay completely still. On top, tiny specks of peach-gold dust float slowly upwards with a very faint golden
  halo, and now and then one gently brightens. Only dots: no lines, no star shapes.
  The dust ignores scrolling, clicks and the mouse, and stays still for people who prefer reduced motion.
*/

const TILE_COLOR = '#EADBC3'; // cream, same as the theme accent
const TILE_ALPHA = 0.007; // how visible the tiles are (very subtle)

const DUST_RGB = '242, 200, 150'; // soft peach-gold, matching the warm light from the top
function Dust() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, lastW = -1, specks = [], frame = 0, last = 0;

    // soft round halo, drawn once and reused for every speck
    const halo = document.createElement('canvas');
    halo.width = halo.height = 64;
    const hg = halo.getContext('2d');
    const grad = hg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, `rgba(${DUST_RGB}, 0.55)`);
    grad.addColorStop(0.35, `rgba(${DUST_RGB}, 0.14)`);
    grad.addColorStop(1, `rgba(${DUST_RGB}, 0)`);
    hg.fillStyle = grad;
    hg.fillRect(0, 0, 64, 64);

    const nextGlint = () => 4 + Math.random() * 14; // seconds until this speck sparkles again

    const make = () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.5 + Math.random() * 1, // tiny core: half a pixel to 1.5px
      vx: (Math.random() - 0.5) * 6, // drifts slowly sideways...
      vy: -(2 + Math.random() * 5), // ...and gently upwards, like gold dust in warm air
      a: 0.15 + Math.random() * 0.3, // brightness
      tw: Math.random() * Math.PI * 2, // twinkle phase
      ts: 0.4 + Math.random() * 0.8, // twinkle speed
      wait: Math.random() * 12, // countdown to the next sparkle
      g: 0, // sparkle progress (0 = not sparkling)
      gl: 5 + Math.random() * 5, // sparkle ray length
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
        const count = Math.round(Math.min(W < 768 ? 34 : 90, (W * H) / (W < 768 ? 11000 : 15500)));
        specks = Array.from({ length: count }, make);
      }
    };

    const draw = (dt) => {
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; // light adds up, so the sparkles glow instead of looking painted on
      for (const p of specks) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.tw += p.ts * dt;
        if (p.x < -12) p.x = W + 12; else if (p.x > W + 12) p.x = -12;
        if (p.y < -12) p.y = H + 12; else if (p.y > H + 12) p.y = -12;
        if (p.g > 0) { p.g += dt / 1.4; if (p.g >= 1) { p.g = 0; p.wait = nextGlint(); } }
        else if ((p.wait -= dt) <= 0) p.g = 0.0001;

        const alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
        const s = p.g > 0 ? Math.sin(p.g * Math.PI) : 0; // a gentle shine that rises and fades smoothly
        const hr = p.r * 3.5 + s * 1.5; // a faint golden halo, only a few pixels wide
        g.globalAlpha = Math.min(1, (alpha + s * 0.25) * 0.5);
        g.drawImage(halo, p.x - hr, p.y - hr, hr * 2, hr * 2);
        g.globalAlpha = 1;
        g.fillStyle = `rgba(${DUST_RGB}, ${Math.min(1, alpha * 1.3 + s * 0.2)})`;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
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
      {/* laptop: warm black with soft light from the top */}
      <div
        className="absolute inset-0 hidden md:block"
        style={{
          background: [
            // laptop: like the phone, a soft beige light falling from the top centre, a hint of warmth along the
            // bottom, and gently darker corners so the content sits on rich, framed darkness
            'radial-gradient(66% 66% at 50% -14%, rgba(240, 204, 158, 0.42), rgba(214, 156, 98, 0.16) 45%, transparent 78%)',
            // a very faint extension of the same light, reaching down to the middle of the screen
            'radial-gradient(80% 75% at 50% 0%, rgba(240, 204, 158, 0.07), rgba(214, 156, 98, 0.03) 55%, transparent 85%)',
            'radial-gradient(70% 30% at 50% 112%, rgba(205, 165, 120, 0.12), transparent 70%)',
            'radial-gradient(120% 100% at 50% 40%, transparent 50%, rgba(0, 0, 0, 0.5))',
          ].join(', '),
        }}
      />
      {/* phones: warm black with soft light from the top */}
      <div
        className="absolute inset-0 md:hidden"
        style={{
          background: [
            // phones: pitch black, lit only from the top like a soft spotlight that fades out by the middle of the
            // screen. No glow at the bottom or sides (side glows look like smudges on a narrow screen).
            'radial-gradient(140% 42% at 50% -6%, rgba(240, 204, 158, 0.25), rgba(214, 156, 98, 0.085) 45%, transparent 80%)',
            // a very faint extension of the same light, reaching down to the middle of the screen
            'radial-gradient(150% 62% at 50% 0%, rgba(240, 204, 158, 0.07), rgba(214, 156, 98, 0.03) 55%, transparent 85%)',
            'linear-gradient(#030303, #020202)',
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
