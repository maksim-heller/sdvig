import { useEffect, useRef, useState } from 'react';
import {
  motion,
  MotionValue,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { clampVelocitySkew, computeMarqueeSpeedMultiplier } from '../lib/fieldMath';
import { soundEngine } from '../lib/soundEngine';

interface ManifestoToken {
  text: string;
  highlight?: 'acid' | 'vermilion';
}

const MANIFESTO_TOKENS: ManifestoToken[] = [
  { text: 'Интернет' },
  { text: 'переполнен' },
  { text: 'одинаковыми' },
  { text: 'шаблонами.' },
  { text: 'Мы' },
  { text: 'проектируем' },
  { text: 'интерфейсы' },
  { text: 'с' },
  { text: 'физическим' },
  { text: 'весом,' },
  { text: 'звуком' },
  { text: 'и' },
  { text: 'неожиданными' },
  { text: 'сценариями.' },
  { text: 'То,' },
  { text: 'что' },
  { text: 'даёт' },
  { text: 'живой', highlight: 'acid' },
  { text: 'отклик', highlight: 'acid' },
  { text: '—' },
  { text: 'получает' },
  { text: 'характер,', highlight: 'vermilion' },
  { text: 'удерживает' },
  { text: 'внимание' },
  { text: 'и' },
  { text: 'запоминается', highlight: 'acid' },
  { text: 'с' },
  { text: 'первой' },
  { text: 'секунды.' },
];

const METRICS = [
  {
    id: 'time',
    target: 3.8,
    decimals: 1,
    suffix: 'x',
    label: 'выше среднее время на сайте',
    chord: 0,
  },
  {
    id: 'scenarios',
    target: 42,
    decimals: 0,
    suffix: '+',
    label: 'запущенных интерактивных сценариев',
    chord: 2,
  },
  {
    id: 'response',
    target: 0.9,
    decimals: 1,
    suffix: 's',
    label: 'целевое время первого отклика интерфейса',
    chord: 4,
  },
] as const;

const MARQUEE_TOP = 'КИНЕТИКА / СЦЕНАРИИ / ШУМ / НЕСТАНДАРТ / ';
const MARQUEE_BOTTOM = 'ВОВЛЕЧЕНИЕ / ХАРАКТЕР / ПРЕМИУМ / ДРАЙВ / ';

function ManifestoWord({
  token,
  index,
  total,
  progress,
}: {
  token: ManifestoToken;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = (index / total) * 0.78;
  const end = Math.min(1, start + 0.14);
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  const markerScale = useTransform(progress, [start + 0.03, end + 0.04], [0, 1]);

  if (token.highlight) {
    const markerColor = token.highlight === 'vermilion' ? '#FF3B1F' : '#D4FF00';
    return (
      <span className="relative inline-block mr-[0.26em] whitespace-nowrap">
        <motion.span
          aria-hidden="true"
          style={{ scaleX: markerScale, backgroundColor: markerColor }}
          className="absolute inset-x-[-0.06em] bottom-[0.06em] h-[0.24em] origin-left z-0"
        />
        <motion.span style={{ opacity }} className="relative z-10 text-[#0A0A0D]">
          {token.text}
        </motion.span>
      </span>
    );
  }

  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em] text-[#0A0A0D]">
      {token.text}
    </motion.span>
  );
}

function AnimatedMetricCell({
  target,
  decimals,
  suffix,
  label,
  chord,
  index,
}: {
  target: number;
  decimals: number;
  suffix: string;
  label: string;
  chord: number;
  index: number;
}) {
  const cellRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cellRef, { once: true, amount: 0.45 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1050;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(target * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <motion.div
      ref={cellRef}
      data-cursor="ИГРАТЬ"
      data-xray-box
      onMouseEnter={() => soundEngine.playHover()}
      onClick={() => soundEngine.playChord(chord)}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group p-6 sm:p-8 lg:p-10 bg-transparent hover:bg-[#0A0A0D] hover:text-[#F2F1EC] transition-colors duration-250 cursor-pointer flex flex-col justify-between min-h-[190px] sm:min-h-[220px]"
    >
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em] uppercase opacity-45 group-hover:text-[#D4FF00] group-hover:opacity-100 tabular transition-colors">
        <span>0{index + 1}</span>
        <span>МЕТРИКА</span>
      </div>

      <div className="mt-8 space-y-2.5">
        <p className="font-display font-black text-5xl sm:text-6xl lg:text-7xl tracking-[-0.05em] leading-none tabular group-hover:text-[#D4FF00] transition-colors">
          {formatted}
          <span className="text-[0.65em] ml-0.5">{suffix}</span>
        </p>
        <p className="text-sm sm:text-base opacity-70 group-hover:opacity-85 leading-snug max-w-[26ch]">
          {label}
        </p>
      </div>
    </motion.div>
  );
}

function VelocityMarqueeRow({
  text,
  direction,
  velocityValue,
  variant,
}: {
  text: string;
  direction: 1 | -1;
  velocityValue: MotionValue<number>;
  variant: 'solid' | 'outline';
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rowRef, { amount: 0 });
  const xPercent = useMotionValue(direction === -1 ? 0 : -50);
  const smoothSkew = useSpring(
    useTransform(velocityValue, (v) => clampVelocitySkew(v * direction, 12)),
    { stiffness: 220, damping: 28, mass: 0.4 }
  );

  useAnimationFrame((_, delta) => {
    if (!inView) return;
    const dt = Math.min(delta, 50) * 0.001;
    const multiplier = computeMarqueeSpeedMultiplier(velocityValue.get());
    const baseSpeed = 4.2; // % of half-track per second
    let next = xPercent.get() + direction * baseSpeed * multiplier * dt;
    if (next <= -50) next += 50;
    if (next >= 0) next -= 50;
    xPercent.set(next);
  });

  const xTransform = useTransform(xPercent, (val) => `${val}%`);
  const repeated = `${text}${text}${text}${text}`;

  return (
    <div ref={rowRef} className="overflow-hidden whitespace-nowrap select-none py-1">
      <motion.div
        style={{ x: xTransform, skewX: smoothSkew }}
        className="inline-flex will-change-transform"
      >
        <span
          className={`font-display font-black uppercase text-[clamp(2.4rem,6.6vw,5.8rem)] leading-none tracking-[-0.03em] pr-6 ${
            variant === 'outline' ? 'text-[#EBEAE6]' : 'text-[#0A0A0D]'
          }`}
          style={
            variant === 'outline'
              ? {
                  WebkitTextStroke: '3px rgba(10, 10, 13, 0.78)',
                  paintOrder: 'stroke fill',
                }
              : undefined
          }
        >
          {repeated}
        </span>
      </motion.div>
    </div>
  );
}

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const statementRef = useRef<HTMLDivElement | null>(null);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  // Curtain polarity shift as manifesto enters viewport from dark void -> warm paper
  const { scrollYProgress: entryProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 0.35'],
  });
  const clipInsetTop = useTransform(entryProgress, [0, 1], [14, 0]);
  const clipPath = useTransform(clipInsetTop, (pct) => `inset(${pct}% 0% 0% 0%)`);

  // Word-by-word illumination tied directly to scrolling through the manifesto statement
  const { scrollYProgress: textProgress } = useScroll({
    target: statementRef,
    offset: ['start 0.88', 'end 0.52'],
  });

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      data-section-polarity="paper"
      className="relative bg-[#070709] overflow-x-clip"
    >
      {/* Dramatic paper curtain rising over obsidian void */}
      <motion.div
        style={{ clipPath }}
        className="relative bg-[#EBEAE6] text-[#0A0A0D] pt-24 pb-20 md:pt-32 md:pb-28 will-change-transform"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          {/* Editorial top kicker */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#0A0A0D]/14 font-mono text-[11px] tracking-[0.16em] uppercase text-[#0A0A0D]/55 tabular">
            <span>02 · Манифест</span>
            <span>Смена полярности · Бумага</span>
          </div>

          {/* Word-by-word illuminated manifesto */}
          <div ref={statementRef} className="py-16 md:py-24 max-w-[1280px]" data-xray-box>
            <h2
              className="font-display font-bold leading-[1.16] tracking-[-0.03em] text-balance"
              style={{ fontSize: 'clamp(1.7rem, 4.3vw, 4.2rem)' }}
            >
              {MANIFESTO_TOKENS.map((token, idx) => (
                <ManifestoWord
                  key={`${token.text}-${idx}`}
                  token={token}
                  index={idx}
                  total={MANIFESTO_TOKENS.length}
                  progress={textProgress}
                />
              ))}
            </h2>
          </div>
        </div>

        {/* Full-bleed Velocity Marquee Ribbons */}
        <div
          aria-hidden="true"
          className="my-4 md:my-8 py-6 md:py-8 border-y border-[#0A0A0D]/14 space-y-2 md:space-y-3 overflow-hidden"
        >
          <VelocityMarqueeRow
            text={MARQUEE_TOP}
            direction={-1}
            velocityValue={scrollVelocity}
            variant="solid"
          />
          <VelocityMarqueeRow
            text={MARQUEE_BOTTOM}
            direction={1}
            velocityValue={scrollVelocity}
            variant="outline"
          />
        </div>

        {/* Three live animated metrics in hairline editorial grid */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-12 md:pt-16">
          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#0A0A0D]/16 divide-y md:divide-y-0 md:divide-x divide-[#0A0A0D]/16">
            {METRICS.map((metric, idx) => (
              <AnimatedMetricCell
                key={metric.id}
                index={idx}
                target={metric.target}
                decimals={metric.decimals}
                suffix={metric.suffix}
                label={metric.label}
                chord={metric.chord}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
