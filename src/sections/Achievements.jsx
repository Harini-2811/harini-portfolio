import { useCallback, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Eye } from 'lucide-react';
import ProofViewer from '../components/ProofViewer.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import CountUp from '../components/CountUp.jsx';
import Uncover from '../components/Uncover.jsx';
import { ICON_COLOR, Icon } from '../components/Icons.jsx';
import achievements from '../data/achievements.json';

/* One achievement: the same 3D tile as the About cards, uncovered from the bottom when it scrolls in. */
function AchievementCard({ a, index, onProof }) {
  const ref = useRef(null);
  const proofBtn = 'btn-tile inline-flex items-center gap-2 border border-white/15 bg-ink-950 px-3.5 py-2 text-sm font-semibold text-accent-primary';
  return (
    <Uncover as="li" delay={index * 0.12} className="w-full">
      <article ref={ref} className="tile-card flex flex-col px-6 py-6">
        <div className="flex items-start justify-between gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] border border-white/10 bg-ink-950">
            <Icon name={a.icon} className={`icon-act icon-act-${a.icon} h-[22px] w-[22px]`} />
          </span>
          <span className="font-display text-4xl leading-none text-accent-primary">
            <CountUp value={a.stat.value} prefix={a.stat.prefix} suffix={a.stat.suffix} />
          </span>
        </div>
        <h3 className="mt-5 text-lg leading-snug">{a.title}</h3>
        <p className="mt-2 flex-1 text-[17px] sm:text-[18px] leading-[1.7] text-slate-400">{a.text}</p>
        {a.proof?.length > 0 && (
          <div className="mt-6">
            {a.proof[0].type === 'link' ? (
              <a href={a.proof[0].url} target="_blank" rel="noreferrer" className={proofBtn}>
                <Eye className="h-4 w-4" color={ICON_COLOR.image} aria-hidden="true" /> View proof
              </a>
            ) : (
              <button type="button" onClick={() => onProof({ ...a, origin: ref.current })} className={proofBtn}>
                <Eye className="h-4 w-4" color={ICON_COLOR.image} aria-hidden="true" /> View proof
              </button>
            )}
          </div>
        )}
      </article>
    </Uncover>
  );
}

export default function Achievements() {
  const [viewing, setViewing] = useState(null);
  const close = useCallback(() => setViewing(null), []);
  return (
    <section id="achievements" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Achievements" />
        {/* every card the same size (phones: natural height, one per row); a short last row starts at the left */}
        <ul className="grid gap-6 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a, i) => (
            <AchievementCard key={a.id} a={a} index={i} onProof={setViewing} />
          ))}
        </ul>
      </div>
      <AnimatePresence>
        {viewing && <ProofViewer title={viewing.title} items={viewing.proof} origin={viewing.origin} onClose={close} />}
      </AnimatePresence>
    </section>
  );
}
