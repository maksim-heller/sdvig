import { useCallback, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HeroMode, useExperience } from '../context/ExperienceContext';
import { soundEngine } from '../lib/soundEngine';
import { MagneticFieldCanvas } from './MagneticFieldCanvas';

const HERO_MODES: Array<{ id: HeroMode; label: string }> = [
  { id: 'static', label: 'СТАТИКА' },
  { id: 'wave', label: 'ВОЛНА' },
  { id: 'fracture', label: 'РАЗЛОМ' },
];

const HERO_TELEMETRY = [
  { label: 'ЛОКАЦИЯ', value: 'МОСКВА · 55.7558° N' },
  { label: 'ДВИЖОК', value: '60 FPS · NATIVE MOTION' },
  { label: 'СТАТУС', value: 'АКТИВНЫХ СИСТЕМ: 14' },
] as const;

export function HeroSection() {
  const { heroMode, setHeroMode, xrayMode, openLead } = useExperience();
  const sectionRef = useRef<HTMLElement | null>(null);

  // Magnetic pointer offsets (-1..1) smoothed via spring
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 180, damping: 24, mass: 0.6 });
  const springY = useSpring(rawY, { stiffness: 180, damping: 24, mass: 0.6 });

  // Layer parallax transforms
  const topShiftX = useTransform(springX, (v) => v * (heroMode === 'fracture' ? 28 : 14));
  const topShiftY = useTransform(springY, (v) => v * (heroMode === 'fracture' ? -10 : 8));
  const bottomShiftX = useTransform(springX, (v) => v * (heroMode === 'fracture' ? -30 : -12));
  const bottomShiftY = useTransform(springY, (v) => v * (heroMode === 'fracture' ? 10 : -6));

  const acidGhostX = useTransform(springX, (v) => v * 22);
  const acidGhostY = useTransform(springY, (v) => v * 14);
  const vermilionGhostX = useTransform(springX, (v) => v * -24);
  const vermilionGhostY = useTransform(springY, (v) => v * -12);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      rawX.set(Math.max(-1, Math.min(1, nx)));
      rawY.set(Math.max(-1, Math.min(1, ny)));
    },
    [rawX, rawY]
  );

  const handlePointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  const scrollToArchive = () => {
    soundEngine.playClick();
    document.getElementById('archive')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[100svh] w-full flex flex-col justify-between bg-[#070709] text-[#F2F1EC] pt-24 pb-8 md:pt-28 md:pb-10 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Interactive HTML5 Canvas background */}
      <MagneticFieldCanvas mode={heroMode} xrayMode={xrayMode} />

      {/* Subtle radial vignette for foreground contrast without losing grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(7,7,9,0.12) 0%, rgba(7,7,9,0.58) 68%, rgba(7,7,9,0.92) 100%)',
        }}
      />

      {/* X-Ray Layer 01 blueprint annotation */}
      {xrayMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-28 left-4 sm:left-10 z-20 font-mono text-[10px] tracking-[0.14em] uppercase text-[#D4FF00] bg-[#070709]/85 border border-[#D4FF00]/45 px-2 py-1"
        >
          LAYER_01 // CANVAS_FIELD · MODE: {heroMode.toUpperCase()}
        </div>
      )}

      {/* Spacer for balanced vertical framing under fixed header */}
      <div className="relative z-10 h-2 md:h-4" />

      {/* Center Stage: Monumental split typography + tagline + controls */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] flex flex-col items-center text-center my-auto py-8 sm:py-10">
        {/* Eyebrow */}
        <p className="font-mono text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#F2F1EC]/58 mb-5 sm:mb-6">
          Студия кинетического веба · Москва
        </p>

        {/* Monumental Display Wordmark with 2 clipped halves + RGB ghosts */}
        <div
          data-cursor="СДВИГ"
          data-xray-box
          className="relative inline-block select-none"
        >
          {/* X-Ray typographic spec callout */}
          {xrayMode && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 left-0 right-0 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] uppercase text-[#D4FF00] tabular"
            >
              <span className="bg-[#070709]/90 px-1.5 py-0.5">
                UNBOUNDED 900 · CLAMP(3.6REM → 17REM)
              </span>
              <span className="bg-[#070709]/90 px-1.5 py-0.5">
                CUBIC-BEZIER(0.76, 0, 0.24, 1)
              </span>
            </div>
          )}

          {/* Accessible base text for layout box & screen readers */}
          <h1
            className="font-display font-black uppercase leading-[0.95] tracking-[-0.04em] text-transparent"
            style={{ fontSize: 'clamp(3.6rem, 16.5vw, 17rem)' }}
          >
            СДВИГ
          </h1>

          {/* Acid ghost layer */}
          <motion.span
            aria-hidden="true"
            style={{
              fontSize: 'clamp(3.6rem, 16.5vw, 17rem)',
              x: acidGhostX,
              y: acidGhostY,
            }}
            animate={{
              opacity: heroMode === 'fracture' ? 0.36 : heroMode === 'wave' ? 0.16 : 0.08,
            }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.95] tracking-[-0.04em] text-[#D4FF00]"
          >
            СДВИГ
          </motion.span>

          {/* Vermilion ghost layer */}
          <motion.span
            aria-hidden="true"
            style={{
              fontSize: 'clamp(3.6rem, 16.5vw, 17rem)',
              x: vermilionGhostX,
              y: vermilionGhostY,
            }}
            animate={{
              opacity: heroMode === 'fracture' ? 0.38 : heroMode === 'wave' ? 0.16 : 0.06,
            }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.95] tracking-[-0.04em] text-[#FF3B1F]"
          >
            СДВИГ
          </motion.span>

          {/* Top Clipped Half */}
          <motion.span
            aria-hidden="true"
            style={{
              fontSize: 'clamp(3.6rem, 16.5vw, 17rem)',
              clipPath: 'inset(-18% -10% 49.5% -10%)',
              x: topShiftX,
              y: topShiftY,
            }}
            animate={{
              translateX: heroMode === 'fracture' ? 18 : 0,
              color: '#F2F1EC',
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.95] tracking-[-0.04em] will-change-transform"
          >
            СДВИГ
          </motion.span>

          {/* Bottom Clipped Half */}
          <motion.span
            aria-hidden="true"
            style={{
              fontSize: 'clamp(3.6rem, 16.5vw, 17rem)',
              clipPath: 'inset(50% -10% -26% -10%)',
              x: bottomShiftX,
              y: bottomShiftY,
            }}
            animate={{
              translateX: heroMode === 'fracture' ? -20 : 0,
              color: heroMode === 'wave' ? '#D4FF00' : '#F2F1EC',
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="pointer-events-none absolute inset-0 font-display font-black uppercase leading-[0.95] tracking-[-0.04em] will-change-transform"
          >
            СДВИГ
          </motion.span>

          {/* Razor fracture cut line visible only in fracture mode */}
          {heroMode === 'fracture' && (
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute inset-x-[-6%] top-[49.8%] h-[2px] bg-[#D4FF00]"
            />
          )}
        </div>

        {/* Tagline */}
        <p className="mt-8 sm:mt-10 max-w-2xl text-base sm:text-lg md:text-xl text-[#F2F1EC]/78 leading-relaxed font-light text-balance">
          Делаем сайты, которые ведут себя как живые механизмы, а не как скучные PDF-презентации.
        </p>

        {/* Interactive Physics Mode Switcher Capsule */}
        <div
          role="group"
          aria-label="Переключатель физики первого экрана"
          className="mt-7 inline-flex items-center p-1 bg-[#0B0B0F]/92 border border-white/15"
        >
          {HERO_MODES.map((m) => {
            const active = heroMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                data-cursor="СДВИГ"
                aria-pressed={active}
                onMouseEnter={() => soundEngine.playHover()}
                onClick={() => setHeroMode(m.id)}
                className={`relative px-4 sm:px-5 py-2.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#0A0A0D] font-semibold' : 'text-[#F2F1EC]/68 hover:text-[#F2F1EC]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[#D4FF00]"
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dual CTAs */}
        <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            data-cursor="СМОТРЕТЬ"
            onMouseEnter={() => soundEngine.playHover()}
            onClick={scrollToArchive}
            className="inline-flex items-center gap-2.5 bg-[#D4FF00] text-[#0A0A0D] font-display font-bold text-xs tracking-[0.06em] uppercase px-6 py-4 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            <span>Смотреть кейсы</span>
            <ArrowDown className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-cursor="СДВИГ"
            onMouseEnter={() => soundEngine.playHover()}
            onClick={() => openLead({ type: 'Интерактивный сценарий' })}
            className="inline-flex items-center gap-2 border border-white/25 bg-[#070709]/85 text-[#F2F1EC] hover:border-[#D4FF00] hover:text-[#D4FF00] font-display font-bold text-xs tracking-[0.06em] uppercase px-6 py-4 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Обсудить сценарий</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom 3-Column Telemetry Strip + Scroll Indicator */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] pt-5 border-t border-white/12 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-2 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-[#F2F1EC]/58 tabular">
          {HERO_TELEMETRY.map((item) => (
            <div key={item.label} className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-[#F2F1EC]/32">{item.label}</span>
              <span className="text-[#F2F1EC]/85">{item.value}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          data-cursor="СМОТРЕТЬ"
          onClick={() => {
            soundEngine.playClick();
            document.getElementById('manifesto')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 self-start md:self-auto font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#F2F1EC]/70 hover:text-[#D4FF00] transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>Манифест</span>
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </motion.span>
        </button>
      </div>
    </section>
  );
}
