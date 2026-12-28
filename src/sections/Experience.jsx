import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Calendar, FileCheck2 } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import ProofViewer from '../components/ProofViewer.jsx';
import Uncover from '../components/Uncover.jsx';
import experience from '../data/experience.json';
import { ICON_COLOR } from '../components/Icons.jsx';

/* The job's dates as a small 3D tile: dim until the line reaches the job, then lit cream */
function DateTile({ item, lit, className = '' }) {
  return (
    <span className={`date-tile tile-press select-none ${lit ? 'is-lit' : ''} ${className}`}>
      <Calendar className="h-3.5 w-3.5" color={lit ? '#121212' : ICON_COLOR.calendar} aria-hidden="true" />
      <span>
        <time>{item.start}</time> – <time>{item.end}</time>
      </span>
    </span>
  );
}

/* The circle on the line: hollow until the line reaches it, then it fills cream with one soft ring ripple */
function Checkpoint({ reached }) {
  return (
    <span className="relative grid h-6 w-6 place-items-center">
      {reached && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-accent-primary"
          initial={{ scale: 1, opacity: 0.7 }}
          animate={{ scale: 2.4, opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      )}
      <span
        className={`relative grid h-6 w-6 place-items-center rounded-full border-2 border-accent-primary transition-colors duration-500 ${
          reached ? 'bg-accent-primary' : 'bg-ink-950'
        }`}
      >
        <span className={`h-2 w-2 rounded-full transition-colors duration-500 ${reached ? 'bg-ink-950' : 'bg-accent-primary/40'}`} />
      </span>
    </span>
  );
}

function CertificateLink({ cert, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group/cert mt-5 flex w-full items-center gap-4 rounded-xl border border-white/10 bg-ink-950 p-2.5 pr-4 text-left transition hover:border-accent-primary/50"
      aria-label={`View ${cert.label}`}
    >
      <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-ink-700 bg-white sm:h-16 sm:w-24">
        <img src={cert.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover/cert:scale-105" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start gap-1.5 text-sm font-semibold leading-snug text-white">
          <FileCheck2 className="mt-px h-4 w-4 shrink-0" color={ICON_COLOR.certificate} aria-hidden="true" />
          {cert.label}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-400">{cert.issuer}</span>
      </span>
      <span className="hidden shrink-0 text-sm font-medium text-accent-primary group-hover/cert:underline sm:inline">View</span>
    </button>
  );
}

export default function Experience() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const still = useReducedMotion();
  const listRef = useRef(null);
  const dotRefs = useRef([]);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 80%', 'end 55%'] });
  const line = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  const tipTop = useTransform(line, (v) => `${Math.min(Math.max(v, 0), 1) * 100}%`);
  const tipOpacity = useTransform(line, [0.005, 0.03, 0.97, 0.995], [0, 1, 1, 0]);

  // where each checkpoint sits along the line (0 = top, 1 = bottom), re-measured when the layout changes
  const [marks, setMarks] = useState([]);
  const [reached, setReached] = useState(still ? experience.length : 0);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const measure = () => {
      const box = list.getBoundingClientRect();
      setMarks(dotRefs.current.map((d) => (d ? (d.getBoundingClientRect().top + d.offsetHeight / 2 - box.top) / box.height : 1)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  useMotionValueEvent(line, 'change', (v) => {
    if (still) return;
    const n = marks.filter((m) => v >= m - 0.005).length;
    setReached((r) => (r === n ? r : n));
  });

  return (
    <section id="experience" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Experience" />

        <div ref={listRef} className="relative mx-auto max-w-4xl">
          {/* track + self-drawing line: left on mobile, centre on desktop */}
          <div aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-[2px] bg-ink-700 md:left-1/2 md:-translate-x-1/2" />
          <motion.div
            aria-hidden="true"
            className="absolute bottom-0 left-[11px] top-0 w-[2px] origin-top bg-accent-primary md:left-1/2 md:-translate-x-1/2"
            style={{ scaleY: line }}
          />
          {/* a small plain cream dot riding the tip of the line */}
          <motion.div aria-hidden="true" className="pointer-events-none absolute left-[12px] z-20 md:left-1/2" style={{ top: tipTop, opacity: tipOpacity }}>
            <span className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-primary" />
          </motion.div>

          <ol className="space-y-12">
            {experience.map((item, i) => {
              const lit = i < reached;
              return (
                <li key={item.id} className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,1fr)_48px_minmax(0,1fr)] md:gap-0">
                  {/* card (left column on desktop) */}
                  <Uncover delay={0.05} className="col-start-2 row-start-1 md:col-start-1 md:mr-7">
                    <article className="tile-card px-6 py-6">
                      {/* on mobile the date sits at the top of the card */}
                      <div className="mb-4 md:hidden">
                        <DateTile item={item} lit={lit} />
                      </div>
                      <h3 className="text-lg sm:text-xl">{item.role}</h3>
                      <p className="mt-1 text-sm font-medium text-accent-secondary">{item.org}</p>
                      <p className="mt-3 text-[17px] sm:text-[18px] leading-[1.7] text-slate-300">{item.description}</p>
                      {item.certificate && <CertificateLink cert={item.certificate} onOpen={() => setOpen(item)} />}
                    </article>
                  </Uncover>

                  {/* checkpoint on the line */}
                  <div className="col-start-1 row-start-1 flex justify-center pt-7 md:col-start-2">
                    <span ref={(el) => (dotRefs.current[i] = el)}>
                      <Checkpoint reached={lit} />
                    </span>
                  </div>

                  {/* date on the RIGHT side of the line (desktop) */}
                  <motion.div
                    initial={{ opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-80px 0px' }}
                    transition={{ duration: 0.35, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="hidden pt-[1.3rem] md:col-start-3 md:row-start-1 md:ml-7 md:block"
                  >
                    <DateTile item={item} lit={lit} />
                  </motion.div>
                </li>
              );
            })}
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
