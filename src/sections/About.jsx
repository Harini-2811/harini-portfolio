import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { Code2, GraduationCap, Music, NotebookPen, Rocket, Trophy } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import CountUp from '../components/CountUp.jsx';
import Uncover from '../components/Uncover.jsx';
import profile from '../data/profile.json';
import { ICON_COLOR } from '../components/Icons.jsx';

const ease = [0.16, 1, 0.3, 1];

/* The story line: each word starts dim and brightens as you scroll past, like reading along. */
function StoryLine({ text }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const words = text.split(' ');
  const [lit, setLit] = useState(still ? words.length : 0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!still) setLit(Math.round(v * words.length));
  });
  return (
    <p ref={ref} className="text-base font-semibold leading-[1.6] text-white sm:text-[1.05rem] lg:text-[1.12rem]" aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="transition-opacity duration-500" style={{ opacity: i < lit ? 1 : 0.22 }}>
          {w}{' '}
        </span>
      ))}
    </p>
  );
}

// Icons for the achievement points in the intro card, in the same order as about.highlights
const POINT_ICONS = [
  { icon: Rocket, color: ICON_COLOR.rocket },
  { icon: Trophy, color: ICON_COLOR.trophy },
  { icon: Code2, color: ICON_COLOR.code },
];

// Icons for Music and Journaling, in the same order as about.interests
const INTEREST_ICONS = [
  { icon: Music, color: ICON_COLOR.music },
  { icon: NotebookPen, color: '#93C5FD' },
];

function IconBox({ icon: Icon, color }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] border border-white/10 bg-ink-950">
      <Icon className="h-[18px] w-[18px]" color={color} aria-hidden="true" />
    </span>
  );
}

/* One point with an icon, a bold label and its sentence, sliding in from the left */
function Point({ point, look, delay = 0 }) {
  const still = useReducedMotion();
  return (
    <motion.li
      className="flex items-start gap-3"
      initial={still ? false : { opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-40px 0px' }}
      transition={{ duration: 0.45, delay, ease }}
    >
      <IconBox icon={look.icon} color={look.color} />
      <p className="pt-1.5 text-[17px] sm:text-[18px] leading-[1.7] text-slate-300">
        <span className="font-semibold text-white">{point.label}:</span> {point.text}
      </p>
    </motion.li>
  );
}

export default function About() {
  const { about, aboutStats, education } = profile;
  return (
    <section id="about" className="relative pb-24 pt-12 sm:pb-28 sm:pt-16">
      <div className="container-page">
        <SectionHeading title="About Me" />

        {/* the story line runs across the full width; the cards and the numbers start together below it */}
        <Uncover className="mb-6 lg:mb-8">
          <div className="tile-card px-6 py-4 sm:px-8 sm:py-[1.1rem]">
            <StoryLine text={about.lead} />
          </div>
        </Uncover>

        {/* two columns that start and end on the same lines: the story on the left, numbers and college on the right */}
        <div className="grid gap-5 lg:grid-cols-[1fr_280px] lg:gap-x-8">
          <div className="flex flex-col gap-5">
            <Uncover delay={0.08} className="flex-1">
              <div className="tile-card flex flex-col justify-center px-6 py-6 sm:px-8">
                <p className="text-[17px] sm:text-[18px] leading-[1.8] text-slate-300">{about.intro}</p>

                {/* short achievement points, one after another */}
                <ul className="mt-5 grid gap-3 border-t border-white/[0.07] pt-5">
                  {about.highlights.map((point, i) => (
                    <Point key={point.label} point={point} look={POINT_ICONS[i]} delay={0.2 + i * 0.08} />
                  ))}
                </ul>
              </div>
            </Uncover>

            {/* compact card: the line, then Music and Journaling side by side */}
            <Uncover delay={0.1}>
              <div className="tile-card px-6 py-5 sm:px-8">
                <p className="text-[17px] sm:text-[18px] leading-[1.7] text-slate-300">{about.outro}</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-6">
                  {about.interests.map((point, i) => (
                    <Point key={point.label} point={point} look={INTEREST_ICONS[i]} delay={0.15 + i * 0.08} />
                  ))}
                </ul>
              </div>
            </Uncover>
          </div>

          {/* right column: the number boxes share any spare height evenly, so neither column leaves a gap */}
          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-2 gap-5 lg:flex lg:flex-1 lg:flex-col lg:gap-4">
              {aboutStats.map((s, i) => (
                <Uncover key={s.label} delay={0.1 + i * 0.08} className="lg:flex-1">
                  <div className="tile-card flex flex-col justify-center px-5 py-4 lg:py-3">
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-display text-3xl text-accent-primary sm:text-4xl lg:text-[2.1rem]">
                      <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
                    </dd>
                    <dd aria-hidden="true" className="mt-1 text-sm text-slate-400">
                      {s.label}
                    </dd>
                  </div>
                </Uncover>
              ))}
            </dl>

            <Uncover delay={0.45}>
              <div className="tile-card flex items-start gap-4 px-5 py-4">
                <IconBox icon={GraduationCap} color={ICON_COLOR.graduation} />
                <div className="min-w-0">
                  <p className="font-semibold text-white">{education.college}</p>
                  <p className="mt-0.5 text-sm text-slate-300">{education.degree}</p>
                  <p className="mt-1 text-sm text-slate-400">{education.period}</p>
                  {/* current year and semester, as a 3D cream tile that presses like the buttons */}
                  <span className="date-tile is-lit tile-press mt-3 select-none">{education.year}</span>
                </div>
              </div>
            </Uncover>
          </div>
        </div>
      </div>
    </section>
  );
}
