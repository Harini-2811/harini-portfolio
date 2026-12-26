import { motion } from 'framer-motion';
import { Languages as LanguagesIcon } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import Uncover from '../components/Uncover.jsx';
import languages from '../data/languages.json';
import { ICON_COLOR } from '../components/Icons.jsx';

const LEVELS = 5; // LinkedIn-style scale: elementary → native

export default function Languages() {
  return (
    <section id="languages" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Languages Known" />

        <ul className="grid max-w-4xl gap-6 sm:grid-cols-2">
          {languages.map((lang, i) => (
            <Uncover as="li" key={lang.name} delay={i * 0.12} className="h-full">
              <div className="tile-card px-6 py-6">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] border border-white/10 bg-ink-950 text-white">
                  <LanguagesIcon className="h-6 w-6" color={ICON_COLOR.languages} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl">{lang.name}</h3>
                  <p className="text-sm text-slate-300">{lang.level}</p>
                </div>
              </div>
              <div className="mt-6 flex gap-1.5" role="img" aria-label={`${lang.level}: ${lang.score} of ${LEVELS}`}>
                {Array.from({ length: LEVELS }, (_, n) => (
                  <motion.span
                    key={n}
                    className={`h-1.5 flex-1 origin-left rounded-[3px] ${
                      n < lang.score ? 'bg-accent-primary' : 'bg-ink-600'
                    }`}
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: 0.35 + i * 0.08 + n * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
              </div>
              </div>
            </Uncover>
          ))}
        </ul>
      </div>
    </section>
  );
}
