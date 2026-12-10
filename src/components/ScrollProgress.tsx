import { createPortal } from 'react-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

/** Thin crimson bar pinned to the top of the page that fills as you scroll — like a playback scrubber. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });
  const glow = useTransform(scrollYProgress, [0, 0.02], [0, 1]);

  // Portal to <body>: the page wrapper animates `filter`, which would stop a fixed element from pinning.
  return createPortal(
    <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]" style={{ opacity: glow }}>
      <motion.div
        className="h-full origin-left bg-gradient-to-r from-crimson via-crimson-2 to-[#ff8a9a] shadow-[0_0_12px_rgba(255,61,90,0.8)]"
        style={{ scaleX }}
      />
    </motion.div>,
    document.body,
  );
}
