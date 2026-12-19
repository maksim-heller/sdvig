import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useVelocity } from 'framer-motion';
import { resolveActiveSectionCode, SECTION_TELEMETRY } from '../lib/fieldMath';

const TICK_INDICES = Array.from({ length: 21 }, (_, i) => i);

export function ScrollTelemetry() {
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });
  const scrollVelocity = useVelocity(scrollY);

  const [percent, setPercent] = useState(0);
  const [velocityPxPerFrame, setVelocityPxPerFrame] = useState(0);
  const [activeCode, setActiveCode] = useState<string>(SECTION_TELEMETRY[0].code);
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    const updateTelemetry = () => {
      const tops = SECTION_TELEMETRY.map((sec) => {
        const el = document.getElementById(sec.id);
        return {
          id: sec.id,
          top: el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY,
        };
      });
      setActiveCode(resolveActiveSectionCode(tops, window.innerHeight * 0.34));
    };

    const unsubProgress = scrollYProgress.on('change', (val) => {
      const pct = Math.max(0, Math.min(100, Math.round(val * 100)));
      setPercent(pct);
      updateTelemetry();
    });

    const unsubVel = scrollVelocity.on('change', (vel) => {
      const now = performance.now();
      if (now - lastUpdateRef.current < 48) return;
      lastUpdateRef.current = now;
      // Convert px/sec -> approx px/frame at 60fps
      setVelocityPxPerFrame(Math.min(999, Math.round(Math.abs(vel) / 60)));
    });

    const decayTimer = window.setInterval(() => {
      setVelocityPxPerFrame((prev) => (prev > 0 ? Math.max(0, Math.floor(prev * 0.55)) : 0));
    }, 110);

    updateTelemetry();
    window.addEventListener('resize', updateTelemetry, { passive: true });

    return () => {
      unsubProgress();
      unsubVel();
      window.clearInterval(decayTimer);
      window.removeEventListener('resize', updateTelemetry);
    };
  }, [scrollYProgress, scrollVelocity]);

  const paddedPercent = String(percent).padStart(2, '0');
  const paddedVel = String(velocityPxPerFrame).padStart(2, '0');

  return (
    <>
      {/* Mobile / Tablet: thin acid progress hairline pinned cleanly at the very top */}
      <div
        aria-hidden="true"
        className="lg:hidden fixed top-0 inset-x-0 h-[2px] z-[65] bg-white/10 pointer-events-none"
      >
        <motion.div
          style={{ scaleX: smoothProgress }}
          className="h-full w-full bg-[#D4FF00] origin-left"
        />
      </div>

      {/* Desktop: ultra-thin vertical telemetric ruler pinned along the right edge */}
      <aside
        aria-label="Телеметрия прокрутки"
        data-testid="scroll-telemetry"
        data-section={activeCode}
        className="hidden lg:flex fixed right-3 xl:right-5 top-1/2 -translate-y-1/2 z-[42] flex-col items-center gap-4 pointer-events-none select-none mix-blend-difference text-white"
      >
        {/* Active percent */}
        <span className="font-mono text-[10px] tracking-[0.14em] tabular font-semibold">
          {paddedPercent}%
        </span>

        {/* Tick-marked vertical progress rail */}
        <div className="relative h-48 w-5 flex items-center justify-center">
          {/* Background track */}
          <div className="w-px h-full bg-white/30 relative">
            <motion.div
              style={{ scaleY: smoothProgress }}
              className="absolute inset-x-[-0.5px] top-0 h-full w-[2px] bg-white origin-top"
            />
          </div>

          {/* Fine calibration ticks */}
          <div className="absolute inset-y-0 right-0 flex flex-col justify-between py-px">
            {TICK_INDICES.map((tick) => {
              const isMajor = tick % 5 === 0;
              return (
                <span
                  key={tick}
                  className={`block h-px bg-white ${
                    isMajor ? 'w-2 opacity-75' : 'w-1 opacity-32'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Rotated active section code + velocity */}
        <div className="flex flex-col items-center gap-3 pt-1">
          <span
            className="font-mono text-[9px] tracking-[0.16em] uppercase whitespace-nowrap tabular opacity-88"
            style={{ writingMode: 'vertical-rl' }}
          >
            {activeCode}
          </span>

          <span
            className="font-mono text-[9px] tracking-[0.14em] uppercase whitespace-nowrap tabular font-semibold"
            style={{ writingMode: 'vertical-rl' }}
          >
            VEL: {paddedVel} px/f
          </span>
        </div>
      </aside>
    </>
  );
}
