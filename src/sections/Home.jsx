import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FileText, Send, Sparkles } from 'lucide-react';
import { BrandIcon } from '../components/Icons.jsx';
import useTyping from '../hooks/useTyping.js';
import { scrollToSection, useSite } from '../context/SiteContext.jsx';
import profile from '../data/profile.json';
import links from '../data/links.json';

const ease = [0.16, 1, 0.3, 1];
const item = (delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease },
});

const TILT = 11; // max degrees the photo card leans

/** Photo card that leans toward the mouse, with its layers at different depths. */
function Portrait() {
  const { startTour } = useSite();
  const reduce = useReducedMotion();
  // Mouse position over the card, from -0.5 to 0.5 on each axis
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 130, damping: 18, mass: 0.6 };
  const x = useSpring(px, spring);
  const y = useSpring(py, spring);
  const rotateX = useTransform(y, (v) => -v * 2 * TILT);
  const rotateY = useTransform(x, (v) => v * 2 * TILT);
  // The outlines sit behind the photo, so they slide the opposite way
  const nearX = useTransform(x, (v) => v * -18);
  const nearY = useTransform(y, (v) => v * -18);
  const farX = useTransform(x, (v) => v * -36);
  const farY = useTransform(y, (v) => v * -36);
  const glareX = useTransform(x, (v) => `${50 + v * 100}%`);
  const glareY = useTransform(y, (v) => `${50 + v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.22), transparent 55%)`;

  const onMove = (e) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div className="relative mx-auto w-full max-w-[270px] sm:max-w-[330px] lg:max-w-[350px]">
      <div className="group relative aspect-[4/5]" style={{ perspective: 900 }} onPointerMove={onMove} onPointerLeave={onLeave}>
        {/* soft light behind the photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[22%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.10),transparent)]"
        />
        <motion.div className="relative h-full w-full" style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}>
          {/* two tilted outlines, swaying slowly in opposite directions */}
          <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-2" style={{ x: farX, y: farY, z: -60 }}>
            <div className="frame-tilt-back h-full w-full rounded-[2rem] border border-accent-primary/35" />
          </motion.div>
          <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-3" style={{ x: nearX, y: nearY, z: -30 }}>
            <div className="frame-tilt h-full w-full rounded-[2rem] border border-accent-primary/80" />
          </motion.div>

          <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] bg-ink-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-accent-primary/40">
            <img
              src="/images/harini-portrait.webp"
              alt="Portrait of Harini V in a black blazer"
              width="800"
              height="1000"
              fetchpriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
            {/* light on the photo under the mouse */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{ background: glare }}
            />
          </div>

          {/* name plate, floating in front of the photo */}
          <motion.div
            className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-accent-primary/30 bg-ink-950/85 px-4 py-3 shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)]"
            style={{ z: 45 }}
          >
            <div className="min-w-0">
              <p className="font-display text-lg font-semibold leading-tight text-white">{profile.name}</p>
              <p className="mt-1 text-xs font-semibold leading-snug text-accent-primary [text-shadow:0_0_14px_rgba(255,255,255,0.35)] sm:text-sm">
                {profile.roles[0]}
              </p>
            </div>
            <span aria-hidden="true" className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-accent-primary" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-primary" />
            </span>
          </motion.div>
        </motion.div>
      </div>

      {/* guided tour prompt */}
      <motion.div {...item(1.1)} className="mt-12 flex justify-center">
        <button
          type="button"
          onClick={startTour}
          className="chip gap-2 px-4 py-2 text-sm text-slate-200 transition hover:border-accent-primary/50 hover:text-white"
        >
          <Sparkles className="h-4 w-4" color="#FBBF24" />
          Show me around
        </button>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const { ready, setHover } = useSite();
  const typed = useTyping(profile.roles);
  const hoverProps = (key) => ({
    onMouseEnter: () => setHover(key),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(key),
    onBlur: () => setHover(null),
  });

  if (!ready) return <section id="home" className="min-h-[100svh]" />;

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center pb-20 pt-28 lg:pt-24">
      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
          {/* text column */}
          <div className="order-2 lg:order-1">
            <motion.h1 {...item(0.15)} className="title-tint text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Hi, I'm {profile.name}
            </motion.h1>
            <motion.p
              {...item(0.35)}
              className="mt-5 min-h-[2rem] font-mono text-base text-slate-200 sm:text-xl"
              aria-label={profile.roles.join(', ')}
            >
              <span aria-hidden="true">
                {typed}
                <span className="ml-0.5 inline-block h-5 w-[2px] translate-y-1 animate-caret bg-accent-primary" />
              </span>
            </motion.p>
            <motion.p {...item(0.45)} className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {profile.subtext}
            </motion.p>

            <motion.figure
              {...item(0.6)}
              className="mt-8 max-w-xl rounded-r-2xl border-l-2 border-accent-primary bg-ink-900/80 px-5 py-4"
            >
              <blockquote className="font-display text-base leading-relaxed text-slate-200 sm:text-lg">
                “{profile.quote}”
              </blockquote>
            </motion.figure>

            <motion.div {...item(0.75)} className="mt-8 flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={() => scrollToSection('projects')} {...hoverProps('projects')}>
                View Projects
              </button>
              <a href={links.resume} target="_blank" rel="noreferrer" className="btn btn-ghost" {...hoverProps('resume')}>
                <FileText className="h-4 w-4" color="#F87171" /> View Resume
              </a>
              <button type="button" className="btn btn-ghost" onClick={() => scrollToSection('contact')} {...hoverProps('contact')}>
                <Send className="h-4 w-4" color="#60A5FA" /> Contact Me
              </button>
            </motion.div>

            <motion.ul {...item(0.9)} className="mt-7 flex gap-3">
              {links.socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url}
                    target={s.id === 'email' ? undefined : '_blank'}
                    rel="noreferrer"
                    aria-label={s.label}
                    className="grid h-11 w-11 place-items-center rounded-xl border border-ink-600 bg-ink-900 text-slate-300 transition hover:-translate-y-0.5 hover:border-accent-primary/60 hover:text-accent-primary"
                    {...hoverProps(s.id)}
                  >
                    <BrandIcon id={s.id} />
                  </a>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* photo column: above the text on mobile */}
          <motion.div
            className="order-1 lg:order-2"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease }}
          >
            <Portrait />
          </motion.div>
        </div>

      </div>
    </section>
  );
}
