import { useEffect, useRef } from 'react';

/*
  Background for the whole site: a rich warm black with soft light and grain, and a grid of very faint rounded tiles.
  Everything stays completely still.
  No animation and no mouse, click or scroll effects. It is only redrawn when the window changes size.
*/

const TILE_COLOR = '#EADBC3'; // cream, same as the theme accent
const TILE_ALPHA = 0.007; // how visible the tiles are (very subtle)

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
      {/* phones: the same beige edge light, but very soft, with the middle kept deep black */}
      <div
        className="absolute inset-0 md:hidden"
        style={{
          background: [
            // phones: a pitch-black base with a soft beige glow breathing in from the two edges
            'radial-gradient(38% 50% at -10% 68%, rgba(234, 219, 195, 0.12), rgba(205, 165, 120, 0.05) 45%, transparent 78%)',
            'radial-gradient(38% 50% at 110% 26%, rgba(234, 219, 195, 0.11), rgba(205, 165, 120, 0.045) 45%, transparent 78%)',
            'radial-gradient(60% 50% at 50% 50%, rgba(0, 0, 0, 0.6), transparent 85%)',
            'linear-gradient(#030303, #020202)',
          ].join(', '),
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {/* very fine film grain so the black has texture instead of looking flat */}
      <div className="bg-grain absolute inset-0 opacity-[0.025] mix-blend-soft-light md:opacity-[0.05]" />
    </div>
  );
}
