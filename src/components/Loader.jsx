import { motion } from 'framer-motion';

/*
  Loading screen, built from the Experience timeline: a thin beige line draws across the screen
  with the same round node riding its tip. As the line passes, "Initializing Portfolio" rises up from
  behind it in the heading font. Then the screen fades into the site.
*/

const ease = [0.16, 1, 0.3, 1];
const DRAW = 0.9; // seconds for the line to draw across

export default function Loader() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center bg-ink-950"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeOut' } }}
      role="status"
      aria-live="polite"
    >
      {/* the same soft beige light from the top as the site, so the hand-off feels seamless */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 md:hidden"
        style={{ background: 'radial-gradient(70% 45% at 50% -10%, rgba(234, 219, 195, 0.14), transparent 75%)' }}
      />
      {/* laptop: the same light from the top, shaped for a wide screen and softer than on the site itself */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden md:block"
        style={{ background: 'radial-gradient(64% 62% at 50% -12%, rgba(234, 219, 195, 0.27), rgba(205, 165, 120, 0.1) 45%, transparent 78%)' }}
      />

      <div className="relative px-6">
        {/* the words, rising from behind the line, one after the other (the padding keeps their glow from being cut off) */}
        <div className="-mx-8 -mt-8 overflow-hidden px-8 pb-2 pt-8">
          <h2
            aria-label="Initializing Portfolio"
            className="whitespace-nowrap text-center text-[clamp(1.6rem,8vw,3.25rem)] leading-none text-accent-primary"
            style={{ textShadow: '0 0 28px rgba(234, 219, 195, 0.25)' }}
          >
            {['Initializing', 'Portfolio'].map((word, i) => (
              <motion.span
                key={word}
                aria-hidden="true"
                className="inline-block"
                style={{ marginRight: i === 0 ? '0.25em' : 0 }}
                initial={{ y: '220%' }} // start well below the line so nothing peeks out
                animate={{ y: '0%' }}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.25, ease }}
              >
                {word}
              </motion.span>
            ))}
          </h2>
        </div>

        {/* the timeline line drawing across, with its node riding the tip */}
        <div aria-hidden="true" className="relative mt-3 h-[14px]">
          <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 rounded bg-white/[0.08]" />
          <motion.div
            className="absolute left-0 top-1/2 h-[2px] w-full origin-left -translate-y-1/2 rounded bg-accent-primary"
            style={{ boxShadow: '0 0 12px rgba(234, 219, 195, 0.45)' }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: DRAW, ease }}
          />
          <motion.span
            className="absolute top-1/2 grid h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-accent-primary bg-ink-950"
            style={{ boxShadow: '0 0 14px rgba(234, 219, 195, 0.55)' }}
            initial={{ left: '0%' }}
            animate={{ left: '100%' }}
            transition={{ duration: DRAW, ease }}
          >
            <span className="h-1 w-1 rounded-full bg-accent-primary" />
          </motion.span>
        </div>
      </div>
    </motion.div>
  );
}
