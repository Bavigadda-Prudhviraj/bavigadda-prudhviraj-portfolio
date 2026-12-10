import { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { seasons } from '../data/portfolio';
import { EASE, SectionHeading } from './fx';
import EpisodeCard from './EpisodeCard';
import { RailButtons } from './Rail';

/** A career timeline that draws itself in, then fills up to the selected season with a glowing playhead. */
function JourneyLine({ active, total }: { active: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const pct = total > 1 ? active / (total - 1) : 1;

  return (
    <div ref={ref} aria-hidden className="gutter mb-8">
      <div className="relative h-[2px]">
        <motion.div
          className="absolute inset-0 origin-left rounded bg-white/10"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: inView ? 1 : 0 }}
          transition={{ duration: 1.2, ease: EASE }}
        />
        <motion.div
          className="absolute inset-0 origin-left rounded bg-gradient-to-r from-crimson to-crimson-2 shadow-[0_0_10px_rgba(255,61,90,0.7)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: inView ? pct : 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: inView ? 0.3 : 0 }}
        />
        {Array.from({ length: total }, (_, i) => (
          <motion.span
            key={i}
            className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${i <= active ? 'bg-crimson-2' : 'bg-white/25'}`}
            style={{ left: `${total > 1 ? (i / (total - 1)) * 100 : 0}%` }}
            initial={{ scale: 0 }}
            animate={{ scale: inView ? 1 : 0 }}
            transition={{ duration: 0.4, delay: 0.2 + i * 0.12, ease: EASE }}
          />
        ))}
        <motion.span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bone shadow-[0_0_0_4px_rgba(255,61,90,0.35),0_0_18px_rgba(255,61,90,0.9)]"
          initial={{ left: '0%', opacity: 0 }}
          animate={{ left: `${pct * 100}%`, opacity: inView ? 1 : 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: inView ? 0.3 : 0 }}
        />
      </div>
    </div>
  );
}

export default function Seasons() {
  const [active, setActive] = useState(seasons.length - 2);
  const season = seasons[active];
  const rail = useRef<HTMLDivElement>(null);

  return (
    <>
      <SectionHeading
        kicker={`${seasons.length} Seasons`}
        title="My Journey"
        aside={<p className="max-w-xs text-sm text-mist">Every stage of the resume, told as a season — select one to see its episodes.</p>}
      />

      {/* season selector */}
      <div className="rail gutter mb-5 flex gap-2 overflow-x-auto" role="tablist" aria-label="Seasons">
        {seasons.map((s, i) => (
          <button
            key={s.number}
            role="tab"
            aria-selected={i === active}
            type="button"
            onClick={() => {
              setActive(i);
              rail.current?.scrollTo({ left: 0, behavior: 'smooth' });
            }}
            className={`relative shrink-0 rounded-full px-4 py-2.5 text-left transition ${i === active ? 'text-ink' : 'text-mist hover:text-bone'}`}
          >
            {i === active && <motion.span layoutId="season-pill" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.5, ease: EASE }} />}
            <span className="relative block text-[10px] font-bold tracking-[0.24em]">SEASON {String(s.number).padStart(2, '0')}</span>
            <span className="relative block whitespace-nowrap text-sm font-semibold">{s.title}</span>
          </button>
        ))}
      </div>

      <JourneyLine active={active} total={seasons.length} />

      <AnimatePresence mode="wait">
        <motion.div
          key={season.number}
          initial={{ opacity: 0, x: 40, filter: 'blur(8px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, x: -40, filter: 'blur(8px)' }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <div className="gutter mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h3 className="font-display text-4xl tracking-wide text-bone sm:text-5xl">
              <span className="text-outline mr-3">S{String(season.number).padStart(2, '0')}</span>
              {season.title}
            </h3>
            <span className="text-sm text-mist">
              {season.period} · {season.episodes.length} {season.episodes.length === 1 ? 'Episode' : 'Episodes'}
            </span>
          </div>
          <p className="gutter max-w-3xl text-[15px] leading-relaxed text-bone/75">{season.synopsis}</p>

          <div className="group/rail relative">
            <div ref={rail} className="rail gutter flex snap-x snap-mandatory gap-4 overflow-x-auto py-8 [perspective:1200px]">
              {season.episodes.map((e, i) => (
                <EpisodeCard key={e.code} episode={e} index={i} />
              ))}
            </div>
            <RailButtons rail={rail} />
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
