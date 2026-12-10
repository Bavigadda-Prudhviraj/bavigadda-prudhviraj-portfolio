import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTrackProgress } from '../hooks/sectionProgress';

/**
 * A section of the series. Fades up out of black with a short blur-to-focus,
 * and reports viewing progress for the Continue Exploring row.
 */
export default function Scene({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useTrackProgress(id, ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.55'] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.15, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.97, 1]);
  // A light seam that draws across the top of each scene as it enters — a cut between episodes.
  const seam = useTransform(scrollYProgress, [0.1, 1], [0, 1]);

  return (
    <motion.section id={id} ref={ref} style={{ opacity, scale }} className={`relative scroll-mt-16 py-16 sm:py-24 ${className}`}>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(92%,1200px)] -translate-x-1/2 bg-gradient-to-r from-transparent via-crimson-2/70 to-transparent shadow-[0_0_14px_rgba(255,61,90,0.55)]"
        style={{ scaleX: seam, opacity: seam }}
      />
      {children}
    </motion.section>
  );
}
