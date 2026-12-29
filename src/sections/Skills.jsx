import { motion, useReducedMotion } from 'framer-motion';
import { FaCss3Alt, FaJava } from 'react-icons/fa';
import { SiC, SiCplusplus, SiExpress, SiGit, SiGithub, SiHtml5, SiJavascript, SiMysql, SiNodedotjs, SiNumpy, SiPandas, SiReact } from 'react-icons/si';
import { Binary, Cpu, Database, LineChart, MessageCircle, Network, Presentation, Puzzle, Users, Webhook } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import Uncover from '../components/Uncover.jsx';
import { ICON_COLOR, Icon } from '../components/Icons.jsx';
import skills from '../data/skills.json';

/* Python's real two-colour logo (blue and yellow snakes); the icon set only has a one-colour version */
function PythonLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 110 110" className={className} aria-hidden="true">
      <path
        fill="#4B8BBE"
        d="M54.919.001c-4.584.022-8.961.413-12.813 1.095C30.76 3.099 28.7 7.295 28.7 15.032v10.219h26.813v3.406H18.638c-7.793 0-14.616 4.684-16.75 13.594-2.462 10.213-2.571 16.586 0 27.25 1.906 7.938 6.457 13.594 14.25 13.594h9.219v-12.25c0-8.85 7.657-16.656 16.75-16.656h26.781c7.454 0 13.406-6.138 13.406-13.625V15.032c0-7.266-6.13-12.725-13.406-13.937C64.282.328 59.502-.02 54.919.001zM40.419 8.219c2.77 0 5.031 2.299 5.031 5.125 0 2.816-2.262 5.094-5.031 5.094-2.78 0-5.031-2.277-5.031-5.094 0-2.826 2.25-5.125 5.031-5.125z"
      />
      <path
        fill="#FFD43B"
        d="M85.638 28.657v11.906c0 9.231-7.826 17-16.75 17H42.106c-7.336 0-13.406 6.278-13.406 13.625v25.531c0 7.266 6.319 11.54 13.406 13.625 8.487 2.496 16.626 2.947 26.781 0 6.75-1.954 13.406-5.888 13.406-13.625V86.501H55.513v-3.406h40.187c7.793 0 10.696-5.436 13.406-13.594 2.8-8.399 2.68-16.476 0-27.25-1.926-7.757-5.604-13.594-13.406-13.594H85.638zM70.575 93.313c2.78 0 5.031 2.277 5.031 5.094 0 2.826-2.252 5.125-5.031 5.125-2.77 0-5.031-2.299-5.031-5.125 0-2.817 2.261-5.094 5.031-5.094z"
      />
    </svg>
  );
}

// Each technology's real logo, in its own colour (lightened where the brand colour is too dark for the page)
const TECH = {
  Java: { Logo: FaJava, color: '#F89820' },
  Python: { Logo: PythonLogo, color: '#FFD43B' },
  JavaScript: { Logo: SiJavascript, color: '#F7DF1E' },
  'C++': { Logo: SiCplusplus, color: '#659AD2' },
  C: { Logo: SiC, color: '#A8B9CC' },
  NumPy: { Logo: SiNumpy, color: '#4DABCF' },
  Pandas: { Logo: SiPandas, color: '#E70488' },
  Matplotlib: { Logo: LineChart, color: '#7FB2E5' }, // no official logo in the icon set
  HTML: { Logo: SiHtml5, color: '#E34F26' },
  CSS: { Logo: FaCss3Alt, color: '#3B9BE8' },
  React: { Logo: SiReact, color: '#61DAFB' },
  'Node.js': { Logo: SiNodedotjs, color: '#5FA04E' },
  'Express.js': { Logo: SiExpress, color: '#E6EDF3' },
  'REST API': { Logo: Webhook, color: '#6CCBFF' }, // not a product, so a general API symbol
  MySQL: { Logo: SiMysql, color: '#6FA6CF' },
  Git: { Logo: SiGit, color: '#F05032' },
  GitHub: { Logo: SiGithub, color: '#EFE6D6' },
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
  const base = 'grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-ink-800';
  const item = TECH[name] ?? (SOFT[name] && { Logo: SOFT[name].C, color: SOFT[name].color });
  if (!item) return <span className={base} aria-hidden="true" />;
  const { Logo, color } = item;
  return (
    <span className={base} aria-hidden="true">
      <Logo className="h-4 w-4" color={color} />
    </span>
  );
}

const ease = [0.16, 1, 0.3, 1];

// The real logos that float around the spinning circle next to the title
const ORBIT = ['Java', 'Python', 'JavaScript', 'C++', 'C'].map((name) => ({ name, ...TECH[name] }));

function Orbit() {
  const still = useReducedMotion();
  return (
    <div aria-hidden="true" className="relative mx-auto mb-12 mr-8 hidden h-52 w-52 lg:block">
      <div className="absolute inset-0 rounded-full border border-dashed border-accent-primary/30" />
      <div className="absolute inset-9 rounded-full border border-accent-primary/20" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-ink-600 bg-ink-800 font-mono text-lg font-bold text-white ring-1 ring-ink-600">
          {'{ }'}
        </span>
      </div>
      <div className="absolute inset-0 animate-orbit">
        {ORBIT.map(({ name, Logo, color }, i) => {
          const angle = (i / ORBIT.length) * Math.PI * 2;
          return (
            <div
              key={name}
              className="absolute"
              style={{ left: `${50 + 50 * Math.cos(angle)}%`, top: `${50 + 50 * Math.sin(angle)}%`, transform: 'translate(-50%,-50%)' }}
            >
              {/* counter-spin keeps each logo upright; each one also bobs gently on its own beat */}
              <div className="animate-orbit-rev">
                <motion.span
                  className="grid h-11 w-11 place-items-center rounded-[10px] border border-white/10 bg-ink-900 shadow-[3px_3px_0_0_#080706,3px_3px_0_1px_rgba(234,219,195,0.22)]"
                  animate={still ? undefined : { y: [0, -3, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
                >
                  <Logo className="h-[22px] w-[22px]" color={color} />
                </motion.span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Skills() {
  const still = useReducedMotion();
  return (
    <section id="skills" className="section-pad relative">
      <div className="container-page">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <SectionHeading title="Skills" />
          <Orbit />
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, i) => (
            <Uncover as="li" key={group.category} delay={(i % 3) * 0.12} className="h-full">
              <div className="tile-card px-6 py-6">
                <h3 className="flex items-center gap-3 text-base">
                  <span className="grid h-9 w-9 place-items-center rounded-[10px] border border-white/10 bg-ink-950 text-white">
                    <Icon name={group.icon} className="h-[18px] w-[18px]" />
                  </span>
                  {group.category}
                </h3>
                {/* the skills appear one after another once the card is uncovered */}
                <motion.ul
                  className="mt-5 flex flex-wrap gap-2.5"
                  initial={still ? false : 'hidden'}
                  whileInView="show"
                  viewport={{ once: true, margin: '-40px 0px' }}
                  variants={{ show: { transition: { delayChildren: 0.12 + (i % 3) * 0.04, staggerChildren: 0.03 } } }}
                >
                  {group.skills.map((name) => (
                    <motion.li
                      key={name}
                      variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease } } }}
                      className="flex items-center gap-2 rounded-[10px] border border-white/10 bg-ink-950 py-1 pl-1 pr-3 text-sm font-medium text-white transition-colors hover:border-accent-primary/50"
                    >
                      <SkillGlyph name={name} />
                      {name}
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
            </Uncover>
          ))}
        </ul>
      </div>
    </section>
  );
}
