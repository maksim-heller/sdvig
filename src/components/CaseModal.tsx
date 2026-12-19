import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles, X } from 'lucide-react';
import { CASE_STUDIES, type CaseId, type CaseStudy } from '../data/cases';
import { useExperience } from '../context/ExperienceContext';
import { getNextCaseIndex } from '../lib/archiveMath';
import { soundEngine } from '../lib/soundEngine';
import { CaseArtwork } from './CaseArtwork';
import { EasingCurveSvg } from './EasingCurveSvg';

interface CaseModalProps {
  caseItem: CaseStudy | null;
  onClose: () => void;
  onSelectCase: (id: CaseId) => void;
}

export function CaseModal({ caseItem, onClose, onSelectCase }: CaseModalProps) {
  const { xrayMode, openLead } = useExperience();
  const [posterMode, setPosterMode] = useState<'final' | 'wireframe'>('final');

  // Sync initial viewer mode with global X-Ray state when opening a case
  useEffect(() => {
    if (caseItem) {
      setPosterMode(xrayMode ? 'wireframe' : 'final');
    }
  }, [caseItem?.id, xrayMode]);

  // Body scroll lock + Escape / Arrow keyboard navigation
  useEffect(() => {
    if (!caseItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const currentIndex = CASE_STUDIES.findIndex((c) => c.id === caseItem.id);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && currentIndex >= 0) {
        const next = CASE_STUDIES[getNextCaseIndex(currentIndex, CASE_STUDIES.length, 1)];
        soundEngine.playSwitch();
        onSelectCase(next.id);
      } else if (e.key === 'ArrowLeft' && currentIndex >= 0) {
        const prev = CASE_STUDIES[getNextCaseIndex(currentIndex, CASE_STUDIES.length, -1)];
        soundEngine.playSwitch();
        onSelectCase(prev.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [caseItem, onClose, onSelectCase]);

  const currentIdx = caseItem ? CASE_STUDIES.findIndex((c) => c.id === caseItem.id) : -1;
  const prevCase =
    currentIdx >= 0
      ? CASE_STUDIES[getNextCaseIndex(currentIdx, CASE_STUDIES.length, -1)]
      : null;
  const nextCase =
    currentIdx >= 0
      ? CASE_STUDIES[getNextCaseIndex(currentIdx, CASE_STUDIES.length, 1)]
      : null;

  const handleRequestSimilar = () => {
    if (!caseItem) return;
    const presetType = caseItem.leadType;
    onClose();
    window.setTimeout(() => {
      openLead({ type: presetType });
    }, 120);
  };

  return (
    <AnimatePresence>
      {caseItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Разбор кейса ${caseItem.title}`}
          className="fixed inset-0 z-[85] flex items-stretch justify-center"
        >
          {/* Dim backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#050507]/88"
          />

          {/* Fullscreen case sheet */}
          <motion.div
            key="case-sheet"
            initial={{ y: '6%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '5%', opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full flex-col bg-[#070709] text-[#F2F1EC] overflow-hidden"
          >
            {/* Sticky top bar inside modal */}
            <div className="flex items-center justify-between gap-4 border-b border-white/12 px-4 sm:px-6 lg:px-10 py-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0 font-mono text-[11px] uppercase tracking-[0.14em] tabular">
                <span style={{ color: caseItem.accent }}>{caseItem.index} / 04</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="truncate text-[#F2F1EC]/70">{caseItem.category}</span>
              </div>

              <button
                type="button"
                aria-label="Закрыть разбор кейса"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                }}
                className="inline-flex items-center gap-2 border border-white/20 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F1EC] hover:border-[#D4FF00] hover:text-[#D4FF00] transition-colors cursor-pointer shrink-0"
              >
                <span className="hidden sm:inline">Закрыть</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable case content */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 lg:min-h-full">
                {/* Left showcase poster stage */}
                <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-white/12 p-4 sm:p-6 lg:p-10 gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Режим отображения постера"
                      className="inline-flex items-center border border-white/16 bg-[#0E0E13] p-1"
                    >
                      {(
                        [
                          { id: 'final', label: 'Финал' },
                          { id: 'wireframe', label: 'Схема' },
                        ] as const
                      ).map((tab) => {
                        const active = posterMode === tab.id;
                        return (
                          <button
                            key={tab.id}
                            role="tab"
                            type="button"
                            aria-selected={active}
                            onClick={() => {
                              setPosterMode(tab.id);
                              if (tab.id === 'wireframe') soundEngine.playScan();
                              else soundEngine.playSwitch();
                            }}
                            className={`relative px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
                              active ? 'text-[#0A0A0D]' : 'text-[#F2F1EC]/70 hover:text-[#F2F1EC]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="modal-poster-tab"
                                className="absolute inset-0"
                                style={{ backgroundColor: caseItem.accent }}
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1EC]/50 tabular">
                      {caseItem.clientCity} · {caseItem.year}
                    </span>
                  </div>

                  {/* Enlarged interactive artwork frame */}
                  <div
                    className="relative w-full aspect-[16/11] overflow-hidden border transition-colors duration-200"
                    style={{
                      borderColor:
                        posterMode === 'wireframe' ? caseItem.accent : 'rgba(242,241,236,0.14)',
                    }}
                  >
                    <CaseArtwork caseItem={caseItem} mode={posterMode} />

                    {posterMode === 'wireframe' && (
                      <div
                        className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-4 border border-dashed bg-[#070709]/88 px-4 py-3"
                        style={{ borderColor: caseItem.accent }}
                      >
                        <div className="space-y-1">
                          <p
                            className="font-mono text-[10px] uppercase tracking-[0.14em]"
                            style={{ color: caseItem.accent }}
                          >
                            {caseItem.easingLabel} · FPS: {caseItem.fpsTarget}
                          </p>
                          <p className="font-mono text-[11px] text-[#F2F1EC]/85 tabular">
                            {caseItem.easingCurve}
                          </p>
                        </div>
                        <EasingCurveSvg
                          curve={caseItem.easingCurve}
                          accent={caseItem.accent}
                          width={118}
                          height={50}
                        />
                      </div>
                    )}
                  </div>

                  {/* Wireframe engineering notes strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {caseItem.wireframeNotes.map((note, idx) => (
                      <div
                        key={note}
                        className="flex items-start gap-2.5 border-t border-white/10 pt-3 font-mono text-[11px] leading-snug text-[#F2F1EC]/72"
                      >
                        <span className="tabular shrink-0" style={{ color: caseItem.accent }}>
                          0{idx + 1}
                        </span>
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right editorial breakdown column */}
                <div className="lg:col-span-5 flex flex-col justify-between p-4 sm:p-6 lg:p-10 gap-8">
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <h2 className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] leading-[1.02] text-[#F2F1EC]">
                        {caseItem.title}
                      </h2>
                      <p
                        className="text-base sm:text-lg font-medium leading-snug"
                        style={{ color: caseItem.accent }}
                      >
                        {caseItem.tagline}
                      </p>
                      <p className="text-sm sm:text-base leading-relaxed text-[#F2F1EC]/75">
                        {caseItem.summary}
                      </p>
                    </div>

                    {/* Key metrics in ₽ / % / sec */}
                    <div className="flex flex-wrap gap-x-8 gap-y-4 border-y border-white/12 py-5">
                      {caseItem.metrics.map((metric) => (
                        <div key={metric.label} className="space-y-1 min-w-[130px] flex-1">
                          <p
                            className="font-display font-black text-xl sm:text-2xl leading-tight tracking-[-0.03em] tabular whitespace-nowrap"
                            style={{ color: caseItem.accent }}
                          >
                            {metric.value}
                          </p>
                          <p className="text-xs leading-snug text-[#F2F1EC]/65 max-w-[24ch]">
                            {metric.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Story blocks */}
                    <div className="space-y-6">
                      <div className="space-y-1.5">
                        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1EC]/50">
                          Задача
                        </h3>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-[#F2F1EC]/85">
                          {caseItem.challenge}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1EC]/50">
                          Решение
                        </h3>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-[#F2F1EC]/85">
                          {caseItem.solution}
                        </p>
                      </div>

                      <div
                        className="border p-4 sm:p-5 space-y-2"
                        style={{
                          borderColor: `${caseItem.accent}55`,
                          backgroundColor: `${caseItem.accent}0D`,
                        }}
                      >
                        <div
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em]"
                          style={{ color: caseItem.accent }}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Секретная вау-фишка</span>
                        </div>
                        <p className="text-sm sm:text-[15px] leading-relaxed text-[#F2F1EC]/90">
                          {caseItem.wowFeature}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1EC]/50">
                          Технологический стек
                        </h3>
                        <p className="font-mono text-xs leading-relaxed text-[#F2F1EC]/80">
                          {caseItem.stack.join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom action + prev / next navigation bar (CTA always visible without scrolling) */}
            {prevCase && nextCase && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/12 px-4 sm:px-6 lg:px-10 py-3 shrink-0 bg-[#070709]">
                <div className="flex items-center justify-between gap-4 sm:order-1 sm:flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSwitch();
                      onSelectCase(prevCase.id);
                    }}
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F1EC]/75 hover:text-[#D4FF00] transition-colors cursor-pointer min-w-0"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span className="hidden xl:inline shrink-0">Предыдущий:</span>
                    <span className="truncate text-[#F2F1EC]">{prevCase.title}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSwitch();
                      onSelectCase(nextCase.id);
                    }}
                    className="sm:hidden inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F1EC]/75 hover:text-[#D4FF00] transition-colors cursor-pointer min-w-0"
                  >
                    <span className="truncate text-[#F2F1EC]">{nextCase.title}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="modal-request-cta"
                  onClick={handleRequestSimilar}
                  className="sm:order-2 inline-flex items-center justify-center gap-2 px-6 py-3 font-display font-bold text-[11px] uppercase tracking-[0.06em] text-[#0A0A0D] transition-opacity hover:opacity-92 cursor-pointer whitespace-nowrap shrink-0"
                  style={{ backgroundColor: caseItem.accent }}
                >
                  <span>Хочу такой же уровень</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <div className="hidden sm:flex sm:order-3 sm:flex-1 sm:justify-end min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSwitch();
                      onSelectCase(nextCase.id);
                    }}
                    className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F1EC]/75 hover:text-[#D4FF00] transition-colors cursor-pointer min-w-0"
                  >
                    <span className="hidden xl:inline shrink-0">Следующий:</span>
                    <span className="truncate text-[#F2F1EC]">{nextCase.title}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
