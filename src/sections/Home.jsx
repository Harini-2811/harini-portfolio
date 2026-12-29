import { motion } from 'framer-motion';
import { FileText, FolderOpen, Hand, Send } from 'lucide-react';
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

/**
  The photo in a thin cream border, uncovered from the bottom up on load.
  A dark card peeks out just behind it for a slight sense of depth.
*/
function Portrait() {
  return (
    <div className="relative mx-auto w-[min(68vw,270px)] sm:w-[280px] lg:w-[282px] xl:w-[302px]">
      {/* faint warm glow behind the photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-16 rounded-full opacity-80 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, rgba(234, 219, 195, 0.22), rgba(205, 165, 120, 0.08) 55%, transparent)' }}
      />

      {/* slight depth: a dark card just behind the photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-[7px] translate-y-[7px] rounded-[1.5rem] border border-white/[0.06] bg-[#24221F] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)]"
      />

      <div className="relative">
        {/* uncovered from the bottom up on load */}
        <motion.div
          className="photo-frame relative rounded-[1.5rem] p-[1.5px]"
          initial={{ clipPath: 'inset(100% 0% 0% 0% round 24px)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0% round 24px)' }}
          transition={{ duration: 1.5, delay: 0.25, ease }}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-ink-900">
            <motion.img
              src="/images/harini-portrait-v8.webp"
              alt="Portrait of Harini V in a black blazer"
              width="720"
              height="900"
              fetchpriority="high"
              decoding="async"
              className="h-full w-full object-cover"
              initial={{ scale: 1.25 }}
              animate={{ scale: 1 }}
              transition={{ duration: 2, delay: 0.25, ease }}
            />
          </div>
        </motion.div>
      </div>

      {/* two labels hanging off opposite corners of the photo, styled like the HV logo (cream tile + offset outline) */}
      <motion.span
        className="photo-tag absolute -left-6 top-[7%] z-10 sm:-left-10"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 1.5, ease }}
      >
        <span aria-hidden="true" className="photo-tag-edge" />
        <span className="photo-tag-face">
          <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-ink-950" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ink-950" />
          </span>
          Open to work
        </span>
      </motion.span>
      <motion.span
        className="photo-tag absolute -right-6 bottom-[7%] z-10 sm:-right-10"
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 1.65, ease }}
      >
        <span aria-hidden="true" className="photo-tag-edge" />
        <span className="photo-tag-face">
          <Hand aria-hidden="true" className="wave-hand h-[15px] w-[15px]" strokeWidth={2.2} />
          Hello
        </span>
      </motion.span>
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
    <section id="home" className="relative pb-8 pt-24 lg:pt-[5.25rem]">
      <div className="container-page">
        <div className="grid items-center gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          {/* text: left on desktop, under the photo on mobile */}
          <div className="order-2 lg:order-1 lg:pt-4">
            <motion.h1 {...item(0.2)} className="text-6xl leading-[0.95] tracking-[0.012em] text-accent-primary sm:text-7xl lg:text-[5.75rem]">
              {profile.name}
            </motion.h1>

            <motion.p
              {...item(0.35)}
              className="mt-4 flex min-h-[1.75rem] items-center whitespace-nowrap text-[min(1.125rem,4.4vw)] font-semibold tracking-[-0.02em] text-white sm:text-xl"
              aria-label={profile.roles.join(', ')}
            >
              <span aria-hidden="true">
                {typed}
                <span className="ml-0.5 inline-block h-5 w-[2px] translate-y-1 animate-caret bg-accent-primary" />
              </span>
            </motion.p>

            <motion.p {...item(0.45)} className="mt-3 max-w-md text-[17px] leading-relaxed text-slate-400">
              “{profile.quote}”
            </motion.p>

            <motion.div {...item(0.55)} className="mt-6 flex flex-wrap gap-2.5">
              <button type="button" className="btn btn-primary btn-tile" onClick={() => scrollToSection('contact')} {...hoverProps('contact')}>
                <Send className="h-4 w-4" color={ICON_COLOR.send} aria-hidden="true" /> Let's Talk
              </button>
              <a href={links.resume} target="_blank" rel="noreferrer" className="btn btn-primary btn-tile" {...hoverProps('resume')}>
                <FileText className="h-4 w-4" color={ICON_COLOR.file} aria-hidden="true" /> View Resume
              </a>
              <button type="button" className="btn btn-primary btn-tile" onClick={() => scrollToSection('projects')} {...hoverProps('projects')}>
                <FolderOpen className="h-4 w-4" color={ICON_COLOR.folder} aria-hidden="true" /> View Projects
              </button>
            </motion.div>

            <motion.ul {...item(0.65)} className="mt-5 flex gap-2.5">
              {links.socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url}
                    target={s.id === 'email' ? undefined : '_blank'}
                    rel="noreferrer"
                    aria-label={s.label}
                    className="btn-tile grid h-10 w-10 place-items-center border border-white/15 bg-ink-900/80 hover:border-white/40"
                    {...hoverProps(s.id)}
                  >
                    <BrandIcon id={s.id} className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* photo: right on desktop, on top on mobile */}
          <motion.div
            className="order-1 lg:order-2 lg:self-start"
            initial={{ opacity: 0, scale: 0.94 }}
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
