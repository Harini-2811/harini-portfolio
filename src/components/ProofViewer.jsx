import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const CLOSED = { x: 0, y: 20, scale: 0.94, opacity: 0 };
const OPEN = { x: 0, y: 0, scale: 1, opacity: 1 };

/** Offset and scale that place the image inside the card it was opened from. */
function insideOf(origin, img) {
  const from = origin?.getBoundingClientRect();
  if (!from?.width || !img.offsetWidth) return CLOSED;
  const r = img.parentElement.getBoundingClientRect();
  return {
    x: from.left + from.width / 2 - (r.left + img.offsetLeft + img.offsetWidth / 2),
    y: from.top + from.height / 2 - (r.top + img.offsetTop + img.offsetHeight / 2),
    scale: Math.min(from.width / img.offsetWidth, from.height / img.offsetHeight) * 0.9,
    opacity: 0,
  };
}

/**
 * Lightbox for certificates / proof images. Arrow keys switch, Escape closes.
 * Pass `origin` (an element) to make the image grow out of it and shrink back on close.
 */
export default function ProofViewer({ title, items, onClose, origin }) {
  const [i, setI] = useState(0);
  const closeRef = useRef(null);
  const opened = useRef(false);
  const image = useAnimationControls();
  const [closed, setClosed] = useState(CLOSED);
  const many = items.length > 1;
  const go = (d) => setI((n) => (n + d + items.length) % items.length);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (many && e.key === 'ArrowRight') go(1);
      if (many && e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, many]);

  // Sizes are only known once the image has loaded, so the entrance starts here
  const onReady = (e) => {
    const start = insideOf(origin, e.currentTarget);
    setClosed(start);
    image.set(opened.current ? { ...OPEN, opacity: 0 } : start);
    opened.current = true;
    image.start({
      ...OPEN,
      transition: { type: 'spring', stiffness: 170, damping: 23, opacity: { duration: 0.25 } },
    });
  };
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };

  const item = items[i];
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-hidden p-4 sm:p-8">
      <motion.div {...fade} transition={{ duration: 0.35 }} className="absolute inset-0 bg-ink-950/95 backdrop-blur-sm" onClick={onClose} />
      <figure
        role="dialog"
        aria-modal="true"
        aria-label={`${title} proof`}
        className="relative flex max-h-full w-full max-w-3xl flex-col items-center"
      >
        <motion.div {...fade} transition={{ duration: 0.25 }} className="mb-3 flex w-full items-center justify-between gap-4">
          <p className="font-display text-lg font-semibold text-white">{title}</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close proof"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink-600 bg-ink-900 text-slate-200 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </motion.div>

        <div className="relative w-full">
          <motion.img
            key={item.src}
            src={item.src}
            alt={item.caption}
            onLoad={onReady}
            onError={onReady}
            initial={{ opacity: 0 }}
            animate={image}
            exit={{ ...closed, transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1], opacity: { delay: 0.2, duration: 0.18 } } }}
            className="mx-auto max-h-[72vh] w-auto rounded-2xl border border-ink-600 object-contain shadow-2xl"
          />
          {many && (
            <motion.div {...fade} transition={{ duration: 0.2 }}>
              <button type="button" onClick={() => go(-1)} aria-label="Previous proof" className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-ink-950/80 text-white ring-1 ring-ink-600">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next proof" className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-ink-950/80 text-white ring-1 ring-ink-600">
                <ChevronRight className="h-5 w-5" />
              </button>
            </motion.div>
          )}
        </div>

        <motion.figcaption {...fade} transition={{ duration: 0.25 }} className="mt-3 text-center text-sm text-slate-400">
          {item.caption}
          {many && <span className="ml-2 font-mono text-xs text-slate-400">{i + 1}/{items.length}</span>}
        </motion.figcaption>
      </figure>
    </div>,
    document.body
  );
}
