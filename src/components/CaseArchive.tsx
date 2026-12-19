import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, ScanLine } from 'lucide-react';
import { CASE_STUDIES, type CaseId, type CaseStudy } from '../data/cases';
import { useExperience } from '../context/ExperienceContext';
import {
  computeActiveCaseIndex,
  computeHorizontalTrackShift,
  computeTiltAngles,
  formatCaseCounter,
} from '../lib/archiveMath';
import { soundEngine } from '../lib/soundEngine';
import { CaseArtwork } from './CaseArtwork';
import { EasingCurveSvg } from './EasingCurveSvg';

interface CaseArchiveProps {
  onSelectCase: (id: CaseId) => void;
}

function CaseWireframeContent({ item }: { item: CaseStudy }) {
  return (
    <div className="relative h-full w-full bg-[#070709]">
      <CaseArtwork caseItem={item} mode="wireframe" />

      {/* Wireframe engineering HUD */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
        {/* Top dashed spec strip */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 pr-24 pb-3 border-b border-dashed font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] tabular"
          style={{ borderColor: `${item.accent}80`, color: item.accent }}
        >
          <span>{item.index} · WIREFRAME</span>
          <span>FPS: {item.fpsTarget}</span>
        </div>

        {/* Center wireframe callout box */}
        <div className="my-auto flex flex-col gap-3 max-w-[85%]">
          <div
            className="border border-dashed bg-[#070709]/82 p-3 sm:p-4 backdrop-blur-none"
            style={{ borderColor: `${item.accent}99` }}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/65 mb-2">
              {item.easingLabel}
            </p>
            <ul className="space-y-1.5 font-mono text-[11px] leading-snug text-[#F2F1EC]/90">
              {item.wireframeNotes.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <span style={{ color: item.accent }} aria-hidden="true">
                    +
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom curve graph */}
        <div
          className="flex items-end justify-between gap-4 border border-dashed bg-[#070709]/88 px-3.5 py-2.5"
          style={{ borderColor: `${item.accent}85` }}
        >
          <div className="min-w-0 space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F1EC]/55">
              Easing Function
            </p>
            <p
              className="font-mono text-[10px] sm:text-[11px] truncate tabular"
              style={{ color: item.accent }}
            >
              {item.easingCurve}
            </p>
          </div>
          <EasingCurveSvg
            curve={item.easingCurve}
            accent={item.accent}
            width={108}
            height={48}
            className="shrink-0"
          />
        </div>
      </div>
    </div>
  );
}

function CaseCard({
  item,
  globalXray,
  onSelect,
  variant,
}: {
  item: CaseStudy;
  globalXray: boolean;
  onSelect: (id: CaseId) => void;
  variant: 'desktop' | 'mobile';
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [localXray, setLocalXray] = useState(false);
  const [lensHovered, setLensHovered] = useState(false);

  const rotateXTarget = useMotionValue(0);
  const rotateYTarget = useMotionValue(0);
  const rotateX = useSpring(rotateXTarget, { stiffness: 280, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rotateYTarget, { stiffness: 280, damping: 24, mass: 0.5 });

  const fullXray = globalXray || localXray;
  const isDesktop = variant === 'desktop';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDesktop || e.pointerType !== 'mouse') return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const relX = px / Math.max(1, rect.width);
    const relY = py / Math.max(1, rect.height);

    const { rotateX: rx, rotateY: ry } = computeTiltAngles(relX, relY, 5);
    rotateXTarget.set(rx);
    rotateYTarget.set(ry);

    if (lensRef.current && !fullXray) {
      lensRef.current.style.clipPath = `circle(120px at ${px.toFixed(1)}px ${py.toFixed(1)}px)`;
    }
    if (ringRef.current && !fullXray) {
      ringRef.current.style.transform = `translate3d(${(px - 120).toFixed(1)}px, ${(py - 120).toFixed(1)}px, 0)`;
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    soundEngine.playHover();
    if (!isDesktop || e.pointerType !== 'mouse') return;
    setLensHovered(true);
  };

  const handlePointerLeave = () => {
    setLensHovered(false);
    rotateXTarget.set(0);
    rotateYTarget.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      data-case-card={item.id}
      data-xray-card={fullXray ? 'true' : 'false'}
      data-xray-box
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={
        isDesktop
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1100,
              borderColor: fullXray ? item.accent : 'rgba(242, 241, 236, 0.14)',
            }
          : {
              borderColor: fullXray ? item.accent : 'rgba(242, 241, 236, 0.14)',
            }
      }
      className={`group relative overflow-hidden border bg-[#0B0B0F] transition-colors duration-200 ${
        isDesktop
          ? 'w-[clamp(520px,48vw,740px)] h-[min(64svh,560px)] shrink-0'
          : 'w-[86vw] max-w-[430px] h-[470px] sm:h-[520px] shrink-0 snap-center'
      }`}
    >
      {/* Main clickable card surface */}
      <button
        type="button"
        data-cursor="ОТКРЫТЬ"
        onClick={() => {
          soundEngine.playClick();
          onSelect(item.id);
        }}
        aria-label={`Открыть разбор кейса ${item.title}`}
        className="relative block h-full w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4FF00]"
      >
        {/* Base glossy final artwork layer */}
        <div
          className={`absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isDesktop ? 'group-hover:scale-[1.03]' : ''
          }`}
        >
          <CaseArtwork caseItem={item} mode="final" />
        </div>

        {/* Contrast scrim for crisp foreground typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/45 to-[#070709]/22"
        />

        {/* Editorial content overlay (final mode) */}
        <div
          className={`relative z-10 flex h-full flex-col justify-between p-5 sm:p-7 transition-opacity duration-200 ${
            fullXray ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* Top quiet metadata */}
          <div className="flex items-center gap-2.5 pr-24 font-mono text-[11px] tracking-[0.14em] uppercase text-[#F2F1EC]/75 tabular">
            <span style={{ color: item.accent }}>{item.index}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span>{item.year}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="truncate">{item.clientCity}</span>
          </div>

          {/* Bottom typographic lockup + primary metric */}
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F1EC]/65">
                {item.category}
              </p>
              <h3
                className="font-display font-black tracking-[-0.04em] leading-[0.98] text-[#F2F1EC]"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.85rem)' }}
              >
                {item.title}
              </h3>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#F2F1EC]/78 max-w-[44ch]">
                {item.tagline}
              </p>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-white/14">
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1.5">
                {item.metrics.slice(0, 2).map((metric) => (
                  <div key={metric.label} className="space-y-0.5">
                    <p
                      className="font-display font-bold text-lg sm:text-xl leading-none tracking-[-0.03em] tabular"
                      style={{ color: item.accent }}
                    >
                      {metric.value}
                    </p>
                    <p className="font-mono text-[10px] text-[#F2F1EC]/58 leading-tight">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F1EC] group-hover:text-[#D4FF00] transition-colors shrink-0">
                <span>Разбор</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </div>

        {/* Wireframe / X-Ray layer — full reveal OR 120px cursor lens */}
        <div
          ref={lensRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-200 ${
            fullXray ? 'opacity-100' : lensHovered && isDesktop ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            clipPath: fullXray ? 'none' : 'circle(0px at 50% 50%)',
          }}
        >
          <CaseWireframeContent item={item} />
        </div>

        {/* Circular lens crosshair ring (desktop hover when full X-Ray is off) */}
        {isDesktop && !fullXray && (
          <div
            ref={ringRef}
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-0 z-25 w-[240px] h-[240px] rounded-full border transition-opacity duration-150 ${
              lensHovered ? 'opacity-90' : 'opacity-0'
            }`}
            style={{
              borderColor: item.accent,
              boxShadow: `0 0 0 1px ${item.accent}22`,
            }}
          >
            <span
              className="absolute top-2.5 left-1/2 -translate-x-1/2 bg-[#070709]/85 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]"
              style={{ color: item.accent }}
            >
              СХЕМА
            </span>
          </div>
        )}
      </button>

      {/* Sibling local X-Ray loupe toggle (prevents nested buttons) */}
      <button
        type="button"
        aria-pressed={localXray}
        aria-label={
          localXray
            ? `Выключить рентген карточки ${item.title}`
            : `Включить рентген карточки ${item.title}`
        }
        onClick={(e) => {
          e.stopPropagation();
          setLocalXray((prev) => {
            const next = !prev;
            if (next) soundEngine.playScan();
            else soundEngine.playClick();
            return next;
          });
        }}
        className={`absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 px-2.5 py-1.5 border font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          fullXray
            ? 'bg-[#070709]/92 text-[#F2F1EC]'
            : 'bg-[#070709]/76 text-[#F2F1EC]/80 border-white/22 hover:border-[#D4FF00] hover:text-[#D4FF00]'
        }`}
        style={fullXray ? { borderColor: item.accent, color: item.accent } : undefined}
      >
        <ScanLine className="w-3.5 h-3.5" />
        <span>Лупа</span>
      </button>
    </motion.div>
  );
}

export function CaseArchive({ onSelectCase }: CaseArchiveProps) {
  const { xrayMode, toggleXray } = useExperience();

  const desktopSectionRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const mobileRailRef = useRef<HTMLDivElement | null>(null);

  const [maxShift, setMaxShift] = useState(0);
  const [desktopIndex, setDesktopIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);

  // Measure horizontal track overflow dynamically so card 4 lands cleanly on any desktop width
  useEffect(() => {
    const viewEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!viewEl || !trackEl) return;

    const updateBounds = () => {
      const shift = Math.max(0, trackEl.scrollWidth - viewEl.clientWidth);
      setMaxShift(shift);
    };

    updateBounds();
    const ro = new ResizeObserver(updateBounds);
    ro.observe(viewEl);
    ro.observe(trackEl);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: desktopSectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.3,
  });

  const trackX = useTransform(smoothProgress, (p) => computeHorizontalTrackShift(p, maxShift));

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nextIdx = computeActiveCaseIndex(latest, CASE_STUDIES.length);
    setDesktopIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const handleMobileScroll = () => {
    const el = mobileRailRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const ratio = el.scrollLeft / maxScroll;
    const nextIdx = computeActiveCaseIndex(ratio, CASE_STUDIES.length);
    setMobileIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  };

  return (
    <section
      id="archive"
      data-section-polarity="void"
      aria-label="Рентген-архив кейсов"
      className="relative bg-[#070709] text-[#F2F1EC] border-t border-white/10"
    >
      {/* Desktop Sticky Horizontal Scroll Experience */}
      <div ref={desktopSectionRef} className="relative hidden lg:block h-[340vh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-between pt-[102px] pb-11">
          {/* Compact archive header bar */}
          <div className="relative z-20 mx-auto w-full max-w-[1440px] pl-10 pr-20">
            <div className="flex items-end justify-between gap-6 pb-4 border-b border-white/12">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4FF00] tabular">
                  03 // Рентген-архив
                </p>
                <h2 className="font-display font-black text-3xl xl:text-4xl tracking-[-0.04em] leading-none text-[#F2F1EC]">
                  Избранные запуски
                </h2>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <span
                  data-testid="archive-counter"
                  className="font-mono text-sm tracking-[0.16em] text-[#F2F1EC]/85 tabular whitespace-nowrap"
                >
                  {formatCaseCounter(desktopIndex, CASE_STUDIES.length)}
                </span>

                <button
                  type="button"
                  data-testid="archive-xray-toggle"
                  aria-pressed={xrayMode}
                  onClick={toggleXray}
                  className={`inline-flex items-center gap-2 px-4 py-2 border font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    xrayMode
                      ? 'bg-[#D4FF00] text-[#0A0A0D] border-[#D4FF00]'
                      : 'bg-transparent text-[#F2F1EC] border-white/25 hover:border-[#D4FF00] hover:text-[#D4FF00]'
                  }`}
                >
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>{xrayMode ? 'Выкл рентген' : 'Вкл рентген'}</span>
                </button>
              </div>
            </div>

            {/* Horizontal run progress bar */}
            <div className="relative h-[2px] w-full bg-white/10 overflow-hidden">
              <motion.div
                style={{ scaleX: smoothProgress }}
                className="h-full w-full origin-left bg-[#D4FF00]"
              />
            </div>
          </div>

          {/* Horizontal GPU-translated track with clean right gutter for ScrollTelemetry */}
          <div ref={viewportRef} className="relative w-auto mr-14 xl:mr-16 overflow-hidden py-3">
            <motion.div
              ref={trackRef}
              style={{ x: trackX }}
              className="flex items-center gap-8 xl:gap-10 pl-10 pr-10 w-max will-change-transform"
            >
              {CASE_STUDIES.map((item) => (
                <CaseCard
                  key={item.id}
                  item={item}
                  globalXray={xrayMode}
                  onSelect={onSelectCase}
                  variant="desktop"
                />
              ))}
            </motion.div>
          </div>

          {/* Bottom hint strip */}
          <div className="mx-auto w-full max-w-[1440px] pl-10 pr-20 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1EC]/45 tabular">
            <span>Скролльте вниз — архив движется по горизонтали</span>
            <span>Наведите для рентген-линзы · Клик — полный разбор</span>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Snap Horizontal Swipe (Zero scroll trap) */}
      <div className="lg:hidden py-16 sm:py-20 space-y-8">
        <div className="px-4 sm:px-6 space-y-4">
          <div className="flex items-end justify-between gap-4 pb-4 border-b border-white/12">
            <div className="space-y-1.5 min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4FF00] tabular">
                03 // Рентген-архив
              </p>
              <h2 className="font-display font-black text-2xl sm:text-3xl tracking-[-0.04em] leading-tight text-[#F2F1EC]">
                Избранные запуски
              </h2>
            </div>
            <span className="font-mono text-xs tracking-[0.14em] text-[#F2F1EC]/80 tabular whitespace-nowrap shrink-0">
              {formatCaseCounter(mobileIndex, CASE_STUDIES.length)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F1EC]/50">
              Свайпайте карточки
            </p>
            <button
              type="button"
              aria-pressed={xrayMode}
              onClick={toggleXray}
              className={`inline-flex items-center gap-1.5 px-3 py-2 border font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                xrayMode
                  ? 'bg-[#D4FF00] text-[#0A0A0D] border-[#D4FF00]'
                  : 'bg-transparent text-[#F2F1EC] border-white/25'
              }`}
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span>{xrayMode ? 'Выкл рентген' : 'Вкл рентген'}</span>
            </button>
          </div>
        </div>

        <div
          ref={mobileRailRef}
          onScroll={handleMobileScroll}
          className="flex overflow-x-auto snap-x snap-mandatory gap-4 px-4 sm:px-6 pb-4 overscroll-x-contain"
        >
          {CASE_STUDIES.map((item) => (
            <CaseCard
              key={item.id}
              item={item}
              globalXray={xrayMode}
              onSelect={onSelectCase}
              variant="mobile"
            />
          ))}
        </div>

        {/* Compact mobile progress indicators */}
        <div className="flex items-center justify-center gap-2 px-4">
          {CASE_STUDIES.map((item, idx) => (
            <span
              key={item.id}
              aria-hidden="true"
              className={`h-[2px] transition-all duration-200 ${
                idx === mobileIndex ? 'w-8 bg-[#D4FF00]' : 'w-3 bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
