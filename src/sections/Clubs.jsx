import { motion } from 'framer-motion';
import { Code2, Users } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import clubs from '../data/clubs.json';
import { ICON_COLOR } from '../components/Icons.jsx';

export default function Clubs() {
  return (
    <section id="clubs" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="Clubs" subtitle="Community and teamwork beyond the classroom." />

        <ul className="mx-auto grid max-w-3xl gap-6">
          {clubs.map((club) => (
            <motion.li
              key={club.id}
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-60px 0px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <article className="glass box3d tilt3d relative overflow-hidden rounded-3xl p-6 sm:p-9">

                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl sm:h-16 sm:w-16 border border-ink-500 bg-ink-900 text-white">
                      <Users className="h-7 w-7 sm:h-8 sm:w-8" color={ICON_COLOR.users} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="break-words font-mono text-xl font-semibold tracking-wide sm:text-3xl sm:tracking-wider">{club.name}</h3>
                      <p className="mt-1 text-slate-400">{club.status}</p>
                    </div>
                  </div>

                  {club.active && (
                    <span className="inline-flex items-center gap-2 self-start rounded-full border border-ink-500/80 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-white sm:self-center">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-[#4ADE80]" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#4ADE80]" />
                      </span>
                      Currently Active
                    </span>
                  )}
                </div>

                <div className="relative mt-7 flex flex-wrap items-center gap-3 border-t border-ink-700 pt-6">
                  <span className="chip text-accent-secondary">
                    <Code2 className="h-3.5 w-3.5" color={ICON_COLOR.code} aria-hidden="true" />
                    {club.team}
                  </span>
                  <p className="text-sm text-slate-300">{club.description}</p>
                </div>
              </article>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
