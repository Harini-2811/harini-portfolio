import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Calendar, FileCheck2 } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import ProofViewer from '../components/ProofViewer.jsx';
import experience from '../data/experience.json';

function DateChip({ item, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-accent-primary sm:text-sm ${className}`}>
      <Calendar className="h-3.5 w-3.5" color="#A78BFA" aria-hidden="true" />
      <time>{item.start}</time> – <time>{item.end}</time>
    </span>
  );
}

function CertificateLink({ cert, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group/cert mt-5 flex w-full items-center gap-4 rounded-xl border border-ink-600 bg-ink-950/70 p-2.5 pr-4 text-left transition hover:border-accent-primary/60"
      aria-label={`View ${cert.label}`}
    >
      <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-ink-700 bg-white sm:h-16 sm:w-24">
        <img src={cert.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover/cert:scale-105" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start gap-1.5 text-sm font-semibold leading-snug text-white">
          <FileCheck2 className="mt-px h-4 w-4 shrink-0" color="#34D399" aria-hidden="true" />
          {cert.label}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-400">{cert.issuer}</span>
      </span>
      <span className="hidden shrink-0 text-sm font-medium text-accent-primary group-hover/cert:underline sm:inline">View</span>
    </button>
  );
}

// Sparkles around the tip of the timeline: one main star and two faint companions
const SPARKS = [
  { x: 0, y: 0, size: 16, delay: 0 },
  { x: -10, y: -20, size: 7, delay: -0.8 },
  { x: 9, y: -36, size: 5, delay: -1.5 },
];

export default function Experience() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 80%', 'end 55%'] });
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const tipTop = useTransform(line, (v) => `${Math.min(Math.max(v, 0), 1) * 100}%`);
  const tipOpacity = useTransform(line, [0.01, 0.06, 0.94, 0.995], [0, 1, 1, 0]);

  return (
    <section id="experience" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Experience" subtitle="Real work, shipped with real teams." />

        <div ref={listRef} className="relative mx-auto max-w-4xl">
          {/* track + self-drawing line: left on mobile, centre on desktop */}
          <div aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-[2px] bg-ink-700 md:left-1/2 md:-translate-x-1/2" />
          <motion.div
            aria-hidden="true"
            className="absolute bottom-0 left-[11px] top-0 w-[2px] origin-top bg-accent-primary md:left-1/2 md:-translate-x-1/2"
            style={{ scaleY: line }}
          />
          {/* sparkle riding the tip of the line as you scroll */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12px] z-20 md:left-1/2"
            style={{ top: tipTop, opacity: tipOpacity }}
          >
            <span className="absolute -left-px bottom-0 h-20 w-[2px] bg-gradient-to-t from-white to-transparent" />
            <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.5),transparent)]" />
            {SPARKS.map((s) => (
              <svg
                key={s.delay}
                viewBox="0 0 24 24"
                className="line-sparkle absolute fill-white"
                style={{ left: s.x - s.size / 2, top: s.y - s.size / 2, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
              >
                <path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z" />
              </svg>
            ))}
          </motion.div>

          <ol className="space-y-12">
            {experience.map((item, i) => (
              <li key={item.id} className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,1fr)_48px_minmax(0,1fr)] md:gap-0">
                {/* card (left column on desktop) */}
                <motion.article
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-80px 0px' }}
                  transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="glass box3d card-hover col-start-2 row-start-1 rounded-2xl p-6 md:col-start-1 md:mr-6"
                >
                  {/* on mobile the date sits on the right of the card header */}
                  <div className="mb-3 flex justify-end md:hidden">
                    <DateChip item={item} />
                  </div>
                  <h3 className="text-lg font-semibold sm:text-xl">{item.role}</h3>
                  <p className="mt-1 text-sm font-medium text-accent-secondary">{item.org}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">{item.description}</p>
                  {item.certificate && <CertificateLink cert={item.certificate} onOpen={() => setOpen(item)} />}
                </motion.article>

                {/* dot on the line */}
                <motion.div
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-80px 0px' }}
                  className="col-start-1 row-start-1 flex justify-center pt-7 md:col-start-2"
                >
                  <motion.span
                    variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.05 * i }}
                    className="relative grid h-6 w-6 place-items-center rounded-full border-2 border-accent-primary bg-ink-950"
                  >
                    <span className="h-2 w-2 rounded-full bg-accent-primary" />
                  </motion.span>
                </motion.div>

                {/* date on the RIGHT side of the line (desktop) */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-80px 0px' }}
                  transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden pt-7 md:col-start-3 md:row-start-1 md:ml-6 md:block"
                >
                  <DateChip item={item} className="rounded-full border border-ink-600 bg-ink-900 px-3 py-1.5" />
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <ProofViewer
            title={`${open.org}: ${open.certificate.label}`}
            items={[{ type: 'image', src: open.certificate.src, caption: open.certificate.caption }]}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
