import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const CLUSTER_AREA = 95000; // one cluster per this many square pixels, so density is the same on every screen
const CLUSTER_SIZE = [5, 8]; // dots in each cluster (min, max)
const SPREAD = 75; // how far a cluster's dots sit from its centre, px
const LINK = 120; // dots in the same cluster closer than this are joined, px
const DRIFT = 16; // how far each dot floats around its spot, px
const CLUSTER_DRIFT = 22; // how far a whole cluster floats around its spot, px

/**
 * A quiet neural network: small clusters of dots spread evenly over the page. Dots in a cluster
 * are linked by clear lines; neighbouring clusters are joined by a single, much fainter line.
 * Everything floats slowly around its own spot, so the layout stays even and never clumps.
 * It does not react to the mouse or to clicks, so it never competes with the content.
 */
export default function NeuralNet() {
  const canvasRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let clusters = [];
    let dots = [];
    let bridges = []; // [dotA, dotB] pairs joining neighbouring clusters
    let frame;
    let last = performance.now();
    let time = 0;

    const wave = () => ({
      fx: (0.05 + Math.random() * 0.05) * Math.PI * 2, // one loop every 10-20 s
      fy: (0.05 + Math.random() * 0.05) * Math.PI * 2,
      px: Math.random() * Math.PI * 2,
      py: Math.random() * Math.PI * 2,
    });

    const build = () => {
      // cluster centres: one per equal cell of the page, placed near the middle of the cell
      const target = Math.max(4, Math.round((width * height) / CLUSTER_AREA));
      const cell = Math.sqrt((width * height) / target);
      const cols = Math.max(1, Math.round(width / cell));
      const rows = Math.max(1, Math.round(height / cell));
      const cw = width / cols;
      const ch = height / rows;
      clusters = [];
      dots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cl = {
            hx: (c + 0.3 + Math.random() * 0.4) * cw,
            hy: (r + 0.3 + Math.random() * 0.4) * ch,
            x: 0,
            y: 0,
            ...wave(),
            dots: [],
          };
          const size = CLUSTER_SIZE[0] + Math.floor(Math.random() * (CLUSTER_SIZE[1] - CLUSTER_SIZE[0] + 1));
          for (let k = 0; k < size; k++) {
            const a = (k / size) * Math.PI * 2 + Math.random() * 0.8;
            const dist = SPREAD * (0.35 + Math.random() * 0.65);
            const d = {
              cluster: cl,
              ox: Math.cos(a) * dist, // offset from the cluster centre
              oy: Math.sin(a) * dist,
              x: 0,
              y: 0,
              r: 1.1 + Math.random() * 0.7,
              ...wave(),
            };
            cl.dots.push(d);
            dots.push(d);
          }
          clusters.push(cl);
        }
      }
      // bridges: each cluster joins its two nearest clusters through their closest pair of dots
      bridges = [];
      const seen = new Set();
      clusters.forEach((a, i) => {
        clusters
          .map((b, j) => [j, Math.hypot(a.hx - b.hx, a.hy - b.hy)])
          .filter(([j]) => j !== i)
          .sort((p, q) => p[1] - q[1])
          .slice(0, 2)
          .forEach(([j]) => {
            const key = i < j ? `${i}-${j}` : `${j}-${i}`;
            if (seen.has(key)) return;
            seen.add(key);
            const b = clusters[j];
            let best = null;
            let bd = Infinity;
            for (const p of a.dots) {
              for (const q of b.dots) {
                const dd = Math.hypot(a.hx + p.ox - b.hx - q.ox, a.hy + p.oy - b.hy - q.oy);
                if (dd < bd) { bd = dd; best = [p, q]; }
              }
            }
            if (best) bridges.push(best);
          });
      });
    };

    const place = () => {
      for (const cl of clusters) {
        cl.x = cl.hx + Math.sin(cl.px + cl.fx * time) * CLUSTER_DRIFT;
        cl.y = cl.hy + Math.sin(cl.py + cl.fy * time) * CLUSTER_DRIFT;
      }
      for (const d of dots) {
        d.x = d.cluster.x + d.ox + Math.sin(d.px + d.fx * time) * DRIFT;
        d.y = d.cluster.y + d.oy + Math.sin(d.py + d.fy * time) * DRIFT;
      }
    };

    const draw = (dt) => {
      time += dt;
      place();
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      // faint bridges between neighbouring clusters
      ctx.strokeStyle = 'rgba(170,230,200,0.045)';
      ctx.beginPath();
      for (const [a, b] of bridges) {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();

      // clear links inside each cluster: the closer two dots are, the stronger the line
      for (const cl of clusters) {
        const list = cl.dots;
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const dist = Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y);
            if (dist >= LINK) continue;
            ctx.strokeStyle = `rgba(170,230,200,${0.2 * Math.min(1, 1.4 * (1 - dist / LINK))})`;
            ctx.beginPath();
            ctx.moveTo(list[i].x, list[i].y);
            ctx.lineTo(list[j].x, list[j].y);
            ctx.stroke();
          }
        }
      }

      // dots: small and soft
      ctx.fillStyle = 'rgba(190,235,212,0.3)';
      for (const d of dots) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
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
      if (window.innerWidth === width && dots.length) return; // phones resize height on scroll
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = Math.max(window.innerHeight, window.screen.height || 0);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      restart();
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', restart);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', restart);
    };
  }, [reduce]);

  return <canvas ref={canvasRef} className="absolute left-0 top-0" />;
}
