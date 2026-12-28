import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

/** Counts from 0 to value once visible. Screen readers get the final value. */
export default function CountUp({ value, prefix = '', suffix = '', decimals = 0, duration = 0.45 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true }); // start counting the moment the number reaches the screen
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!inView) return;
    // nothing to count for tiny numbers (and "0st Prize" would read oddly)
    if (reduce || value <= 1) {
      setCurrent(value);
      return;
    }
    const controls = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: setCurrent });
    return () => controls.stop();
  }, [inView, reduce, value, duration]);

  const format = (n) =>
    Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  return (
    <span ref={ref}>
      <span aria-hidden="true">
        {prefix}
        {format(current)}
        {suffix}
      </span>
      <span className="sr-only">
        {prefix}
        {format(value)}
        {suffix}
      </span>
    </span>
  );
}
