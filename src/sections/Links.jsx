import { ArrowUpRight } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import Uncover from '../components/Uncover.jsx';
import { BrandIcon, ICON_COLOR } from '../components/Icons.jsx';
import { useSite } from '../context/SiteContext.jsx';
import links from '../data/links.json';

export default function Links() {
  const { setHover } = useSite();
  return (
    <section id="links" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Links" />

        <ul className="grid max-w-4xl gap-6 sm:grid-cols-2">
          {links.linksSection.map((l, i) => (
            <Uncover as="li" key={l.id} delay={i * 0.12} className="h-full">
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => setHover(l.id)}
                onMouseLeave={() => setHover(null)}
                className="tile-card group flex items-start gap-5 px-6 py-6"
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[12px] border border-white/10 bg-ink-950 text-white transition group-hover:scale-105">
                  <BrandIcon id={l.id} className="h-7 w-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-lg font-bold text-white">{l.label}</span>
                    <ArrowUpRight color={ICON_COLOR.link} className="h-5 w-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-secondary" />
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-accent-secondary">{l.handle}</span>
                  <span className="mt-3 block text-[17px] sm:text-[18px] leading-[1.7] text-slate-400">{l.description}</span>
                </span>
              </a>
            </Uncover>
          ))}
        </ul>
      </div>
    </section>
  );
}
