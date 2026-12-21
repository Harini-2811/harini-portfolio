import { GraduationCap } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import profile from '../data/profile.json';
import { ICON_COLOR } from '../components/Icons.jsx';

/** Text with **marked** words shown bold and bright. */
function Rich({ text }) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-bold text-white">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

export default function About() {
  const { about, aboutStats, education } = profile;
  return (
    <section id="about" className="section-pad relative">
      <div className="container-page">
        <SectionHeading title="About Me" />

        {/* Opening line and story on the left (wide, so lines can run long);
            stats and education stacked on the right, starting level with the opening line */}
        <div className="grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-14">
          <div>
          <Reveal>
            <p className="max-w-[42ch] text-xl font-semibold leading-snug text-white sm:text-2xl lg:text-[1.7rem] lg:leading-[1.35]">
              {about.lead}
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-8 space-y-6 text-base leading-[1.8] text-slate-400 sm:text-[1.0625rem]">
              <p><Rich text={about.intro} /></p>

              <ul className="space-y-3">
                {about.highlights.map((h) => (
                  <li key={h} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.7em] h-2 w-2 shrink-0 rounded-full bg-accent-primary" />
                    <span><Rich text={h} /></span>
                  </li>
                ))}
              </ul>

              <p><Rich text={about.outro} /></p>

              <p className="border-l-4 border-accent-primary pl-4 font-semibold text-white"><Rich text={about.closing} /></p>
            </div>
          </Reveal>
          </div>

          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-1">
              {aboutStats.map((s, i) => (
                <Reveal key={s.label} delay={0.08 * i} className="glass box3d card-hover rounded-2xl px-5 py-4">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-2xl font-bold text-white sm:text-3xl">
                    <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
                  </dd>
                  <dd aria-hidden="true" className="mt-1 text-sm text-slate-400">
                    {s.label}
                  </dd>
                </Reveal>
              ))}
            </dl>

            <Reveal delay={0.3}>
              <div className="glass box3d flex items-start gap-4 rounded-2xl px-5 py-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-ink-500 bg-ink-900">
                  <GraduationCap className="h-5 w-5" color={ICON_COLOR.graduation} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-white">{education.college}</p>
                  <p className="mt-0.5 text-sm text-slate-300">{education.degree}</p>
                  <p className="mt-1 text-sm text-slate-400">{education.period}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
