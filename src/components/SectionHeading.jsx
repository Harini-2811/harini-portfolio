import Reveal from './Reveal.jsx';

/** Section title: a large heading with an optional subtitle. */
export default function SectionHeading({ title, subtitle, align = 'left' }) {
  const centered = align === 'center';
  return (
    <Reveal className={`mb-8 max-w-2xl sm:mb-10 ${centered ? 'mx-auto text-center' : ''}`}>
      <h2 className="text-5xl leading-[1] sm:text-7xl">
        <span className="title-tint">{title}</span>
      </h2>
      {subtitle && <p className="mt-5 text-lg leading-relaxed tracking-[-0.02em] text-slate-400">{subtitle}</p>}
    </Reveal>
  );
}
