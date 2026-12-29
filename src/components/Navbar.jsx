import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import Logo from './Logo.jsx';

// The sections shown in the menu, in page order
const LINKS = [
  ['home', 'Home'],
  ['about', 'About'],
  ['achievements', 'Achievements'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['certificates', 'Certifications'],
  ['contact', 'Contact'],
];

export default function Navbar() {
  const { active } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <motion.div
        aria-hidden="true"
        className="absolute left-0 top-0 h-[2px] w-full origin-left bg-accent-green"
        style={{ scaleX: progress }}
      />
      <nav
        aria-label="Main"
        className={`transition-all duration-300 ${scrolled ? 'border-b border-ink-600 bg-ink-950/85 backdrop-blur-xl' : 'bg-transparent'}`}
      >
        <div className="container-page flex h-[72px] items-center justify-between gap-6">
          <a href="#home" className="group/logo flex items-center" aria-label="Harini V, back to top">
            <Logo className="h-10 w-10" />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.filter(([id]) => id !== 'contact').map(([id, name]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  className={`relative isolate rounded-[10px] px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    active === id ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {/* a soft cream tile (same shape as the background tiles) slides behind the current link */}
                  {active === id && (
                    <motion.span
                      layoutId="nav-tile"
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-[10px] bg-accent-primary/10 shadow-[inset_0_0_0_1px_rgba(234,219,195,0.18)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  {name}
                </a>
              </li>
            ))}
          </ul>

          <a href="#contact" className="btn btn-primary btn-tile hidden px-5 py-2 text-[13px] lg:inline-flex">
            Contact
          </a>

          <button
            type="button"
            className="btn-tile tile-sm mr-1 grid h-9 w-9 place-items-center border border-white/15 bg-ink-900/80 text-slate-200 lg:hidden"
            style={{ '--edge': 'rgba(255, 255, 255, 0.16)' }} /* grey 3D edge, not beige */
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-ink-950/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-ink-600 bg-ink-900 p-6 lg:hidden"
              style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1.5rem)' }}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              aria-label="Mobile menu"
            >
              <button
                type="button"
                className="btn-tile tile-sm mb-6 mr-1 grid h-9 w-9 place-items-center self-end border border-white/15 bg-ink-950/80 text-slate-200"
            style={{ '--edge': 'rgba(255, 255, 255, 0.16)' }} /* grey 3D edge, not beige */
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                autoFocus
              >
                <X className="h-[18px] w-[18px]" />
              </button>
              <ul className="space-y-1">
                {LINKS.map(([id, name], i) => (
                  <motion.li key={id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                    <a
                      href={`#${id}`}
                      onClick={() => setOpen(false)}
                      className={`block rounded-lg px-3 py-3 text-[15px] font-medium ${
                        active === id ? 'bg-ink-800 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="mr-3 text-xs text-accent-green">{String(i + 1).padStart(2, '0')}</span>
                      {name}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
