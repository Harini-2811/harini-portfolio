import { motion, useReducedMotion } from 'framer-motion';
import { BadgeCheck, Code2, HeartHandshake, Users } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import Uncover from '../components/Uncover.jsx';
import clubs from '../data/clubs.json';
import { ICON_COLOR } from '../components/Icons.jsx';

const ease = [0.16, 1, 0.3, 1];

// icon for each role, and for the small tag at the bottom of the card
const ROLE_ICON = {
  badge: { icon: BadgeCheck, color: '#60A5FA' },
  users: { icon: Users, color: ICON_COLOR.users },
};
const TAG_ICON = {
  Volunteering: { icon: HeartHandshake, color: '#FB7185' },
  'Development Team': { icon: Code2, color: ICON_COLOR.code },
};

/* One club or volunteering role: a 3D tile, uncovered from the bottom; its icon pops in, then the details slide up */
function ClubCard({ club, index }) {
  const still = useReducedMotion();
  const { icon: RoleIcon, color } = ROLE_ICON[club.icon] ?? ROLE_ICON.users;
  const tag = TAG_ICON[club.team] ?? TAG_ICON['Development Team'];
  const TagIcon = tag.icon;
  const delay = index * 0.1;
  const rise = (d) =>
    still
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-40px 0px' },
          transition: { duration: 0.45, delay: delay + d * 0.5, ease },
        };

  return (
    <Uncover as="li" delay={delay}>
      <article className="tile-card px-6 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <motion.span
              className="grid h-14 w-14 shrink-0 place-items-center rounded-[12px] border border-white/10 bg-ink-950"
              {...(still
                ? {}
                : {
                    initial: { scale: 0.6, opacity: 0 },
                    whileInView: { scale: 1, opacity: 1 },
                    viewport: { once: true, margin: '-40px 0px' },
                    transition: { type: 'spring', stiffness: 300, damping: 18, delay: delay + 0.18 },
                  })}
            >
              <RoleIcon className="h-7 w-7" color={color} aria-hidden="true" />
            </motion.span>
            <motion.div className="min-w-0" {...rise(0.4)}>
              <h3 className="break-words text-xl sm:text-2xl">{club.name}</h3>
              <p className="mt-1 text-slate-400">{club.status}</p>
            </motion.div>
          </div>

          {club.active && (
            <motion.span
              {...rise(0.5)}
              className="inline-flex items-center gap-2 self-start rounded-[10px] border border-white/10 bg-ink-950 px-3.5 py-1.5 text-sm font-medium text-white sm:self-center"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-accent-primary" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-primary" />
              </span>
              Currently Active
            </motion.span>
          )}
        </div>

        <motion.div {...rise(0.6)} className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-5">
          <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-white/10 bg-ink-950 px-2.5 py-1 text-[13px] font-semibold text-accent-secondary">
            <TagIcon className="h-3.5 w-3.5" color={tag.color} aria-hidden="true" />
            {club.team}
          </span>
          <p className="text-[17px] sm:text-[18px] text-slate-300">{club.description}</p>
        </motion.div>
      </article>
    </Uncover>
  );
}

export default function Clubs() {
  return (
    <section id="clubs" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Clubs & Volunteering" />
        <ul className="mx-auto grid max-w-3xl gap-7">
          {clubs.map((club, i) => (
            <ClubCard key={club.id} club={club} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
