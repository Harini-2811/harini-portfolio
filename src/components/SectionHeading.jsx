import { motion } from 'framer-motion';
import Reveal from './Reveal.jsx';

// Each section gets a number, in page order
const META = {
  'About Me': ['01', '~/about'],
  Achievements: ['02', '~/achievements'],
  Experience: ['03', '~/experience'],
  Clubs: ['04', '~/clubs'],
  Skills: ['05', '~/skills'],
  Projects: ['06', '~/projects'],
  Certifications: ['07', '~/certifications'],
  'Languages Known': ['08', '~/languages'],
  Links: ['09', '~/links'],
  "Let's connect": ['10', '~/contact'],
};

/** Section title: a numbered tag beside a silver heading. */
export default function SectionHeading({ title, subtitle, align = 'left' }) {
  const centered = align === 'center';
  const [num] = META[title] ?? [];
  return (
    <Reveal className={`mb-12 max-w-2xl ${centered ? 'mx-auto text-center' : ''}`}>
      <h2 className={`flex items-center gap-4 text-3xl font-bold tracking-tight sm:text-4xl ${centered ? 'justify-center' : ''}`}>
        {num && (
          <motion.span
            aria-hidden="true"
            className="grid h-9 min-w-[2.5rem] place-items-center rounded-md bg-accent-primary px-2 font-mono text-base font-bold text-ink-950 shadow-[3px_3px_0_#3A4751]"
            initial={{ scale: 0.6, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            {num}
          </motion.span>
        )}
        <span className="title-tint">{title}</span>
      </h2>
      {subtitle && <p className="mt-4 font-display text-lg leading-relaxed text-slate-400">{subtitle}</p>}
    </Reveal>
  );
}
