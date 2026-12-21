import { motion } from 'framer-motion';
import { Binary, Cpu, Database, MessageCircle, Network, Presentation, Puzzle, Users } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import { BrandIcon, ICON_COLOR, Icon } from '../components/Icons.jsx';
import skills from '../data/skills.json';

// Small glyphs in each technology's own colour (kept local: no extra icon downloads)
const TECH = {
  Java: { glyph: 'J', color: '#F89820' },
  Python: { glyph: 'Py', color: '#FFD43B' },
  JavaScript: { glyph: 'JS', color: '#F7DF1E' },
  'C++': { glyph: 'C++', color: '#659AD2' },
  C: { glyph: 'C', color: '#A8B9CC' },
  HTML: { glyph: '</>', color: '#E34F26' },
  CSS: { glyph: '{}', color: '#5B8DF6' },
  React: { glyph: '⚛', color: '#61DAFB' },
  'Node.js': { glyph: 'N', color: '#5FA04E' },
  'Express.js': { glyph: 'Ex', color: '#E6EDF3' },
  'REST API': { glyph: 'API', color: '#6CCBFF' },
  MySQL: { glyph: 'SQL', color: '#6FA6CF' },
  Git: { glyph: 'git', color: '#F05032' },
};
const SOFT = {
  Teamwork: { C: Users, color: ICON_COLOR.users },
  Communication: { C: MessageCircle, color: ICON_COLOR.message },
  'Problem-Solving': { C: Puzzle, color: ICON_COLOR.puzzle },
  Presentation: { C: Presentation, color: ICON_COLOR.presentation },
  // Core computer science subjects
  'Data Structures & Algorithms': { C: Binary, color: ICON_COLOR.binary },
  'Operating Systems': { C: Cpu, color: ICON_COLOR.cpu },
  'Computer Networks': { C: Network, color: ICON_COLOR.network },
  'Database Management Systems': { C: Database, color: ICON_COLOR.database },
};

function SkillGlyph({ name }) {
  const base = 'grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink-800 font-mono text-[11px] font-bold';
  if (name === 'GitHub') {
    return (
      <span className={`${base} text-white`}>
        <BrandIcon id="github" className="h-4 w-4" />
      </span>
    );
  }
  if (SOFT[name]) {
    const { C, color } = SOFT[name];
    return (
      <span className={base}>
        <C className="h-4 w-4" color={color} aria-hidden="true" />
      </span>
    );
  }
  const t = TECH[name] ?? { glyph: name[0], color: '#CCD0CF' };
  return (
    <span className={base} style={{ color: t.color }} aria-hidden="true">
      {t.glyph}
    </span>
  );
}

const ORBIT = ['Java', 'Python', 'JavaScript', 'C++', 'C'];

function Orbit() {
  return (
    <div aria-hidden="true" className="relative mx-auto mb-12 mr-6 hidden h-48 w-48 lg:block">
      <div className="absolute inset-0 rounded-full border border-dashed border-ink-600" />
      <div className="absolute inset-8 rounded-full border border-ink-700" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-ink-600 bg-ink-800 font-mono text-lg font-bold text-white ring-1 ring-ink-600">
          {'{ }'}
        </span>
      </div>
      <div className="absolute inset-0 animate-orbit">
        {ORBIT.map((name, i) => {
          const angle = (i / ORBIT.length) * Math.PI * 2;
          return (
            <div
              key={name}
              className="absolute"
              style={{ left: `${50 + 50 * Math.cos(angle)}%`, top: `${50 + 50 * Math.sin(angle)}%`, transform: 'translate(-50%,-50%)' }}
            >
              <div className="animate-orbit-rev rounded-lg bg-ink-900 ring-1 ring-ink-600">
                <SkillGlyph name={name} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="section-pad relative">
      <div className="container-page">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <SectionHeading title="Skills" subtitle="The languages, tools and habits I build with." />
          <Orbit />
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, i) => (
            <motion.li
              key={group.category}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px 0px' }}
              transition={{ duration: 0.55, delay: (i % 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="h-full [perspective:900px]"
            >
              <div className="glass box3d tilt3d h-full rounded-2xl p-6">
              <h3 className="flex items-center gap-3 text-base font-semibold">
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-ink-500 bg-ink-900 text-white">
                  <Icon name={group.icon} className="h-[18px] w-[18px]" />
                </span>
                {group.category}
              </h3>
              <ul className="mt-5 flex flex-wrap gap-2.5">
                {group.skills.map((name) => (
                  <li
                    key={name}
                    className="flex items-center gap-2 rounded-xl border border-ink-500/80 bg-ink-900 py-1 pl-1 pr-3 text-sm font-medium text-white transition hover:border-accent-primary/50"
                  >
                    <SkillGlyph name={name} />
                    {name}
                  </li>
                ))}
              </ul>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
