import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import CircuitTraces from './CircuitTraces.jsx';
import { clearContent, contentRects } from './contentRects.js';

const SNIPPETS = [
  "const build = () => ship();",
  'SELECT * FROM dreams;',
  'model.fit(X, y)',
  'while (true) learn();',
  'useEffect(() => {}, []);',
  'npm run dev',
  "app.get('/api', handler);",
  "import React from 'react';",
  'def make_it_count():',
  "git commit -m 'ship'",
  '> portfolio.init()',
  '{ }',
  '</>',
];
const COLORS = ['214,219,224', '150,157,165', '245,246,248'];
// Light rays fan out from above the top right: left %, width px, lean, sway seconds, strength
const RAYS = [
  { left: 34, width: 150, lean: 26, time: 19, strength: 0.1 },
  { left: 52, width: 230, lean: 17, time: 25, strength: 0.1 },
  { left: 68, width: 120, lean: 9, time: 16, strength: 0.1 },
  { left: 82, width: 200, lean: 1, time: 22, strength: 0.1 },
];
const CLEARANCE = 18; // px kept empty around content

/** Small code snippets drifting upward, plus an occasional spark crossing the page. */
export default function CodeBackground() {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let bits = [];
    let content = [];
        let frame;
    let last = performance.now();
    let spark = null;
    let nextSpark = last + 3000;

    const setFont = (size) => {
      ctx.font = `${size}px "JetBrains Mono", monospace`;
    };

    const makeBit = (anywhere) => {
      const text = SNIPPETS[Math.floor(Math.random() * SNIPPETS.length)];
      const size = 10 + Math.random() * 1.5;
      setFont(size);
      return {
        text,
        size,
        w: ctx.measureText(text).width,
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 15 + Math.random() * 120,
        speed: 6 + Math.random() * 9, // px per second, upward
        sway: 5 + Math.random() * 8,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.5 + Math.random() * 0.2,
        show: 0, // 0 hidden, 1 visible: eased so snippets never pop
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    };

    const isClear = (x, y, b) =>
      !content.some(
        (r) =>
          x < r.right + CLEARANCE &&
          x + b.w > r.left - CLEARANCE &&
          y - b.size < r.bottom + CLEARANCE &&
          y > r.top - CLEARANCE,
      );

    // Snippets never overlap each other: the more visible one stays, and the other
    // fades out once they come within NEAR px, and is not drawn at all if they touch
    const NEAR = 16;
    const hits = (boxes, x, y, b, pad) =>
      boxes.some((o) => x - pad < o.r && x + b.w + pad > o.l && y - b.size - pad < o.b && y + pad > o.t);

    const drawBits = (dt, now) => {
      for (const b of bits) {
        b.y -= b.speed * dt;
        if (b.y < -20) Object.assign(b, makeBit(false));
      }
      const placed = [];
      // strongest first, so a snippet already on screen keeps its place
      for (const b of [...bits].sort((p, q) => q.show - p.show)) {
        const x = b.x + Math.sin(now / 2600 + b.phase) * b.sway;
        const target = isClear(x, b.y, b) && !hits(placed, x, b.y, b, NEAR) ? 1 : 0;
        // leaves quickly when content or another snippet arrives, returns slowly
        b.show = reduce ? target : b.show + (target - b.show) * Math.min(1, dt * (target ? 1.5 : 9));
        if (b.show < 0.02 || hits(placed, x, b.y, b, 2)) continue;
        placed.push({ l: x, r: x + b.w, t: b.y - b.size, b: b.y + 3 });
        setFont(b.size);
        ctx.fillStyle = `rgba(${b.color},${b.alpha * b.show})`;
        ctx.fillText(b.text, x, b.y);
      }
    };

    // The spark follows a shallow rising arc from one side of the page to the other
    const makeSpark = () => ({
      fromLeft: Math.random() < 0.7,
      y0: height * (0.45 + Math.random() * 0.45),
      rise: height * (0.25 + Math.random() * 0.25),
      tail: Math.min(150, Math.max(70, width * 0.12)),
      age: 0,
      life: 3.2 + Math.min(1.6, width / 1000), // seconds to cross
    });

    const sparkAt = (s, dist) => {
      const p = dist / (width + s.tail);
      return { x: s.fromLeft ? dist : width - dist, y: s.y0 - s.rise * Math.sin((p * Math.PI) / 2) };
    };

    const drawSpark = (dt, now) => {
      if (!spark && now >= nextSpark) spark = makeSpark();
      if (!spark) return;
      spark.age += dt;
      const t = spark.age / spark.life;
      if (t >= 1) {
        spark = null;
        nextSpark = now + 5000 + Math.random() * 4000; // every 5-9 s
        return;
      }
      const dist = t * (width + spark.tail);
      const fade = Math.min(1, t * 6, (1 - t) * 6);
      ctx.save();
      ctx.lineCap = 'round';
      const STEPS = 16;
      for (let i = 0; i < STEPS; i++) {
        const a = sparkAt(spark, dist - (spark.tail * i) / STEPS);
        const b = sparkAt(spark, dist - (spark.tail * (i + 1)) / STEPS);
        const k = 1 - i / STEPS;
        ctx.strokeStyle = `rgba(220,224,228,${0.65 * k * k * fade})`;
        ctx.lineWidth = 0.4 + 1.1 * k;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      const head = sparkAt(spark, dist);
      ctx.shadowColor = 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = `rgba(255,255,255,${0.85 * fade})`;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (now) => {
      const dt = reduce ? 0 : Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      content = contentRects(reduce);
      ctx.clearRect(0, 0, width, height);
      drawBits(dt, reduce ? 0 : now);
      if (reduce) return;
      drawSpark(dt, now);
      clearContent(ctx, content); // the spark passes behind content too
      frame = requestAnimationFrame(draw);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const widthChanged = window.innerWidth !== width;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Phones change height when the address bar hides: keep the snippets then
      if (widthChanged) {
        const codes = width < 640 ? 10 : width < 1024 ? 16 : 22;
        bits = Array.from({ length: codes }, () => makeBit(true));
      }
      restart();
    };

    const onVisibility = () => {
      last = performance.now();
      if (!spark) nextSpark = last + 3000;
      restart();
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    // With reduced motion there is no loop, so redraw when content moves
    if (reduce) window.addEventListener('scroll', restart, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', restart);
    };
  }, [reduce]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* black backdrop with soft silver light from above and faint circuit-board traces */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(1000px 640px at 78% -8%, rgba(190, 198, 206, 0.13), transparent 66%)',
            'radial-gradient(900px 620px at 100% 108%, rgba(150, 158, 166, 0.08), transparent 64%)',
            'radial-gradient(900px 700px at -8% 100%, rgba(0, 0, 0, 0.35), transparent 66%)',
            'linear-gradient(180deg, #18191C 0%, #121315 55%, #0C0D0F 100%)',
          ].join(', '),
        }}
      />
      <div className="bg-shine" />
      <CircuitTraces />
      {RAYS.map((ray) => (
        <div
          key={ray.left}
          className="light-ray"
          style={{
            left: `${ray.left}%`,
            width: ray.width,
            '--lean': `${ray.lean}deg`,
            '--ray': ray.strength,
            animationDuration: `${ray.time}s`,
          }}
        />
      ))}
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}
