import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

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
const COLORS = ['140,196,230', '128,164,186', '186,219,238'];
// Snippets fade out while they would sit behind any of these
const CONTENT = 'h1, h2, h3, p, a, button, label, figure, img, .chip, .glass';
// Light rays fan out from above the top right: left %, width px, lean, sway seconds, strength
const RAYS = [
  { left: 34, width: 150, lean: 26, time: 19, strength: 0.09 },
  { left: 52, width: 230, lean: 17, time: 25, strength: 0.12 },
  { left: 68, width: 120, lean: 9, time: 16, strength: 0.1 },
  { left: 82, width: 200, lean: 1, time: 22, strength: 0.1 },
];
const CLEARANCE = 10; // px kept empty around content

/** Small code snippets and tiny bubbles drifting upward, plus an occasional spark crossing the page. */
export default function CodeBackground() {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let bits = [];
    let bubbles = [];
    let content = [];
    let nextScan = 0;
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

    const scanContent = () => {
      content = [];
      document.querySelectorAll(CONTENT).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 1 && r.bottom > -60 && r.top < height + 60) content.push(r);
      });
    };

    const isClear = (x, y, b) =>
      !content.some(
        (r) =>
          x < r.right + CLEARANCE &&
          x + b.w > r.left - CLEARANCE &&
          y - b.size < r.bottom + CLEARANCE &&
          y > r.top - CLEARANCE,
      );

    const drawBits = (dt, now) => {
      for (const b of bits) {
        b.y -= b.speed * dt;
        if (b.y < -20) Object.assign(b, makeBit(false));
        const x = b.x + Math.sin(now / 2600 + b.phase) * b.sway;
        const target = isClear(x, b.y, b) ? 1 : 0;
        // leaves quickly when content arrives, returns slowly
        b.show = reduce ? target : b.show + (target - b.show) * Math.min(1, dt * (target ? 1.5 : 9));
        if (b.show < 0.02) continue;
        setFont(b.size);
        ctx.fillStyle = `rgba(${b.color},${b.alpha * b.show})`;
        ctx.fillText(b.text, x, b.y);
      }
    };

    const makeBubble = (anywhere) => {
      const r = 1.5 + Math.random() ** 2 * 7; // mostly tiny, a few larger
      return {
        r,
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 10 + Math.random() * 80,
        speed: 7 + r * 1.6, // larger ones rise faster
        phase: Math.random() * Math.PI * 2,
        alpha: 0.36 + Math.random() * 0.22,
        show: 0,
      };
    };

    // A thin rim with a small highlight, like a water droplet
    const drawBubbles = (dt, now) => {
      for (const b of bubbles) {
        b.y -= b.speed * dt;
        if (b.y < -20) Object.assign(b, makeBubble(false));
        const x = b.x + Math.sin(now / 2200 + b.phase) * 6;
        const target = isClear(x - b.r, b.y + b.r, { w: b.r * 2, size: b.r * 2 }) ? 1 : 0;
        b.show = reduce ? target : b.show + (target - b.show) * Math.min(1, dt * (target ? 1.5 : 9));
        if (b.show < 0.02) continue;
        const a = b.alpha * b.show;
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = `rgba(186,219,238,${a})`;
        ctx.fillStyle = `rgba(140,196,230,${a * 0.18})`;
        ctx.beginPath();
        ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${a * 1.6})`;
        ctx.beginPath();
        ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, Math.max(0.5, b.r * 0.16), 0, Math.PI * 2);
        ctx.fill();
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
        ctx.strokeStyle = `rgba(170,214,240,${0.65 * k * k * fade})`;
        ctx.lineWidth = 0.4 + 1.1 * k;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      const head = sparkAt(spark, dist);
      ctx.shadowColor = 'rgba(140,196,230,1)';
      ctx.shadowBlur = 16;
      ctx.fillStyle = `rgba(240,248,253,${0.85 * fade})`;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (now) => {
      const dt = reduce ? 0 : Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      if (reduce || now >= nextScan) {
        scanContent();
        nextScan = now + 120;
      }
      ctx.clearRect(0, 0, width, height);
      drawBubbles(dt, reduce ? 0 : now);
      drawBits(dt, reduce ? 0 : now);
      if (reduce) return;
      drawSpark(dt, now);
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
        const [codes, drops] = width < 640 ? [10, 11] : width < 1024 ? [16, 17] : [22, 24];
        bits = Array.from({ length: codes }, () => makeBit(true));
        bubbles = Array.from({ length: drops }, () => makeBubble(true));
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
      {/* ocean-blue backdrop with light from above, deepening toward the bottom left */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(1000px 640px at 78% -8%, rgba(36, 108, 156, 0.30), transparent 66%)',
            'radial-gradient(900px 620px at 100% 108%, rgba(16, 70, 108, 0.36), transparent 64%)',
            'radial-gradient(900px 700px at -8% 100%, rgba(5, 14, 20, 0.55), transparent 66%)',
            'linear-gradient(180deg, #06202F 0%, #051926 55%, #050E14 100%)',
          ].join(', '),
        }}
      />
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
