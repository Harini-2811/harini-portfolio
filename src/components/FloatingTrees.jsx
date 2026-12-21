import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const LEVEL = 30; // vertical gap between levels of a tree, px (before scaling)
const NODE = 4.5; // node radius, px (before scaling)
const MOUSE = 220; // trees this close to the mouse glow brighter, px

/** Build one random binary tree: node positions and parent-child links, relative to the root. */
function makeShape() {
  const nodes = [[0, 0]];
  const links = [];
  const grow = (i, x, y, spread, depth) => {
    if (depth > 3) return;
    for (const side of [-1, 1]) {
      // the top levels are always full; deeper levels are sometimes left empty
      if (depth >= 2 && Math.random() < 0.35) continue;
      const child = [x + side * spread, y + LEVEL];
      nodes.push(child);
      links.push([i, nodes.length - 1]);
      grow(nodes.length - 1, child[0], child[1], spread / 2, depth + 1);
    }
  };
  grow(0, 0, 0, 46, 1);
  const xs = nodes.map((n) => n[0]);
  const ys = nodes.map((n) => n[1]);
  return { nodes, links, box: { l: Math.min(...xs), r: Math.max(...xs), b: Math.max(...ys) } };
}

/**
 * Small binary trees drifting slowly across the page, fading in and out.
 * Trees near the mouse glow a little brighter. Kept faint so content always leads.
 */
export default function FloatingTrees() {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const hasMouse = window.matchMedia('(pointer: fine)').matches;
    const mouse = { x: 0, y: 0, power: 0, on: false };
    let width = 0;
    let height = 0;
    let trees = [];
    let frame;
    let last = performance.now();

    // the area a tree covers on screen, padded so trees keep some space between them
    const bounds = (t, pad = 0) => ({
      l: t.x + t.shape.box.l * t.s - NODE * t.s - pad,
      r: t.x + t.shape.box.r * t.s + NODE * t.s + pad,
      t: t.y - NODE * t.s - pad,
      b: t.y + t.shape.box.b * t.s + NODE * t.s + pad,
    });
    const overlaps = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

    const spawn = (first) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 7; // px per second
      const t = {
        shape: makeShape(),
        s: 0.7 + Math.random() * 0.6,
        alpha: 0.27 + Math.random() * 0.15,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: first ? Math.random() * 12 : 0,
        life: 16 + Math.random() * 12, // seconds on screen before fading away
        x: 0,
        y: 0,
      };
      // find a spot that does not overlap another tree
      for (let tries = 0; tries < 20; tries++) {
        t.x = 60 + Math.random() * Math.max(1, width - 120);
        t.y = 20 + Math.random() * Math.max(1, height - 140);
        const mine = bounds(t, 24);
        if (!trees.some((o) => overlaps(mine, bounds(o)))) break;
      }
      return t;
    };

    const makeTrees = () => {
      const count = Math.round(Math.min(16, Math.max(5, (width * height) / 80000)));
      trees = [];
      for (let i = 0; i < count; i++) trees.push(spawn(true));
    };

    const drawTree = (t, glow) => {
      const fadeIn = Math.min(1, t.age / 2.5);
      const fadeOut = Math.min(1, (t.life - t.age) / 2.5);
      const a = t.alpha * Math.max(0, Math.min(fadeIn, fadeOut)) * (1 + 1.4 * glow);
      if (a < 0.005) return;
      const p = (n) => [t.x + n[0] * t.s, t.y + n[1] * t.s];
      const r = NODE * t.s;
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(215,221,227,${a * 0.6})`;
      ctx.beginPath();
      for (const [i, j] of t.shape.links) {
        const [x1, y1] = p(t.shape.nodes[i]);
        const [x2, y2] = p(t.shape.nodes[j]);
        // stop each branch at the edge of its nodes
        const d = Math.hypot(x2 - x1, y2 - y1) || 1;
        const ux = ((x2 - x1) / d) * r;
        const uy = ((y2 - y1) / d) * r;
        ctx.moveTo(x1 + ux, y1 + uy);
        ctx.lineTo(x2 - ux, y2 - uy);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(230,234,238,${a})`;
      for (const n of t.shape.nodes) {
        const [x, y] = p(n);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const draw = (dt) => {
      ctx.clearRect(0, 0, width, height);
      mouse.power += ((mouse.on ? 1 : 0) - mouse.power) * Math.min(1, dt * 4);
      trees = trees.map((t) => {
        t.age += dt;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
        const b = bounds(t);
        const gone = b.r < 0 || b.l > width || b.b < 0 || b.t > height;
        return t.age >= t.life || gone ? spawn(false) : t;
      });
      for (const t of trees) {
        let glow = 0;
        if (mouse.power > 0.01) {
          const b = bounds(t);
          const dx = Math.max(b.l - mouse.x, 0, mouse.x - b.r);
          const dy = Math.max(b.t - mouse.y, 0, mouse.y - b.b);
          glow = Math.max(0, 1 - Math.hypot(dx, dy) / MOUSE) * mouse.power;
        }
        drawTree(t, glow);
      }
    };

    const loop = (now) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      draw(dt);
      frame = requestAnimationFrame(loop);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      last = performance.now();
      // With reduced motion the trees are drawn once and stay still
      frame = requestAnimationFrame(reduce ? () => draw(0) : loop);
    };

    const resize = () => {
      if (window.innerWidth === width && trees.length) return; // phones resize height on scroll
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = Math.max(window.innerHeight, window.screen.height || 0);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeTrees();
      if (reduce) trees.forEach((t) => (t.age = 5)); // fully visible when still
      restart();
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.on = true;
    };
    const onLeave = () => {
      mouse.on = false;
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
