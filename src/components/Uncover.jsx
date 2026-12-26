import { motion, useReducedMotion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

/*
  A card that is uncovered from the bottom up when it scrolls into view (the same motion as the home photo).
  The clip starts a few pixels outside the card so its offset outline is not cut off.
  The plain outer box is what the browser watches (a fully clipped box can look invisible to it);
  the inner box does the uncovering. The reveal is quick, and the gaps between cards are shortened.
*/
export default function Uncover({ children, delay = 0, className = '', as = 'div' }) {
  const still = useReducedMotion();
  const Outer = motion[as];
  if (still) return <Outer className={className}>{children}</Outer>;
  return (
    <Outer className={className} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }}>
      <motion.div
        className="h-full"
        variants={{
          hidden: { clipPath: 'inset(100% -10px -10px -10px round 16px)', y: 14 },
          show: { clipPath: 'inset(-10px -10px -10px -10px round 16px)', y: 0 },
        }}
        transition={{ duration: 0.55, delay: delay * 0.6, ease }}
      >
        {children}
      </motion.div>
    </Outer>
  );
}
