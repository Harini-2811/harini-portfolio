import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const GAP = 48; // size of each grid square, px
const LINK = 118; // nodes in the same cluster closer than this are joined by a line, px
const MOUSE = 180; // nodes this close to the mouse reach out to it, px

/**
 * A faint square grid with a neural network hanging on it: clusters of connected nodes, bridged
 * to each other. Each node is tied to a grid point and slowly circles around it, so the links keep shifting. On a laptop the
 * nodes near the mouse connect to it. Kept quiet so content always leads.
 */
export default function NeuralNet() {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const grid = document.createElement('canvas'); // the grid is drawn once here, then copied each frame
    const gctx = grid.getContext('2d');
    const hasMouse = window.matchMedia('(pointer: fine)').matches;
    const mouse = { x: 0, y: 0, power: 0, on: false };
    let width = 0;
    let height = 0;
    let nodes = [];
    let bridges = []; // pairs of nodes that join neighbouring clusters
    let frame;
    let last = performance.now();

    // grid lines sit on whole pixels + 0.5 so they stay crisp
    const ox = () => Math.round((width % GAP) / 2) + 0.5;
    const drawGrid = () => {
      gctx.clearRect(0, 0, width, height);
      gctx.strokeStyle = 'rgba(204,208,207,0.11)';
      gctx.lineWidth = 1;
      gctx.beginPath();
      for (let x = ox(); x <= width; x += GAP) { gctx.moveTo(x, 0); gctx.lineTo(x, height); }
      for (let y = GAP / 2 + 0.5; y <= height; y += GAP) { gctx.moveTo(0, y); gctx.lineTo(width, y); }
      gctx.stroke();
    };

    // Nodes come in clusters: each cluster fills a few nearby grid points, and each cluster
    // is bridged to its nearest neighbours so the whole page reads as one connected network
    const makeNodes = () => {
      const x0 = ox();
      const y0 = GAP / 2 + 0.5;
      const cols = Math.floor((width - x0) / GAP) + 1;
      const rows = Math.floor((height - y0) / GAP) + 1;
      const count = Math.round(Math.min(12, Math.max(4, (width * height) / 110000)));
      const centres = [];
      for (let tries = 0; centres.length < count && tries < 400; tries++) {
        const c = [1 + Math.floor(Math.random() * Math.max(1, cols - 2)), 1 + Math.floor(Math.random() * Math.max(1, rows - 2))];
        // keep clusters apart so they read as separate groups
        if (centres.every(([cc, cr]) => Math.hypot(cc - c[0], cr - c[1]) > 5)) centres.push(c);
      }
      nodes = [];
      const used = new Set();
      centres.forEach(([cc, cr], k) => {
        const size = 5 + Math.floor(Math.random() * 4);
        for (let n = 0, tries = 0; n < size && tries < 60; tries++) {
          const c = cc + Math.round((Math.random() - 0.5) * 4);
          const r = cr + Math.round((Math.random() - 0.5) * 4);
          if (c < 0 || r < 0 || c >= cols || r >= rows || used.has(`${c},${r}`)) continue;
          used.add(`${c},${r}`);
          n++;
          const ax = x0 + c * GAP;
          const ay = y0 + r * GAP;
          nodes.push({
            ax,
            ay,
            cluster: k,
            orbit: 7 + Math.random() * 12, // px from its grid point
            angle: Math.random() * Math.PI * 2,
            spin: (0.25 + Math.random() * 0.45) * (Math.random() < 0.5 ? -1 : 1), // radians per second
            x: ax,
            y: ay,
            r: 0.9 + Math.random() * 0.8,
          });
        }
      });
      // bridges: each cluster joins its two nearest clusters through their closest pair of nodes
      bridges = [];
      const seen = new Set();
      centres.forEach(([cc, cr], k) => {
        const near = centres
          .map(([oc, or], j) => [j, Math.hypot(oc - cc, or - cr)])
          .filter(([j]) => j !== k)
          .sort((p, q) => p[1] - q[1])
          .slice(0, 2);
        for (const [j] of near) {
          const key = k < j ? `${k}-${j}` : `${j}-${k}`;
          if (seen.has(key)) continue;
          seen.add(key);
          let best = null;
          let bd = Infinity;
          nodes.forEach((p, pi) => {
            if (p.cluster !== k) return;
            nodes.forEach((q, qi) => {
              if (q.cluster !== j) return;
              const d = Math.hypot(p.ax - q.ax, p.ay - q.ay);
              if (d < bd) { bd = d; best = [pi, qi]; }
            });
          });
          if (best) bridges.push(best);
        }
      });
    };

    const draw = (dt) => {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(grid, 0, 0, width, height);
      mouse.power += ((mouse.on ? 1 : 0) - mouse.power) * Math.min(1, dt * 4);

      // each node turns slowly around its grid point, tied to it by a faint thread
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(204,208,207,0.09)';
      ctx.beginPath();
      for (const n of nodes) {
        n.angle += n.spin * dt;
        n.x = n.ax + Math.cos(n.angle) * n.orbit;
        n.y = n.ay + Math.sin(n.angle) * n.orbit;
        ctx.moveTo(n.ax, n.ay);
        ctx.lineTo(n.x, n.y);
      }
      ctx.stroke();

      // connections: the closer two nodes are, the stronger the line
      ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          if (a.cluster !== b.cluster) continue; // clusters only meet through bridges
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
          const d = Math.hypot(dx, dy);
          if (d >= LINK) continue;
          ctx.strokeStyle = `rgba(204,208,207,${0.38 * Math.sqrt(1 - d / LINK)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // bridges between clusters: longer and fainter than the links inside a cluster
      ctx.strokeStyle = 'rgba(204,208,207,0.18)';
      ctx.beginPath();
      for (const [i, j] of bridges) {
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
      }
      ctx.stroke();

      // nodes near the mouse reach out to it
      if (mouse.power > 0.01) {
        for (const n of nodes) {
          const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          if (d >= MOUSE) continue;
          ctx.strokeStyle = `rgba(204,208,207,${0.38 * (1 - d / MOUSE) * mouse.power})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      for (const n of nodes) {
        const near = mouse.power > 0.01 ? Math.max(0, 1 - Math.hypot(n.x - mouse.x, n.y - mouse.y) / MOUSE) * mouse.power : 0;
        ctx.fillStyle = `rgba(204,208,207,${0.65 + 0.35 * near})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + near, 0, Math.PI * 2);
        ctx.fill();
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
      // With reduced motion the network is drawn once and stays still
      frame = requestAnimationFrame(reduce ? () => draw(0) : loop);
    };

    const resize = () => {
      if (window.innerWidth === width && nodes.length) return; // phones resize height on scroll
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = Math.max(window.innerHeight, window.screen.height || 0);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grid.width = width * dpr;
      grid.height = height * dpr;
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGrid();
      makeNodes();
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
