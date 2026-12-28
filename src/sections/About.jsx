import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { Code2, GraduationCap, Music, NotebookPen, Rocket, Trophy } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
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
      transition={{ duration: 0.35, delay: delay * 0.6, ease }}
    >
      <IconBox icon={look.icon} color={look.color} />
      <p className="pt-1.5 text-[17px] sm:text-[18px] leading-[1.7] text-slate-300">
        <span className="font-semibold text-white">{point.label}:</span> {point.text}
      </p>
    </motion.li>
  );
}

export default function About() {
  const { about, education } = profile;
  return (
    <section id="about" className="relative pb-24 pt-12 sm:pb-28 sm:pt-16">
      <div className="container-page">
        <SectionHeading title="About Me" />

        {/* one column of full-width cards: story line, intro with highlights, beyond academics, college */}
        <div className="flex flex-col gap-5">
          <Uncover>
            <div className="tile-card px-6 py-4 sm:px-8 sm:py-[1.1rem]">
              <StoryLine text={about.lead} />
            </div>
          </Uncover>

          <Uncover delay={0.08}>
            <div className="tile-card px-6 py-6 sm:px-8">
              <p className="text-[17px] sm:text-[18px] leading-[1.8] text-slate-300">{about.intro}</p>

              {/* short achievement points, one after another */}
              <ul className="mt-5 grid gap-3 border-t border-white/[0.07] pt-5">
                {about.highlights.map((point, i) => (
                  <Point key={point.label} point={point} look={POINT_ICONS[i]} delay={0.2 + i * 0.08} />
                ))}
              </ul>
            </div>
          </Uncover>

          {/* the line, then Music and Journaling side by side */}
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

          {/* college: icon and details on the left, the 3D year tile on the right (below on phones) */}
          <Uncover delay={0.12}>
            <div className="tile-card flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <div className="flex min-w-0 items-center gap-4">
                <IconBox icon={GraduationCap} color={ICON_COLOR.graduation} />
                <div className="min-w-0">
                  <p className="font-semibold text-white">{education.college}</p>
                  <p className="mt-0.5 text-sm text-slate-300">
                    {education.degree} <span className="text-slate-500">·</span> <span className="text-slate-400">{education.period}</span>
                  </p>
                </div>
              </div>
              {/* current year and semester, as a 3D cream tile that presses like the buttons */}
              <span className="date-tile is-lit tile-press shrink-0 self-start select-none sm:self-center">{education.year}</span>
            </div>
          </Uncover>
        </div>
      </div>
    </section>
  );
}
