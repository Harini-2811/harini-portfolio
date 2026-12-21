import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/** Soft glow that follows the mouse, and lights up the card under it. Disabled on touch devices and with reduced motion. */
export default function CursorGlow() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);
  const sx = useSpring(x, { stiffness: 140, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 140, damping: 22, mass: 0.6 });

  useEffect(() => {
    setEnabled(window.matchMedia('(pointer: fine)').matches && !reduce);
  }, [reduce]);

  useEffect(() => {
    if (!enabled) return;
    let tilted = null;
    const untilt = () => {
      if (!tilted) return;
      tilted.style.setProperty('--rx', '0deg');
      tilted.style.setProperty('--ry', '0deg');
      tilted.classList.remove('is-tilted');
      tilted = null;
    };
    const move = (e) => {
      x.set(e.clientX - 260);
      y.set(e.clientY - 260);
      const card = e.target.closest?.('.glass');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      // 3D cards lean toward the mouse, up to 6 degrees
      const tilt = card?.classList.contains('tilt3d') ? card : null;
      if (tilt !== tilted) untilt();
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty('--rx', `${(-py * 12).toFixed(2)}deg`);
        tilt.style.setProperty('--ry', `${(px * 12).toFixed(2)}deg`);
        tilt.classList.add('is-tilted');
        tilted = tilt;
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', untilt);
    return () => {
      untilt();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', untilt);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[1] h-[520px] w-[520px] rounded-full"
      style={{
        x: sx,
        y: sy,
        background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 40%, transparent 70%)',
      }}
    />
  );
}
