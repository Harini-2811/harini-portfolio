import { useEffect, useRef } from 'react';

/*
  Tile background for the whole site: a grid of very faint rounded tiles that stays completely still.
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
      g.globalAlpha = TILE_ALPHA;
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
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
