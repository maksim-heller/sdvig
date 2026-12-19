import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import {
  BOOT_DURATION_MS,
  buildSvgPolylinePath,
  computeBootProgress,
  computeOscilloscopePoints,
} from '../lib/experienceLogic';

interface BootGateProps {
  onEnter: (withSound: boolean) => void;
  onComplete: () => void;
}

const SPLIT_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];
const WAVE_WIDTH = 960;
const WAVE_HEIGHT = 128;

export function BootGate({ onEnter, onComplete }: BootGateProps) {
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);
  const [phase, setPhase] = useState(0);
  const completedRef = useRef(false);
  const startedExitRef = useRef(false);

  // Calibrate oscilloscope from 00 -> 100 in max 1.45s
  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = computeBootProgress(elapsed, BOOT_DURATION_MS);
      setProgress(pct);
      setPhase(elapsed * 0.011);

      if (elapsed < BOOT_DURATION_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        setIsReady(true);
        // Keep a subtle living idle hum on the waveform while waiting for entry
        const idleTick = (t: number) => {
          setPhase((t - start) * 0.004);
          rafId = requestAnimationFrame(idleTick);
        };
        rafId = requestAnimationFrame(idleTick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const triggerExit = useCallback(
    (withSound: boolean) => {
      if (startedExitRef.current) return;
      startedExitRef.current = true;
      onEnter(withSound);
      setIsSplitting(true);
    },
    [onEnter]
  );

  // Allow skipping via Enter or Space (or completing early if already ready)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (startedExitRef.current) return;
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        triggerExit(e.key === 'Enter');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerExit]);

  const points = computeOscilloscopePoints(progress, phase, WAVE_WIDTH, WAVE_HEIGHT, 108);
  const wavePath = buildSvgPolylinePath(points);
  const lastPoint = points[points.length - 1] ?? { x: 0, y: WAVE_HEIGHT / 2 };
  const paddedProgress = String(progress).padStart(2, '0');
  const freqDisplay = isReady ? '60.0' : (48 + progress * 0.12).toFixed(1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Экран калибровки студии СДВИГ"
      data-testid="boot-gate"
      data-ready={isReady ? 'true' : 'false'}
      onClick={(e) => {
        if (isReady && e.target === e.currentTarget) {
          triggerExit(false);
        }
      }}
      className="fixed inset-0 z-[100] flex flex-col overflow-hidden select-none"
    >
      {/* Top Shutter */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '-100%' : '0%' }}
        transition={{ duration: 0.72, ease: SPLIT_EASE }}
        className="relative flex-1 bg-[#070709] border-b border-white/12 flex flex-col justify-between p-6 md:p-10"
        onAnimationComplete={() => {
          if (isSplitting && !completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }}
      >
        {/* Top telemetry row */}
        <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] uppercase text-[#F2F1EC]/65 tabular">
          <div className="flex items-center gap-6">
            <span>СДВИГ // ЛАБ</span>
            <span className="hidden sm:inline text-[#F2F1EC]/40">•</span>
            <span className="hidden sm:inline">FREQ: {freqDisplay} Hz</span>
          </div>
          <div className="flex items-center gap-6">
            <span>PHASE: 04 // МСК</span>
            <span className={isReady ? 'text-[#D4FF00]' : 'text-[#F2F1EC]/50'}>
              {isReady ? 'CHASSIS: READY' : 'CHASSIS: SYNC'}
            </span>
          </div>
        </div>

        {/* Center-top large counter + wordmark */}
        <div
          className="flex items-end justify-between gap-6 mt-auto pb-4 md:pb-6"
          onClick={() => {
            if (isReady) triggerExit(false);
          }}
        >
          <div className="space-y-2">
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#F2F1EC]/45">
              Калибровка кинетического тракта
            </p>
            <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl tracking-[-0.04em] text-[#F2F1EC] leading-none">
              СДВИГ
            </h1>
          </div>

          <div className="font-display font-black tabular leading-none text-right inline-flex items-start">
            <span
              className="text-5xl sm:text-7xl md:text-[7.5rem] tracking-[-0.06em]"
              style={{ color: isReady ? '#D4FF00' : '#F2F1EC' }}
            >
              {paddedProgress}
            </span>
            <span className="font-mono text-xs sm:text-sm text-[#F2F1EC]/45 ml-1.5 mt-2 sm:mt-3">%</span>
          </div>
        </div>
      </motion.div>

      {/* Razor-sharp Oscilloscope Seam */}
      <motion.div
        animate={{ opacity: isSplitting ? 0 : 1, scaleX: isSplitting ? 1.08 : 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-20 flex items-center"
      >
        <div className="relative w-full h-32">
          {/* Baseline hairline */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-px h-px bg-[#F2F1EC]/14" />
          <svg
            viewBox={`0 0 ${WAVE_WIDTH} ${WAVE_HEIGHT}`}
            preserveAspectRatio="none"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d={wavePath}
              fill="none"
              stroke={isReady ? '#D4FF00' : '#F2F1EC'}
              strokeWidth={isReady ? 2.4 : 1.75}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle
              cx={lastPoint.x}
              cy={lastPoint.y}
              r={isReady ? 5 : 4}
              fill="#D4FF00"
            />
          </svg>
        </div>
      </motion.div>

      {/* Bottom Shutter */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '100%' : '0%' }}
        transition={{ duration: 0.72, ease: SPLIT_EASE }}
        className="relative flex-1 bg-[#070709] border-t border-white/12 flex flex-col justify-between p-6 md:p-10"
      >
        {/* Entry Actions appear right under the razor seam once calibrated */}
        <div className="pt-10 md:pt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="max-w-md space-y-1.5">
            <p className="text-sm sm:text-base text-[#F2F1EC]/85 leading-relaxed">
              Москва, Бумажный проезд, 14с2. Интерфейсы с физикой, звуком и характером.
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1EC]/42">
              Enter — со звуком · Space или клик — тихий вход
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: isReady ? 1 : 0.25, y: isReady ? 0 : 8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              data-cursor="СДВИГ"
              onClick={() => triggerExit(true)}
              className="group inline-flex items-center gap-2.5 bg-[#D4FF00] text-[#0A0A0D] font-display font-bold text-xs sm:text-sm tracking-[0.04em] uppercase px-6 py-3.5 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 transition-transform group-hover:rotate-[-8deg]" />
              <span>Войти со звуком</span>
            </button>

            <button
              type="button"
              data-cursor="СМОТРЕТЬ"
              onClick={() => triggerExit(false)}
              className="inline-flex items-center gap-2 text-[#F2F1EC]/75 hover:text-[#F2F1EC] font-mono text-xs tracking-[0.12em] uppercase px-3 py-3 border-b border-transparent hover:border-[#F2F1EC]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Тихий режим</span>
            </button>
          </motion.div>
        </div>

        {/* Bottom quiet bar */}
        <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.12em] uppercase text-[#F2F1EC]/40 tabular">
          <span>55.7924° N, 37.5838° E</span>
          <button
            type="button"
            onClick={() => triggerExit(false)}
            className="hover:text-[#D4FF00] transition-colors cursor-pointer"
          >
            Пропустить →
          </button>
        </div>
      </motion.div>
    </div>
  );
}
