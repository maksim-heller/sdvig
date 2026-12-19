import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, RotateCcw, Sparkles } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';
import { SECRET_PROMO_CODE } from '../lib/pricingMath';
import { soundEngine } from '../lib/soundEngine';

const COLLAPSE_STICKERS = [
  { id: 's1', text: 'GRAVITY.OFF', bg: '#FF3B1F', fg: '#F2F1EC', left: '4%', rotate: -14, targetY: 46 },
  { id: 's2', text: 'СДВИГ-404', bg: '#D4FF00', fg: '#0A0A0D', left: '14%', rotate: 11, targetY: 66 },
  { id: 's3', text: '60 FPS → 0.0', bg: '#F2F1EC', fg: '#0A0A0D', left: '68%', rotate: -10, targetY: 64 },
  { id: 's4', text: '−10% К СМЕТЕ', bg: '#D4FF00', fg: '#0A0A0D', left: '78%', rotate: 13, targetY: 44 },
];

export function FooterCurtain() {
  const { collapsed, setCollapsed, setSecretCode, openLead } = useExperience();

  const handleApplySecretPromo = () => {
    setSecretCode(SECRET_PROMO_CODE);
    setCollapsed(false);
    window.setTimeout(() => {
      openLead({ type: 'ФЛАГМАН / СТУДИЯ' });
    }, 180);
  };

  return (
    <>
      {/* Global Gravity Collapse Banner & Falling Stickers Overlay */}
      <AnimatePresence>
        {collapsed && (
          <div
            role="status"
            aria-live="polite"
            data-testid="gravity-collapse-overlay"
            className="pointer-events-none fixed inset-0 z-[78] overflow-hidden"
          >
            {/* Top ironic alert panel */}
            <motion.div
              initial={{ y: '-120%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-120%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="pointer-events-auto relative z-10 mx-auto mt-18 sm:mt-20 max-w-2xl px-4"
            >
              <div className="border-2 border-[#FF3B1F] bg-[#0B0B0F] p-5 sm:p-7 text-[#F2F1EC] shadow-2xl space-y-5">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF3B1F]">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Аварийный протокол</span>
                  </div>
                  <h3 className="font-display font-black text-xl sm:text-2xl tracking-[-0.03em] leading-tight text-[#F2F1EC]">
                    Ой. Кажется, вы сломали гравитацию.
                  </h3>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#F2F1EC]/75">
                    Вы нашли пасхалку и разблокировали секретный промокод{' '}
                    <span className="font-mono font-semibold text-[#D4FF00] px-1.5 py-0.5 bg-[#D4FF00]/12">
                      {SECRET_PROMO_CODE}
                    </span>{' '}
                    — −10% к смете или бесплатный звуковой пакет при заявке.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    data-testid="apply-secret-promo"
                    onClick={handleApplySecretPromo}
                    className="inline-flex items-center gap-2 bg-[#D4FF00] text-[#0A0A0D] font-display font-bold text-[11px] uppercase tracking-[0.06em] px-4 py-3 hover:opacity-92 transition-opacity cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Применить промокод к заявке</span>
                  </button>

                  <button
                    type="button"
                    data-testid="restore-gravity-btn"
                    onClick={() => setCollapsed(false)}
                    className="inline-flex items-center gap-2 border border-white/25 bg-transparent text-[#F2F1EC] font-mono text-[11px] uppercase tracking-[0.12em] px-4 py-3 hover:border-[#D4FF00] hover:text-[#D4FF00] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Собрать сайт обратно</span>
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Falling tumbling sticker collage */}
            {COLLAPSE_STICKERS.map((st, idx) => (
              <motion.div
                key={st.id}
                aria-hidden="true"
                initial={{ y: -100, rotate: 0, opacity: 0 }}
                animate={{
                  y: `${st.targetY}vh`,
                  rotate: st.rotate,
                  opacity: 1,
                }}
                exit={{ y: -120, rotate: 0, opacity: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 150,
                  damping: 13,
                  delay: idx * 0.06,
                }}
                className="hidden lg:block absolute top-0 font-mono font-semibold text-xs tracking-[0.14em] uppercase px-3 py-2 border border-black/30 shadow-lg"
                style={{
                  left: st.left,
                  backgroundColor: st.bg,
                  color: st.fg,
                }}
              >
                {st.text}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Monumental Footer Curtain */}
      <footer
        id="footer"
        data-section-polarity="void"
        className="relative bg-[#070709] text-[#F2F1EC] px-4 sm:px-6 lg:px-10 lg:pr-20 pt-20 md:pt-28 pb-12 overflow-hidden"
      >
        <div className="mx-auto max-w-[1440px] space-y-16 md:space-y-24">
          {/* Monumental Interactive Headline */}
          <motion.div
            animate={
              collapsed
                ? { rotate: -3.5, y: 26, x: -8 }
                : { rotate: 0, y: 0, x: 0 }
            }
            transition={{ type: 'spring', stiffness: 180, damping: 14 }}
            className="border-b border-white/12 pb-12 md:pb-16"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4FF00] mb-5">
              07 // Финал — или старт
            </p>
            <button
              type="button"
              data-cursor="ЗАЯВКА"
              onMouseEnter={() => soundEngine.playHover()}
              onClick={() => openLead({ type: 'ФЛАГМАН / СТУДИЯ' })}
              className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4FF00]"
            >
              <span
                className="block font-display font-black uppercase tracking-[-0.05em] leading-[0.94] text-[#F2F1EC] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-[#D4FF00] group-hover:translate-x-2"
                style={{ fontSize: 'clamp(3.1rem, 13.5vw, 13.2rem)' }}
              >
                НАЧНЁМ?
              </span>
              <span className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#F2F1EC]/58 group-hover:text-[#D4FF00] transition-colors">
                <span>Открыть расчёт и бриф</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </span>
            </button>
          </motion.div>

          {/* Bottom Contacts + Emergency Easter Egg Button */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-end">
            <motion.div
              animate={collapsed ? { rotate: 2.2, y: 18 } : { rotate: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 14 }}
              className="md:col-span-5 space-y-3"
            >
              <p className="font-display font-black text-2xl tracking-[-0.04em]">СДВИГ</p>
              <address className="not-italic text-sm leading-relaxed text-[#F2F1EC]/68 space-y-1">
                <p>Москва, Бумажный проезд, 14с2</p>
                <p>
                  <a href="tel:+79991234567" className="tabular hover:text-[#D4FF00] transition-colors">
                    +7 (999) 123-45-67
                  </a>
                  <span aria-hidden="true" className="mx-2 text-white/25">
                    ·
                  </span>
                  <a href="mailto:hello@sdvig.lab" className="hover:text-[#D4FF00] transition-colors">
                    hello@sdvig.lab
                  </a>
                </p>
              </address>
            </motion.div>

            <motion.div
              animate={collapsed ? { rotate: -1.8, y: 12 } : { rotate: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 14 }}
              className="md:col-span-3 flex flex-wrap gap-5 font-mono text-xs uppercase tracking-[0.12em] text-[#F2F1EC]/70"
            >
              <a
                href="https://t.me/sdvig_lab"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D4FF00] transition-colors"
              >
                Telegram
              </a>
              <a
                href="https://www.behance.net/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D4FF00] transition-colors"
              >
                Behance
              </a>
              <a
                href="https://github.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#D4FF00] transition-colors"
              >
                GitHub
              </a>
            </motion.div>

            {/* Secret Emergency Toggle */}
            <div className="md:col-span-4 flex flex-col items-start md:items-end gap-4">
              <button
                type="button"
                data-testid="dont-press-btn"
                onClick={() => {
                  if (!collapsed) {
                    setSecretCode(SECRET_PROMO_CODE);
                    setCollapsed(true);
                  } else {
                    setCollapsed(false);
                  }
                }}
                className={`inline-flex items-center gap-2.5 border-2 px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
                  collapsed
                    ? 'border-[#D4FF00] bg-[#D4FF00] text-[#0A0A0D]'
                    : 'border-[#FF3B1F] bg-[#FF3B1F]/10 text-[#FF3B1F] hover:bg-[#FF3B1F] hover:text-[#F2F1EC]'
                }`}
              >
                <span aria-hidden="true">{collapsed ? '[ OK ]' : '[ ! ]'}</span>
                <span>{collapsed ? 'Собрать обратно' : 'Не нажимать'}</span>
              </button>

              <p className="font-mono text-[11px] text-[#F2F1EC]/40 tabular">
                © 2026 СДВИГ · Лаборатория кинетического веба
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
