import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { ArrowLeftRight, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CASE_STUDIES, type CaseId } from '../data/cases';
import { useExperience } from '../context/ExperienceContext';
import { computePentatonicFrequency } from '../lib/experienceLogic';
import {
  clampSplitPercent,
  computeFieldNoteIndex,
  computeKineticGlyphTransform,
  shouldDismissCard,
  type KineticPreset,
} from '../lib/labMath';
import { soundEngine } from '../lib/soundEngine';
import { CaseArtwork } from './CaseArtwork';

const PENTATONIC_LABELS = ['D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6'] as const;

interface LabDeckCard {
  id: string;
  tag: string;
  title: string;
  note: string;
  accent: string;
}

const DECK_CARDS: LabDeckCard[] = [
  {
    id: 'inertia',
    tag: 'ПРИНЦИП 01',
    title: 'Инерция важнее скорости',
    note: 'Ускорение и торможение дают интерфейсу вес. Пользователь верит объекту, который не останавливается мгновенно.',
    accent: '#D4FF00',
  },
  {
    id: 'audio',
    tag: 'ПРИНЦИП 02',
    title: 'Звук короче слова',
    note: 'Микро-щелчок на 25 мс подтверждает нажатие быстрее любой всплывающей подсказки и не утомляет ухо.',
    accent: '#FF3B1F',
  },
  {
    id: 'contrast',
    tag: 'ПРИНЦИП 03',
    title: 'Смена полярности',
    note: 'Переход с глубокого обсидиана на тёплую бумагу перезагружает внимание лучше десятка одинаковых секций.',
    accent: '#00F0FF',
  },
  {
    id: 'craft',
    tag: 'ПРИНЦИП 04',
    title: 'Один фокус на экран',
    note: 'Убираем визуальный шум: одна сильная метафора и безупречная реакция всегда бьют перегруженную витрину.',
    accent: '#C8B6FF',
  },
];

/* -------------------------------------------------------------------------- */
/* LAB 01 — Interactive Acoustic XY Pad                                       */
/* -------------------------------------------------------------------------- */
function AcousticFieldLab() {
  const { soundEnabled, setSoundEnabled } = useExperience();
  const padRef = useRef<HTMLDivElement | null>(null);
  const lastNoteRef = useRef<number>(-1);
  const isDrawingRef = useRef(false);

  const [cursorPos, setCursorPos] = useState({ x: 0.52, y: 0.44 });
  const [activeNote, setActiveNote] = useState<{ idx: number; label: string; freq: number }>({
    idx: 5,
    label: 'D5',
    freq: Math.round(computePentatonicFrequency(5)),
  });
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const rippleCounterRef = useRef(0);

  const triggerAt = (clientX: number, clientY: number, force = false) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
    setCursorPos({ x: nx, y: ny });

    const noteIdx = computeFieldNoteIndex(nx, ny);
    if (!force && noteIdx === lastNoteRef.current) return;
    lastNoteRef.current = noteIdx;

    if (!soundEnabled) {
      setSoundEnabled(true, { unlock: true });
    } else {
      soundEngine.unlock();
    }
    soundEngine.playFieldNote(nx, ny);

    const freq = Math.round(computePentatonicFrequency(noteIdx));
    const label = PENTATONIC_LABELS[noteIdx] ?? 'D4';
    setActiveNote({ idx: noteIdx, label, freq });

    const nextId = ++rippleCounterRef.current;
    setRipples((prev) => [...prev.slice(-4), { id: nextId, x: nx * 100, y: ny * 100 }]);
  };

  return (
    <article
      data-xray-box
      className="flex flex-col justify-between gap-5 border border-white/14 bg-[#0B0B0F] p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4FF00] tabular">
            LAB 01 · Web Audio
          </p>
          <h3 className="font-display font-bold text-lg sm:text-xl tracking-[-0.03em] text-[#F2F1EC]">
            Акустическое поле
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            if (soundEnabled) {
              setSoundEnabled(false);
            } else {
              setSoundEnabled(true, { unlock: true, feedback: true });
            }
          }}
          aria-pressed={soundEnabled}
          className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F1EC]/80 hover:border-[#D4FF00] hover:text-[#D4FF00] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundEnabled ? 'Звук вкл' : 'Тихо'}</span>
        </button>
      </div>

      {/* Interactive XY Synthesizer Pad */}
      <div
        ref={padRef}
        role="application"
        aria-label="Акустическая площадка синтезатора пентатоники"
        data-testid="lab-acoustic-pad"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const rect = padRef.current?.getBoundingClientRect();
            if (rect) {
              triggerAt(rect.left + rect.width * cursorPos.x, rect.top + rect.height * cursorPos.y, true);
            }
          } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const rect = padRef.current?.getBoundingClientRect();
            const nextX = Math.min(1, Math.max(0, cursorPos.x + (e.key === 'ArrowRight' ? 0.14 : -0.14)));
            if (rect) {
              triggerAt(rect.left + rect.width * nextX, rect.top + rect.height * cursorPos.y, true);
            }
          }
        }}
        onPointerDown={(e) => {
          isDrawingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          triggerAt(e.clientX, e.clientY, true);
        }}
        onPointerMove={(e) => {
          if (!isDrawingRef.current) return;
          triggerAt(e.clientX, e.clientY, false);
        }}
        onPointerUp={() => {
          isDrawingRef.current = false;
          lastNoteRef.current = -1;
        }}
        onPointerCancel={() => {
          isDrawingRef.current = false;
          lastNoteRef.current = -1;
        }}
        className="relative h-[240px] sm:h-[264px] w-full border border-white/14 bg-[#070709] overflow-hidden cursor-crosshair touch-none select-none focus-visible:outline-2 focus-visible:outline-[#D4FF00]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(212,255,0,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,255,0,0.08) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      >
        {/* Crosshair guide lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#D4FF00]/35"
          style={{ left: `${cursorPos.x * 100}%` }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 h-px bg-[#D4FF00]/35"
          style={{ top: `${cursorPos.y * 100}%` }}
        />

        {/* Ripples */}
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              aria-hidden="true"
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 3.4, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-[#D4FF00]"
              style={{ left: `${r.x}%`, top: `${r.y}%` }}
            />
          ))}
        </AnimatePresence>

        {/* Active beacon dot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#D4FF00] border-2 border-[#070709]"
          style={{ left: `${cursorPos.x * 100}%`, top: `${cursorPos.y * 100}%` }}
        />

        {/* Axis hints */}
        <span className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F1EC]/42">
          Ниже · Плотнее
        </span>
        <span className="pointer-events-none absolute top-2.5 right-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F1EC]/42">
          Выше · Ярче
        </span>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3.5 font-mono text-xs tabular">
        <span data-testid="lab-acoustic-readout" className="text-[#D4FF00]">
          {activeNote.label} · {activeNote.freq} Гц
        </span>
        <span className="text-[#F2F1EC]/50">Кликните или ведите пальцем</span>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* LAB 02 — Kinetic Typography Generator                                      */
/* -------------------------------------------------------------------------- */
function KineticTypeLab() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef, { margin: '120px' });

  const [word, setWord] = useState('СДВИГ');
  const [mode, setMode] = useState<KineticPreset>('wave');
  const [amplitude, setAmplitude] = useState(18);

  const glyphRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const phaseRef = useRef(0);

  const displayChars = (word.trim() || 'СДВИГ').slice(0, 10).split('');

  useAnimationFrame((_, delta) => {
    if (!inView) return;
    const clampedDelta = Math.min(48, delta);
    phaseRef.current += clampedDelta * 0.0042;
    const phase = phaseRef.current;

    for (let i = 0; i < displayChars.length; i++) {
      const node = glyphRefs.current[i];
      if (!node) continue;
      const t = computeKineticGlyphTransform(i, phase, amplitude, mode);
      node.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) rotate(${t.rotate}deg) scale(${t.scale})`;
    }
  });

  // Reset transforms cleanly when text shrinks
  useEffect(() => {
    glyphRefs.current.length = displayChars.length;
  }, [displayChars.length]);

  const modes: Array<{ id: KineticPreset; label: string }> = [
    { id: 'wave', label: 'Волна' },
    { id: 'spring', label: 'Пружина' },
    { id: 'glitch', label: 'Глитч' },
  ];

  return (
    <article
      data-xray-box
      className="flex flex-col justify-between gap-5 border border-white/14 bg-[#0B0B0F] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF3B1F] tabular">
            LAB 02 · Typography
          </p>
          <h3 className="font-display font-bold text-lg sm:text-xl tracking-[-0.03em] text-[#F2F1EC]">
            Кинетический шрифт
          </h3>
        </div>

        {/* Mode segmented buttons */}
        <div
          role="tablist"
          aria-label="Режим анимации букв"
          className="inline-flex border border-white/16 bg-[#070709] p-0.5"
        >
          {modes.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setMode(m.id);
                  soundEngine.playSwitch();
                }}
                className={`relative px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-[#0A0A0D]' : 'text-[#F2F1EC]/65 hover:text-[#F2F1EC]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="lab-kinetic-mode"
                    className="absolute inset-0 bg-[#FF3B1F]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Animated Glyph Stage */}
      <div
        ref={stageRef}
        data-testid="lab-kinetic-stage"
        data-kinetic-mode={mode}
        className="relative h-[176px] sm:h-[200px] w-full border border-white/14 bg-[#070709] flex items-center justify-center overflow-hidden px-4"
      >
        <div className="flex items-center justify-center flex-nowrap select-none">
          {displayChars.map((ch, idx) => (
            <span
              key={`${idx}-${ch}`}
              ref={(el) => {
                glyphRefs.current[idx] = el;
              }}
              className="inline-block font-display font-black uppercase text-[#F2F1EC] leading-none will-change-transform"
              style={{
                fontSize:
                  displayChars.length <= 6
                    ? 'clamp(2.2rem, 4.2vw, 3.6rem)'
                    : 'clamp(1.6rem, 3vw, 2.5rem)',
                letterSpacing: '-0.02em',
                color: mode === 'glitch' && idx % 3 === 1 ? '#FF3B1F' : idx === 0 && mode === 'wave' ? '#D4FF00' : '#F2F1EC',
              }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>
      </div>

      {/* Input + Amplitude controls */}
      <div className="space-y-3 border-t border-white/10 pt-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-6">
            <label htmlFor="lab-word-input" className="sr-only">
              Слово для кинетической анимации
            </label>
            <input
              id="lab-word-input"
              type="text"
              maxLength={10}
              value={word}
              onChange={(e) => setWord(e.target.value.toUpperCase())}
              placeholder="СДВИГ"
              className="w-full border border-white/20 bg-[#070709] px-3 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#F2F1EC] placeholder:text-[#F2F1EC]/35 focus:border-[#D4FF00] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-6 flex items-center gap-3">
            <label
              htmlFor="lab-amp-slider"
              className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#F2F1EC]/60 whitespace-nowrap"
            >
              Размах
            </label>
            <input
              id="lab-amp-slider"
              type="range"
              min={0}
              max={34}
              value={amplitude}
              onChange={(e) => setAmplitude(Number(e.target.value))}
              className="w-full h-1.5 bg-white/18 appearance-none cursor-pointer accent-[#FF3B1F]"
            />
            <span className="font-mono text-[11px] text-[#F2F1EC]/85 tabular w-8 text-right shrink-0">
              {amplitude}px
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* LAB 03 — Swipeable Physics Card Deck                                       */
/* -------------------------------------------------------------------------- */
function PhysicsCard({
  card,
  isTop,
  stackOffset,
  onDismiss,
}: {
  card: LabDeckCard;
  isTop: boolean;
  stackOffset: number;
  onDismiss: (direction: 'left' | 'right') => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const saveOpacity = useTransform(x, [24, 110], [0, 1]);
  const archiveOpacity = useTransform(x, [-110, -24], [1, 0]);

  return (
    <motion.div
      layout
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : stackOffset * -2.2,
        y: stackOffset * 10,
        scale: 1 - stackOffset * 0.055,
        zIndex: 20 - stackOffset,
        opacity: Math.max(0.35, 1 - stackOffset * 0.22),
      }}
      initial={{ scale: 0.92, opacity: 0, y: 24 }}
      animate={{ scale: 1 - stackOffset * 0.055, opacity: Math.max(0.35, 1 - stackOffset * 0.22), y: stackOffset * 10 }}
      exit={{ x: 0, opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
      drag={isTop ? 'x' : false}
      dragElastic={0.85}
      dragSnapToOrigin
      onDragEnd={(_, info) => {
        if (!isTop) return;
        const dir = shouldDismissCard(info.offset.x, info.velocity.x);
        if (dir) {
          onDismiss(dir);
        }
      }}
      className={`absolute inset-0 border border-white/18 bg-[#121218] p-5 sm:p-6 flex flex-col justify-between select-none ${
        isTop ? 'cursor-grab active:cursor-grabbing touch-pan-y' : 'pointer-events-none'
      }`}
    >
      {/* Dynamic drag feedback labels */}
      {isTop && (
        <>
          <motion.span
            style={{ opacity: saveOpacity }}
            className="pointer-events-none absolute top-4 right-4 font-mono text-[10px] uppercase tracking-[0.14em] px-2 py-1 border border-[#D4FF00] text-[#D4FF00] bg-[#070709]/85"
          >
            В избранное
          </motion.span>
          <motion.span
            style={{ opacity: archiveOpacity }}
            className="pointer-events-none absolute top-4 left-4 font-mono text-[10px] uppercase tracking-[0.14em] px-2 py-1 border border-[#FF3B1F] text-[#FF3B1F] bg-[#070709]/85"
          >
            Пропустить
          </motion.span>
        </>
      )}

      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] tabular">
        <span style={{ color: card.accent }}>{card.tag}</span>
        <span className="text-[#F2F1EC]/40">Тяни ← / →</span>
      </div>

      <div className="space-y-2.5 my-auto pt-4">
        <h4 className="font-display font-bold text-xl sm:text-2xl leading-[1.08] tracking-[-0.03em] text-[#F2F1EC]">
          {card.title}
        </h4>
        <p className="text-sm leading-relaxed text-[#F2F1EC]/72">{card.note}</p>
      </div>

      <div className="h-[2px] w-full bg-white/10">
        <div className="h-full w-1/3" style={{ backgroundColor: card.accent }} />
      </div>
    </motion.div>
  );
}

function PhysicsDeckLab() {
  const [deck, setDeck] = useState<LabDeckCard[]>(DECK_CARDS);
  const [savedCount, setSavedCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);

  const handleDismiss = (dir: 'left' | 'right') => {
    setDeck((prev) => {
      if (prev.length === 0) return prev;
      return prev.slice(1);
    });
    if (dir === 'right') {
      setSavedCount((c) => c + 1);
      soundEngine.playChord(2);
    } else {
      setSkippedCount((c) => c + 1);
      soundEngine.playClick();
    }
  };

  const handleReset = () => {
    setDeck(DECK_CARDS);
    setSavedCount(0);
    setSkippedCount(0);
    soundEngine.playRestore();
  };

  return (
    <article
      data-xray-box
      className="flex flex-col justify-between gap-5 border border-white/14 bg-[#0B0B0F] p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#00F0FF] tabular">
            LAB 03 · Gesture Physics
          </p>
          <h3 className="font-display font-bold text-lg sm:text-xl tracking-[-0.03em] text-[#F2F1EC]">
            Физика карточек
          </h3>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 border border-white/20 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F1EC]/80 hover:border-[#00F0FF] hover:text-[#00F0FF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Сброс</span>
        </button>
      </div>

      {/* Card Stack Container */}
      <div className="relative h-[260px] sm:h-[296px] w-full flex items-center justify-center px-2">
        <div className="relative w-full max-w-[380px] h-[208px] sm:h-[222px]">
          <AnimatePresence>
            {deck.length > 0 ? (
              deck.slice(0, 3).map((card, idx) => (
                <PhysicsCard
                  key={card.id}
                  card={card}
                  isTop={idx === 0}
                  stackOffset={idx}
                  onDismiss={handleDismiss}
                />
              ))
            ) : (
              <motion.div
                key="empty-deck"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-full w-full flex-col items-center justify-center gap-4 border border-dashed border-white/20 bg-[#070709] p-6 text-center"
              >
                <p className="font-display font-bold text-lg text-[#F2F1EC]">Колода разобрана</p>
                <p className="font-mono text-xs text-[#F2F1EC]/60 tabular">
                  Сохранено: {savedCount} · Пропущено: {skippedCount}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-[#D4FF00] text-[#0A0A0D] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] font-semibold cursor-pointer hover:opacity-90"
                >
                  Вернуть колоду
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
        <div className="flex items-center gap-4 font-mono text-xs tabular">
          <span className="text-[#F2F1EC]/60">Осталось: {deck.length}</span>
          <span data-testid="lab-deck-saved" className="text-[#D4FF00]">
            +{savedCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={deck.length === 0}
            onClick={() => handleDismiss('left')}
            className="border border-white/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#F2F1EC]/80 hover:border-[#FF3B1F] hover:text-[#FF3B1F] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Пропустить
          </button>
          <button
            type="button"
            disabled={deck.length === 0}
            onClick={() => handleDismiss('right')}
            className="border border-[#D4FF00]/55 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#D4FF00] hover:bg-[#D4FF00] hover:text-[#0A0A0D] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            Сохранить
          </button>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* LAB 04 — Before / After Prism Split Curtain                                */
/* -------------------------------------------------------------------------- */
function PrismSplitLab() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const [splitPct, setSplitPct] = useState(50);
  const [selectedCaseId, setSelectedCaseId] = useState<CaseId>('vulkan-8');

  const activeCase = CASE_STUDIES.find((c) => c.id === selectedCaseId) ?? CASE_STUDIES[0];

  const updateFromClientX = (clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSplitPct(clampSplitPercent(raw));
  };

  return (
    <article
      data-xray-box
      className="flex flex-col justify-between gap-5 border border-white/14 bg-[#0B0B0F] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C8B6FF] tabular">
            LAB 04 · Optical Split
          </p>
          <h3 className="font-display font-bold text-lg sm:text-xl tracking-[-0.03em] text-[#F2F1EC]">
            Призма рентгена
          </h3>
        </div>

        {/* Case selector buttons */}
        <div className="inline-flex border border-white/16 bg-[#070709] p-0.5">
          {CASE_STUDIES.map((item) => {
            const active = item.id === selectedCaseId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedCaseId(item.id);
                  soundEngine.playSwitch();
                }}
                className={`px-2 py-1 font-mono text-[10px] tabular transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4FF00] text-[#0A0A0D]'
                    : 'text-[#F2F1EC]/65 hover:text-[#F2F1EC]'
                }`}
                title={item.title}
                aria-label={`Показать кейс ${item.title}`}
              >
                {item.index}
              </button>
            );
          })}
        </div>
      </div>

      {/* Before / After Artwork Split Stage */}
      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label="Сравнение чистового вида и рентген-схемы"
        aria-valuemin={6}
        aria-valuemax={94}
        aria-valuenow={Math.round(splitPct)}
        data-testid="lab-prism-slider"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setSplitPct((v) => clampSplitPercent(v - 6));
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            setSplitPct((v) => clampSplitPercent(v + 6));
          }
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative h-[260px] sm:h-[296px] w-full border border-white/14 bg-[#070709] overflow-hidden cursor-ew-resize touch-none select-none focus-visible:outline-2 focus-visible:outline-[#D4FF00]"
      >
        {/* Base Layer: Final Artwork */}
        <div className="absolute inset-0">
          <CaseArtwork caseItem={activeCase} mode="final" fit="contain" />
        </div>

        {/* Clipped Layer: Wireframe Blueprint */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
          }}
        >
          <CaseArtwork caseItem={activeCase} mode="wireframe" fit="contain" />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute top-2.5 left-2.5 bg-[#070709]/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#D4FF00]">
          Схема
        </span>
        <span className="pointer-events-none absolute top-2.5 right-2.5 bg-[#070709]/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F1EC]/85">
          Финал
        </span>

        {/* Split handle line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-[#D4FF00] -translate-x-1/2"
          style={{ left: `${splitPct}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#070709] border-2 border-[#D4FF00] flex items-center justify-center text-[#D4FF00]">
            <ArrowLeftRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3.5 font-mono text-xs tabular">
        <span className="text-[#F2F1EC]">{activeCase.title}</span>
        <span data-testid="lab-prism-readout" className="text-[#C8B6FF]">
          Сдвиг: {Math.round(splitPct)}%
        </span>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* LabSection — Four Real Interactive Experiments                             */
/* -------------------------------------------------------------------------- */
export function LabSection() {
  return (
    <section
      id="lab"
      data-section-polarity="void"
      aria-label="Полигон интерактивных экспериментов"
      className="relative bg-[#070709] text-[#F2F1EC] border-b border-white/10 px-4 sm:px-6 lg:px-10 lg:pr-20 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] space-y-12 md:space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/12">
          <div className="space-y-2.5 max-w-[680px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4FF00] tabular">
              05 // Полигон
            </p>
            <h2
              className="font-display font-black tracking-[-0.04em] leading-[1.02] text-[#F2F1EC]"
              style={{ fontSize: 'clamp(2rem, 4.6vw, 4rem)', textWrap: 'balance' }}
            >
              Потрогайте механику руками
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-[#F2F1EC]/70 max-w-[56ch]">
              Четыре живых эксперимента без предзаписанных видео: синтезатор на пентатонике,
              кинетический набор, колода с физикой броска и оптический сдвиг рентгена.
            </p>
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1EC]/48 tabular shrink-0">
            04 модуля · Реальный отклик
          </p>
        </div>

        {/* Balanced 2x2 Desktop Bento Grid, 1-column on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AcousticFieldLab />
          <KineticTypeLab />
          <PhysicsDeckLab />
          <PrismSplitLab />
        </div>
      </div>
    </section>
  );
}
