import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import links from '../data/links.json';
import { BrandIcon, ICON_COLOR } from './Icons.jsx';

export default function Footer() {
  const still = useReducedMotion();
  return (
    <footer className="relative z-10 border-t border-ink-700 bg-ink-950/70 backdrop-blur-sm">
      <div className="container-page py-12 text-center">
        <ul className="flex justify-center gap-4">
          {links.socials.map((s, i) => (
            <motion.li
              key={s.id}
              initial={still ? false : { opacity: 0, y: 12, scale: 0.85 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-20px 0px' }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: i * 0.08 }}
            >
              <a
                href={s.url}
                target={s.id === 'email' ? undefined : '_blank'}
                rel="noreferrer"
                aria-label={s.label}
                className="btn-tile grid h-10 w-10 place-items-center border border-white/15 bg-ink-900/80"
              >
                <BrandIcon id={s.id} className="h-[18px] w-[18px]" />
              </a>
            </motion.li>
          ))}
        </ul>

        <div className="mt-8 flex justify-center border-t border-ink-700 pt-6 text-sm text-slate-400">
          <a href="#home" className="btn-tile inline-flex items-center gap-2 border border-white/15 bg-ink-900/80 px-4 py-2 text-sm font-semibold text-accent-primary">
            Back to top <ArrowUp className="h-4 w-4" color={ICON_COLOR.arrowUp} />
          </a>
        </div>
      </div>
    </footer>
  );
}
