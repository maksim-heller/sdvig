import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Scan, X } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';
import { formatMoscowTime } from '../lib/experienceLogic';
import { soundEngine } from '../lib/soundEngine';

const NAV_ITEMS = [
  { id: 'archive', label: 'АРХИВ', href: '#archive' },
  { id: 'blueprint', label: 'СХЕМА', href: '#blueprint' },
  { id: 'lab', label: 'ПОЛИГОН', href: '#lab' },
  { id: 'pricing', label: 'ТАРИФЫ', href: '#pricing' },
] as const;

const BRAND_LETTERS = ['С', 'Д', 'В', 'И', 'Г'];

export function Header() {
  const { xrayMode, toggleXray, soundEnabled, toggleSound, openLead } = useExperience();
  const [moscowTime, setMoscowTime] = useState(() => formatMoscowTime(new Date()));
  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [logoHovered, setLogoHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Live Moscow clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setMoscowTime(formatMoscowTime(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Adaptive frosted bar on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on ESC
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const scrollToSection = (href: string) => {
    soundEngine.playClick();
    setMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#070709]/82 backdrop-blur-md border-b border-white/10'
            : 'bg-gradient-to-b from-[#070709]/70 to-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1440px] h-16 md:h-[72px] px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4 lg:gap-8">
          {/* Left: Offset wordmark + Moscow clock */}
          <div className="flex items-center gap-4 min-w-0 shrink-0">
            <a
              href="#hero"
              data-cursor="СДВИГ"
              onMouseEnter={() => {
                setLogoHovered(true);
                soundEngine.playHover();
              }}
              onMouseLeave={() => setLogoHovered(false)}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#hero');
              }}
              aria-label="СДВИГ — наверх"
              className="inline-flex items-baseline font-display font-black text-lg sm:text-xl tracking-[-0.04em] text-[#F2F1EC] whitespace-nowrap shrink-0"
            >
              {BRAND_LETTERS.map((char, idx) => {
                const offsetX = logoHovered ? (idx % 2 === 0 ? -1.5 : 1.5) : 0;
                const offsetY = logoHovered ? (idx % 2 === 0 ? -2.5 : 2.5) : 0;
                return (
                  <span
                    key={`${char}-${idx}`}
                    className="inline-block transition-transform duration-200 ease-out"
                    style={{
                      transform: `translate3d(${offsetX}px, ${offsetY}px, 0)`,
                      color: logoHovered && idx === 2 ? '#D4FF00' : undefined,
                      transitionDelay: `${idx * 18}ms`,
                    }}
                  >
                    {char}
                  </span>
                );
              })}
            </a>

            <span
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] text-[#F2F1EC]/55 tabular whitespace-nowrap shrink-0"
              aria-label="Текущее время в Москве"
            >
              <span className="text-[#F2F1EC]/30">·</span>
              <span>МСК {moscowTime}</span>
            </span>
          </div>

          {/* Center: Desktop navigation with magnetic underline */}
          <nav
            aria-label="Основная навигация"
            className="hidden lg:flex items-center gap-7"
            onMouseLeave={() => setHoveredNav(null)}
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                data-cursor="СМОТРЕТЬ"
                onMouseEnter={() => {
                  setHoveredNav(item.id);
                  soundEngine.playHover();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.href);
                }}
                className="relative py-2 font-mono text-xs tracking-[0.14em] text-[#F2F1EC]/75 hover:text-[#F2F1EC] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
                {hoveredNav === item.id && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D4FF00]"
                  />
                )}
              </a>
            ))}
          </nav>

          {/* Right: X-Ray toggle + Live Equalizer Sound + Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              data-cursor="РЕНТГЕН"
              aria-pressed={xrayMode}
              aria-label="Переключить режим рентгена"
              onMouseEnter={() => soundEngine.playHover()}
              onClick={toggleXray}
              className={`hidden md:inline-flex items-center gap-2 px-3 py-2 font-mono text-[11px] tracking-[0.1em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                xrayMode
                  ? 'border-[#D4FF00] bg-[#D4FF00] text-[#0A0A0D]'
                  : 'border-white/15 text-[#F2F1EC]/80 hover:border-[#D4FF00]/60 hover:text-[#F2F1EC]'
              }`}
            >
              <Scan className="w-3.5 h-3.5" />
              <span>РЕНТГЕН</span>
              <span
                className={`hidden xl:inline text-[10px] ${
                  xrayMode ? 'text-[#0A0A0D]/70' : 'text-[#F2F1EC]/40'
                }`}
              >
                [SPACE]
              </span>
            </button>

            <button
              type="button"
              data-cursor={soundEnabled ? 'ЗВУК ВКЛ' : 'ЗВУК ВЫКЛ'}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
              onMouseEnter={() => soundEngine.playHover()}
              onClick={toggleSound}
              className={`inline-flex items-center gap-2 px-3 py-2 font-mono text-[11px] tracking-[0.1em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                soundEnabled
                  ? 'border-[#D4FF00]/60 text-[#D4FF00]'
                  : 'border-white/15 text-[#F2F1EC]/70 hover:text-[#F2F1EC]'
              }`}
            >
              <span className="inline-flex items-end gap-[2px] h-3.5 w-3.5" aria-hidden="true">
                {[0, 1, 2].map((bar) => (
                  <span
                    key={bar}
                    className={`w-[3px] h-full bg-current transition-transform ${
                      soundEnabled ? 'eq-bar' : 'scale-y-[0.3] opacity-60'
                    }`}
                    style={
                      soundEnabled
                        ? {
                            animationDelay: `${bar * 0.16}s`,
                            animationDuration: `${0.68 + bar * 0.14}s`,
                          }
                        : undefined
                    }
                  />
                ))}
              </span>
              <span className="hidden sm:inline">{soundEnabled ? 'ЗВУК' : 'ТИХО'}</span>
            </button>

            <button
              type="button"
              data-cursor="СДВИГ"
              onMouseEnter={() => soundEngine.playHover()}
              onClick={() => openLead({ type: 'Флагманский сайт' })}
              className="hidden sm:inline-flex items-center bg-[#D4FF00] text-[#0A0A0D] font-display font-bold text-[11px] tracking-[0.06em] uppercase px-4 py-2.5 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer"
            >
              ЗАПУСТИТЬ
            </button>

            {/* Mobile menu toggle */}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              onClick={() => {
                soundEngine.playSwitch();
                setMenuOpen((prev) => !prev);
              }}
              className="inline-flex lg:hidden items-center justify-center w-10 h-10 border border-white/15 text-[#F2F1EC] hover:border-[#D4FF00] transition-colors shrink-0 cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-40 bg-[#070709] flex flex-col justify-between pt-24 pb-10 px-6 lg:hidden overflow-y-auto"
          >
            {/* Subtle living geometric lines */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <motion.div
                animate={{ x: ['-10%', '10%', '-10%'] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -inset-x-20 top-1/3 h-px bg-[#D4FF00]/20"
              />
              <motion.div
                animate={{ x: ['12%', '-8%', '12%'] }}
                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -inset-x-20 top-2/3 h-px bg-white/10"
              />
            </div>

            <nav aria-label="Мобильное меню" className="relative z-10 flex flex-col gap-3 mt-4">
              {NAV_ITEMS.map((item, index) => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  initial={{ opacity: 0, y: 28, skewY: 3 }}
                  animate={{ opacity: 1, y: 0, skewY: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  transition={{
                    duration: 0.36,
                    delay: index * 0.055,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className="font-display font-black text-4xl sm:text-5xl tracking-[-0.04em] text-[#F2F1EC] hover:text-[#D4FF00] transition-colors py-2 border-b border-white/10 flex items-baseline justify-between"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-[#F2F1EC]/40 tabular">
                    0{index + 1}
                  </span>
                </motion.a>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.35 }}
              className="relative z-10 space-y-4 mt-8"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-pressed={xrayMode}
                  onClick={() => {
                    toggleXray();
                    setMenuOpen(false);
                  }}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-3.5 font-mono text-xs tracking-[0.12em] uppercase border cursor-pointer ${
                    xrayMode
                      ? 'border-[#D4FF00] bg-[#D4FF00] text-[#0A0A0D]'
                      : 'border-white/20 text-[#F2F1EC]'
                  }`}
                >
                  <Scan className="w-4 h-4" />
                  <span>Рентген</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openLead({ type: 'Флагманский сайт' });
                  }}
                  className="flex-1 bg-[#D4FF00] text-[#0A0A0D] font-display font-bold text-xs tracking-[0.06em] uppercase py-3.5 cursor-pointer"
                >
                  Запустить
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#F2F1EC]/50 tabular">
                <span>МСК {moscowTime}</span>
                <span>hello@sdvig.lab</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
