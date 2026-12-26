import { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Award, Calendar, Eye, Maximize2 } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import ProofViewer from '../components/ProofViewer.jsx';
import Uncover from '../components/Uncover.jsx';
import certificates from '../data/certificates.json';
import { ICON_COLOR } from '../components/Icons.jsx';

export default function Certificates() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section id="certificates" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Certifications" />

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((c, i) => (
            <Uncover as="li" key={c.id} delay={(i % 3) * 0.12} className="h-full">
              <article className="tile-card group flex flex-col overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen(c)}
                  className="relative aspect-[16/10] overflow-hidden border-b border-white/[0.07] bg-ink-800"
                  aria-label={`View ${c.title} certificate`}
                >
                  <img
                    src={c.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-[10px] bg-ink-950/80 text-white opacity-0 ring-1 ring-white/15 transition group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4" color={ICON_COLOR.expand} />
                  </span>
                </button>

                <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-accent-secondary">
                    <Award className="h-4 w-4" color={ICON_COLOR.award} aria-hidden="true" /> {c.issuer}
                  </p>
                  <h3 className="mt-2 text-lg leading-snug">{c.title}</h3>
                  <p className="mt-2 flex-1 text-[17px] sm:text-[18px] leading-[1.7] text-slate-400">{c.description}</p>
                  <div className="mt-6 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-400">
                      <Calendar className="h-3.5 w-3.5" color={ICON_COLOR.calendar} aria-hidden="true" /> {c.date}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpen(c)}
                      className="btn-tile inline-flex items-center gap-2 border border-white/15 bg-ink-950 px-3.5 py-2 text-[13px] font-semibold text-accent-primary"
                    >
                      <Eye className="h-4 w-4" color={ICON_COLOR.image} aria-hidden="true" /> View certificate
                    </button>
                  </div>
                </div>
              </article>
            </Uncover>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {open && (
          <ProofViewer
            title={open.title}
            items={[{ type: 'image', src: open.image, caption: `${open.issuer}, ${open.date}` }]}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
