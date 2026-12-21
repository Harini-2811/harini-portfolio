import { ArrowUp } from 'lucide-react';
import links from '../data/links.json';
import { BrandIcon, ICON_COLOR } from './Icons.jsx';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-ink-700 bg-ink-950/70 backdrop-blur-sm">
      <div className="container-page py-12 text-center">
        <ul className="flex justify-center gap-3">
          {links.socials.map((s) => (
            <li key={s.id}>
              <a
                href={s.url}
                target={s.id === 'email' ? undefined : '_blank'}
                rel="noreferrer"
                aria-label={s.label}
                className="grid h-10 w-10 place-items-center rounded-xl border border-ink-600 text-slate-400 transition hover:-translate-y-0.5 hover:border-accent-primary/40 hover:text-accent-primary"
              >
                <BrandIcon id={s.id} className="h-[18px] w-[18px]" />
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex justify-center border-t border-ink-700 pt-6 text-sm text-slate-400">
          <a href="#home" className="inline-flex items-center gap-2 text-slate-400 transition hover:text-accent-primary">
            Back to top <ArrowUp className="h-4 w-4" color={ICON_COLOR.arrowUp} />
          </a>
        </div>
      </div>
    </footer>
  );
}
