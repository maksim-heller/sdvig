import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Layers, ScanLine, ArrowDown } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';
import { computeLayerTranslateZ } from '../lib/labMath';
import { soundEngine } from '../lib/soundEngine';
import { EasingCurveSvg } from './EasingCurveSvg';

interface ArchitectureLayer {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  code: string;
  accent: string;
  stackLabel: string;
  description: string;
  specs: string[];
  metricValue: string;
  metricLabel: string;
  easingCurve: string;
  easingName: string;
  labTarget: string;
}

const BLUEPRINT_LAYERS: ArchitectureLayer[] = [
  {
    id: 'surface',
    index: '01',
    shortLabel: 'Сетка',
    title: 'Сетка и типографика',
    subtitle: 'Модульный ритм 12 колонок и контраст полярностей',
    code: 'LAYER 01 · GRID',
    accent: '#0A0A0D',
    stackLabel: 'Unbounded 900 · Manrope · JetBrains Mono',
    description:
      'Трёхшрифтовая иерархия с кириллической оптической компенсацией, табличными цифрами и чистыми разделителями вместо лишних рамок.',
    specs: [
      'clamp() шкала от 390px до 1440px+ без скачков вёрстки',
      'Полярный переход обсидиан #070709 ↔ бумага #EBEAE6',
      'Тонкий резерв справа под вертикальную телеметрию скролла',
    ],
    metricValue: '12 col',
    metricLabel: 'модульная сетка с динамическим шагом',
    easingCurve: 'cubic-bezier(0.16, 1, 0.3, 1)',
    easingName: 'Editorial settle',
    labTarget: 'lab',
  },
  {
    id: 'motion',
    index: '02',
    shortLabel: 'Физика',
    title: 'Физика движения',
    subtitle: 'Пружины, инерция скорости и GPU-композитор',
    code: 'LAYER 02 · MOTION',
    accent: '#FF3B1F',
    stackLabel: 'Framer Motion · useVelocity · Springs',
    description:
      'Каждое взаимодействие отвечает с реальным весом: карточки наклоняются и улетают по скорости броска, бегущие строки ускоряются от прокрутки.',
    specs: [
      'Анимируем только transform, opacity и clip-path',
      'Пружинная физика без layout reflow при скролле',
      'Полное уважение системного режима prefers-reduced-motion',
    ],
    metricValue: '60 FPS',
    metricLabel: 'целевая плавность на композиторе',
    easingCurve: 'cubic-bezier(0.22, 1, 0.36, 1)',
    easingName: 'Spring brake',
    labTarget: 'lab',
  },
  {
    id: 'audio',
    index: '03',
    shortLabel: 'Звук',
    title: 'Процедурный звук',
    subtitle: 'Синтез Web Audio API в реальном времени',
    code: 'LAYER 03 · AUDIO',
    accent: '#D4FF00',
    stackLabel: 'Web Audio API · Осцилляторы · Biquad',
    description:
      'Ни одного внешнего MP3-файла: щелчок затвора, свип рентген-сканера и пентатонические аккорды генерируются прямо в браузере пользователя.',
    specs: [
      'Мгновенная активация без задержки на загрузку файлов',
      'Пентатоника D minor: любой клик звучит гармонично',
      'Динамический lowpass-фильтр привязан к координатам указателя',
    ],
    metricValue: '0 KB',
    metricLabel: 'внешних аудиофайлов в бандле',
    easingCurve: 'cubic-bezier(0.32, 0.72, 0, 1)',
    easingName: 'Envelope pluck',
    labTarget: 'lab',
  },
  {
    id: 'render',
    index: '04',
    shortLabel: 'Оптика',
    title: 'Рентген и графика',
    subtitle: 'Canvas 2D, SVG-чертежи и клиппинг-линзы',
    code: 'LAYER 04 · OPTICS',
    accent: '#00B8D4',
    stackLabel: 'Canvas 2D · DPR ≤ 2 · Clip-Path',
    description:
      'Любой экран раскладывается на чистовой постер и инженерную схему с кривыми Безье. Магнитное поле и линзы работают на фиксированном бюджете кадров.',
    specs: [
      'Автоостановка циклов анимации вне зоны видимости',
      'DPR ограничен до 2 для холодного CPU и батареи ноутбуков',
      'Мгновенное переключение чистового вида и рентген-слоя',
    ],
    metricValue: '≤ 2×',
    metricLabel: 'максимальный множитель DPR холста',
    easingCurve: 'cubic-bezier(0.76, 0, 0.24, 1)',
    easingName: 'Aperture cut',
    labTarget: 'lab',
  },
  {
    id: 'perf',
    index: '05',
    shortLabel: 'Код',
    title: 'Инженерная дисциплина',
    subtitle: 'Чистая математика, тесты и доступность',
    code: 'LAYER 05 · CORE',
    accent: '#7A5CFF',
    stackLabel: 'React 19 · TypeScript · node:test',
    description:
      'Расчёты физики, треков и нот вынесены в чистые модули и покрыты юнит-тестами. Все интерактивные элементы управляются с клавиатуры и читаются скринридерами.',
    specs: [
      'Строгая типизация без заглушек и мёртвых обработчиков',
      'Независимые юнит-тесты для математики и состояний',
      'Адаптация от 390px со свайп-рельсами вместо скролл-ловушек',
    ],
    metricValue: '19/19',
    metricLabel: 'проверенных математических тестов',
    easingCurve: 'cubic-bezier(0.25, 0.85, 0.25, 1)',
    easingName: 'Calibrated lock',
    labTarget: 'lab',
  },
];

export function BlueprintSection() {
  const { xrayMode, toggleXray } = useExperience();
  const sectionRef = useRef<HTMLElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(1);
  const [explodeRatio, setExplodeRatio] = useState(0.78);
  const [manualOverride, setManualOverride] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (manualOverride) return;
    const mapped = Math.min(1, Math.max(0, (latest - 0.12) / 0.72));
    setExplodeRatio(Number(mapped.toFixed(3)));
  });

  const activeLayer = BLUEPRINT_LAYERS[activeIndex] ?? BLUEPRINT_LAYERS[0];
  const isExpanded = explodeRatio >= 0.45;

  const handleToggleExplode = () => {
    const next = isExpanded ? 0 : 1;
    setManualOverride(true);
    setExplodeRatio(next);
    soundEngine.playSwitch();
  };

  const handleSliderChange = (nextVal: number) => {
    setManualOverride(true);
    setExplodeRatio(Math.min(1, Math.max(0, nextVal)));
  };

  const handleSelectLayer = (idx: number) => {
    if (idx === activeIndex) return;
    setActiveIndex(idx);
    soundEngine.playHover();
  };

  return (
    <section
      id="blueprint"
      ref={sectionRef}
      data-section-polarity="paper"
      aria-label="Схема архитектуры"
      className="relative bg-[#EBEAE6] text-[#0A0A0D] border-b border-black/12 px-4 sm:px-6 lg:px-10 lg:pr-20 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] space-y-12 md:space-y-16">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-black/14">
          <div className="space-y-2.5 max-w-[680px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF3B1F] tabular">
              04 // Схема
            </p>
            <h2
              className="font-display font-black tracking-[-0.04em] leading-[1.02] text-[#0A0A0D]"
              style={{ fontSize: 'clamp(2rem, 4.6vw, 4rem)', textWrap: 'balance' }}
            >
              Как устроен сдвиг изнутри
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-[#0A0A0D]/72 max-w-[54ch]">
              Пять слоёв — от сетки и типографики до процедурного звука и тестов. Разложите стек,
              чтобы разобрать каждый уровень отдельно.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              data-testid="blueprint-explode-toggle"
              aria-pressed={isExpanded}
              onClick={handleToggleExplode}
              className={`inline-flex items-center gap-2 px-4 py-2.5 border font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
                isExpanded
                  ? 'bg-[#0A0A0D] text-[#D4FF00] border-[#0A0A0D]'
                  : 'bg-transparent text-[#0A0A0D] border-black/25 hover:border-[#0A0A0D]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isExpanded ? 'Собрать стек' : 'Разложить слои'}</span>
            </button>

            <button
              type="button"
              aria-pressed={xrayMode}
              onClick={toggleXray}
              className={`inline-flex items-center gap-2 px-4 py-2.5 border font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
                xrayMode
                  ? 'bg-[#FF3B1F] text-[#F2F1EC] border-[#FF3B1F]'
                  : 'bg-transparent text-[#0A0A0D] border-black/25 hover:border-[#FF3B1F] hover:text-[#FF3B1F]'
              }`}
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span>{xrayMode ? 'Выкл рентген' : 'Рентген-сетка'}</span>
            </button>
          </div>
        </div>

        {/* Main Split: 3D Isometric Exploded Stack + Interactive Spec Sheet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Desktop 3D Perspective Exploded Stack */}
          <div className="lg:col-span-7 space-y-6" data-xray-box>
            <div className="relative h-[430px] sm:h-[500px] md:h-[540px] border border-black/12 bg-[#E3E1DB] overflow-hidden flex items-center justify-center">
              {/* Architectural drafting grid backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(10,10,13,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,10,13,0.06) 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />

              {/* Top-left coordinate caption */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#0A0A0D]/55 tabular">
                <span>Изометрия 56° / −18°</span>
                <span data-testid="blueprint-spread-readout">
                  Разнос: {Math.round(explodeRatio * 100)}%
                </span>
              </div>

              {/* 3D Scene Container */}
              <div
                className="relative flex items-center justify-center w-full h-full pt-4 pb-2"
                style={{ perspective: '1350px' }}
              >
                <div
                  className="relative w-[228px] h-[126px] sm:w-[300px] sm:h-[158px] md:w-[340px] md:h-[172px]"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: 'rotateX(54deg) rotateZ(-18deg) scale(0.94)',
                  }}
                >
                  {BLUEPRINT_LAYERS.map((layer, idx) => {
                    const isActive = idx === activeIndex;
                    const z = computeLayerTranslateZ(
                      idx,
                      BLUEPRINT_LAYERS.length,
                      explodeRatio,
                      isActive,
                      220
                    );
                    const yFan = (2 - idx) * (8 + explodeRatio * 54);
                    const xPull = isActive ? 16 : 0;
                    const isAcid = layer.accent === '#D4FF00';
                    const isDark = isActive && layer.id === 'surface';

                    return (
                      <motion.button
                        key={layer.id}
                        type="button"
                        data-blueprint-layer={layer.id}
                        aria-pressed={isActive}
                        aria-label={`Слой ${layer.index}: ${layer.title}`}
                        onClick={() => handleSelectLayer(idx)}
                        onMouseEnter={() => handleSelectLayer(idx)}
                        animate={{
                          z: isActive ? z + 55 : z,
                          y: yFan,
                          x: xPull,
                          scale: isActive ? 1.04 : 0.98,
                        }}
                        transition={{ type: 'spring', stiffness: 260, damping: 24, mass: 0.55 }}
                        style={{
                          transformStyle: 'preserve-3d',
                          zIndex: isActive ? 30 : idx + 1,
                          opacity: isActive ? 1 : 0.92,
                          borderColor: isActive
                            ? isAcid
                              ? '#0A0A0D'
                              : layer.accent
                            : 'rgba(10,10,13,0.24)',
                          backgroundColor: isActive
                            ? isAcid
                              ? '#D4FF00'
                              : isDark
                                ? '#0A0A0D'
                                : '#FFFFFF'
                            : 'rgba(247, 246, 242, 0.95)',
                        }}
                        className="absolute inset-0 border-2 text-left p-3.5 sm:p-4 flex flex-col justify-between cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#FF3B1F]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className={`font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] tabular ${
                              isDark ? 'text-[#D4FF00]' : 'text-[#0A0A0D]/70'
                            }`}
                          >
                            {layer.code}
                          </span>
                          <span
                            className="w-2.5 h-2.5 shrink-0 mt-1"
                            style={{
                              backgroundColor: isActive
                                ? isAcid
                                  ? '#0A0A0D'
                                  : isDark
                                    ? '#D4FF00'
                                    : layer.accent
                                : 'rgba(10,10,13,0.22)',
                            }}
                          />
                        </div>

                        <div className="space-y-1">
                          <p
                            className={`font-display font-bold text-sm sm:text-base md:text-lg leading-tight tracking-[-0.03em] ${
                              isDark ? 'text-[#F2F1EC]' : 'text-[#0A0A0D]'
                            }`}
                          >
                            {layer.title}
                          </p>
                          <p
                            className={`font-mono text-[9px] sm:text-[10px] truncate ${
                              isDark ? 'text-[#F2F1EC]/65' : 'text-[#0A0A0D]/60'
                            }`}
                          >
                            {layer.stackLabel}
                          </p>
                        </div>

                        {/* Inner schematic cross-lines */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none flex items-center gap-2 pt-2 border-t"
                          style={{
                            borderColor: isDark ? 'rgba(242,241,236,0.16)' : 'rgba(10,10,13,0.1)',
                          }}
                        >
                          <span
                            className="h-[2px] flex-1"
                            style={{
                              backgroundColor: isActive
                                ? isAcid
                                  ? '#0A0A0D'
                                  : isDark
                                    ? '#D4FF00'
                                    : layer.accent
                                : 'rgba(10,10,13,0.14)',
                            }}
                          />
                          <span
                            className={`font-mono text-[9px] tabular ${
                              isDark ? 'text-[#F2F1EC]/60' : 'text-[#0A0A0D]/55'
                            }`}
                          >
                            z:{Math.round(z)}px
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom caption */}
              <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#0A0A0D]/50">
                <span>Наведите или нажмите на слой</span>
                <span className="hidden sm:inline">05 уровней в стеке</span>
              </div>
            </div>

            {/* Interactive Explode Depth Slider */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 px-1">
              <label
                htmlFor="blueprint-depth-slider"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A0A0D]/70 whitespace-nowrap shrink-0"
              >
                Глубина разложения
              </label>
              <input
                id="blueprint-depth-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(explodeRatio * 100)}
                onChange={(e) => handleSliderChange(Number(e.target.value) / 100)}
                className="w-full h-1.5 bg-black/15 appearance-none cursor-pointer accent-[#0A0A0D]"
              />
              <span className="font-mono text-xs text-[#0A0A0D] tabular w-11 sm:text-right shrink-0">
                {Math.round(explodeRatio * 100)}%
              </span>
            </div>

            {/* Horizontal Layer Selector Tabs */}
            <div
              role="tablist"
              aria-label="Выбор слоя архитектуры"
              className="grid grid-cols-5 border border-black/14 divide-x divide-black/12 bg-[#F4F3EF]"
            >
              {BLUEPRINT_LAYERS.map((layer, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={layer.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => {
                      setActiveIndex(idx);
                      soundEngine.playClick();
                    }}
                    className={`relative px-2 py-3 text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0A0A0D] text-[#D4FF00]'
                        : 'text-[#0A0A0D]/70 hover:text-[#0A0A0D] hover:bg-black/5'
                    }`}
                  >
                    <span className="block font-mono text-xs tracking-[0.12em] tabular">
                      {layer.index}
                    </span>
                    <span className="hidden sm:block mt-1 font-sans text-[11px] font-medium truncate">
                      {layer.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Layer Engineering Spec Sheet */}
          <div
            data-xray-box
            className="lg:col-span-5 flex flex-col justify-between gap-8 border-t lg:border-t-0 lg:border-l border-black/14 pt-8 lg:pt-0 lg:pl-10"
          >
            <motion.div
              key={activeLayer.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A0A0D]/60 tabular">
                  <span
                    className="inline-block w-2 h-2"
                    style={{
                      backgroundColor:
                        activeLayer.accent === '#D4FF00' ? '#0A0A0D' : activeLayer.accent,
                    }}
                  />
                  <span>{activeLayer.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLayer.index} / 05</span>
                </div>

                <h3
                  className="font-display font-black tracking-[-0.04em] leading-[1.04] text-[#0A0A0D]"
                  style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.35rem)' }}
                >
                  {activeLayer.title}
                </h3>
                <p className="font-mono text-xs text-[#0A0A0D]/60">{activeLayer.stackLabel}</p>
              </div>

              <p className="text-base leading-relaxed text-[#0A0A0D]/80">
                {activeLayer.description}
              </p>

              {/* Spec points */}
              <ul className="space-y-3 border-t border-black/12 pt-5">
                {activeLayer.specs.map((spec, idx) => (
                  <li key={spec} className="flex items-start gap-3 text-sm leading-snug text-[#0A0A0D]/85">
                    <span className="font-mono text-[11px] text-[#FF3B1F] tabular mt-0.5 shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>

              {/* Metric + Dark Easing Preview Strip */}
              <div className="flex items-center justify-between gap-4 bg-[#0A0A0D] text-[#F2F1EC] p-5">
                <div className="space-y-1 min-w-0">
                  <p className="font-display font-black text-2xl sm:text-3xl leading-none tracking-[-0.03em] text-[#D4FF00] tabular">
                    {activeLayer.metricValue}
                  </p>
                  <p className="text-xs text-[#F2F1EC]/65 leading-snug max-w-[20ch]">
                    {activeLayer.metricLabel}
                  </p>
                </div>

                <div className="shrink-0 text-right space-y-1">
                  <EasingCurveSvg
                    curve={activeLayer.easingCurve}
                    accent={activeLayer.accent === '#0A0A0D' ? '#D4FF00' : activeLayer.accent}
                    width={108}
                    height={46}
                  />
                  <p className="font-mono text-[10px] text-[#F2F1EC]/55 tracking-[0.06em]">
                    {activeLayer.easingName}
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="pt-2 border-t border-black/12 flex items-center justify-between gap-4">
              <a
                href={`#${activeLayer.labTarget}`}
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-[#0A0A0D] pb-1 border-b border-black/35 hover:border-[#FF3B1F] hover:text-[#FF3B1F] transition-colors whitespace-nowrap"
              >
                <span>Проверить на полигоне</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>

              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#0A0A0D]/45 tabular">
                {activeLayer.easingCurve.replace('cubic-bezier', 'bezier')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
