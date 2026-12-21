import DotMatrix from './DotMatrix.jsx';

/** Pitch black backdrop with an even dot grid that lights up softly around the mouse. */
export default function CodeBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(1000px 640px at 78% -8%, rgba(190, 198, 206, 0.05), transparent 66%), #000000' }}
      />
      <DotMatrix />
    </div>
  );
}
