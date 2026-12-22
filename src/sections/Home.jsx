import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FileText, FolderOpen, Send } from 'lucide-react';
import { BrandIcon, ICON_COLOR } from '../components/Icons.jsx';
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
    <div className="relative mx-auto w-full max-w-[240px] sm:max-w-[290px] lg:max-w-[300px]">
      <div className="group relative aspect-[4/5]" style={{ perspective: 900 }} onPointerMove={onMove} onPointerLeave={onLeave}>
        <motion.div className="relative h-full w-full" style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}>
          {/* two tilted outlines, swaying slowly in opposite directions */}
          <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-2" style={{ x: farX, y: farY, z: -60 }}>
            <div className="frame-tilt-back h-full w-full rounded-[2rem] border-2 border-accent-primary/50" />
          </motion.div>
          <motion.div aria-hidden="true" className="pointer-events-none absolute -inset-3" style={{ x: nearX, y: nearY, z: -30 }}>
            <div className="frame-tilt h-full w-full rounded-[2rem] border-2 border-accent-primary" />
          </motion.div>

          <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] bg-ink-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] ring-2 ring-accent-primary">
            <img
              src="/images/harini-portrait-v6.webp"
              alt="Portrait of Harini V in a black blazer"
              width="800"
              height="1000"
              fetchpriority="high"
              decoding="async"
              className="h-full w-full object-cover"
              style={{ filter: 'brightness(1.02) contrast(1.04) saturate(1.04)' }}
            />
          </div>

          {/* status tag, centred on the bottom edge of the photo */}
          <motion.div
            className="absolute -bottom-5 left-1/2 flex items-center gap-2 whitespace-nowrap rounded-lg border-2 border-accent-primary bg-accent-primary px-4 py-2 font-sans text-[14px] font-bold text-ink-900 shadow-[4px_4px_0_#484F58]"
            style={{ x: '-50%', z: 45 }}
          >
            <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-[#15803D]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#15803D]" />
            </span>
            <span>Open to work</span>
          </motion.div>
        </motion.div>
      </div>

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
              className="mt-5 min-h-[2rem] font-sans text-base font-medium tracking-tight text-slate-300 [word-spacing:-0.08em] sm:text-lg"
              aria-label={profile.roles.join(', ')}
            >
              <span aria-hidden="true">
                {typed}
                <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-caret bg-accent-primary" />
              </span>
            </motion.p>

            <motion.figure
              {...item(0.6)}
              className="mt-8 max-w-xl rounded-r-2xl border-l-4 border-accent-primary bg-ink-800 px-5 py-4"
            >
              <blockquote className="font-sans text-[15px] leading-relaxed tracking-tight text-slate-200 [word-spacing:-0.08em] sm:text-base">
                “{profile.quote}”
              </blockquote>
            </motion.figure>

            <motion.div {...item(0.75)} className="mt-8 flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={() => scrollToSection('projects')} {...hoverProps('projects')}>
                <FolderOpen className="h-4 w-4" color={ICON_COLOR.folder} /> View Projects
              </button>
              <a href={links.resume} target="_blank" rel="noreferrer" className="btn btn-ghost" {...hoverProps('resume')}>
                <FileText className="h-4 w-4" color={ICON_COLOR.file} /> View Resume
              </a>
              <button type="button" className="btn btn-ghost" onClick={() => scrollToSection('contact')} {...hoverProps('contact')}>
                <Send className="h-4 w-4" color={ICON_COLOR.send} /> Contact Me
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
                    className="grid h-11 w-11 place-items-center rounded-xl border-2 border-ink-500 bg-ink-900 text-accent-primary transition hover:-translate-y-0.5 hover:border-accent-primary"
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
