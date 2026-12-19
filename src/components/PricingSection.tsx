import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Plus } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';
import { soundEngine } from '../lib/soundEngine';

interface TariffPlan {
  id: 'promo' | 'flagship' | 'rnd';
  index: string;
  title: string;
  price: string;
  timeline: string;
  badge?: string;
  description: string;
  features: string[];
  featured?: boolean;
}

const TARIFF_PLANS: TariffPlan[] = [
  {
    id: 'promo',
    index: '01',
    title: 'СПРИНТ / ПРОМО',
    price: 'от 280 000 ₽',
    timeline: '2–3 недели',
    description:
      'Дерзкий промо-сайт или интерактивный лендинг запуска с авторскими анимациями и процедурным звуком.',
    features: [
      'Уникальная арт-дирекшн концепция без шаблонов',
      'Кинетический первый экран и плавный скролл',
      'Интегрированный Web Audio отклик и курсор',
      'Адаптация под мобильные и форма заявок в Telegram',
    ],
  },
  {
    id: 'flagship',
    index: '02',
    title: 'ФЛАГМАН / СТУДИЯ',
    price: 'от 650 000 ₽',
    timeline: '4–7 недель',
    badge: 'МАКСИМУМ ВАУ',
    description:
      'Полноценное многосценовое портфолио, конфигуратор или бренд-сайт с 3D-перспективой и нестандартным скроллом.',
    features: [
      'Многосценовый сюжет со сменой полярностей',
      'Горизонтальные рельсы, модальные разборы и рентген-режим',
      '3D-стек слоёв, кастомная физика и живой полигон',
      'Производительность 60 FPS, тесты и полный продакшн-деплой',
    ],
    featured: true,
  },
  {
    id: 'rnd',
    index: '03',
    title: 'ЛАБОРАТОРИЯ / R&D',
    price: 'от 1 200 000 ₽',
    timeline: 'от 8 недель',
    description:
      'Экспериментальный веб-продукт, интерактивный музей, запуск стартапа под инвестиции, кастомная физика и Web Audio / Canvas.',
    features: [
      'Сложная интерактивная механика и Canvas 2D / WebGL',
      'Интерактивные визуализации данных и калькуляторы',
      'Архитектурный дизайн-кит и документация компонентов',
      'Подготовка серверной части и сопровождение релиза',
    ],
  },
];

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'perf',
    question: 'А не будет ли это тормозить на старых телефонах?',
    answer:
      'Нет. Мы анимируем только композиторные свойства (transform, opacity, clip-path), ограничиваем плотность Canvas до 2× DPR, автоматически ставим фоновые циклы на паузу вне экрана и уважаем настройку prefers-reduced-motion. На мобильных тяжёлые скролл-рельсы заменяются нативным свайпом.',
  },
  {
    id: 'seo',
    question: 'Как с SEO при максимуме анимаций?',
    answer:
      'Весь ключевой текст, заголовки h1–h3, мета-теги OpenGraph и семантическая разметка доступны в DOM сразу при загрузке — поисковикам не нужно ждать окончания анимаций. Интерактивные холсты и декоративные слои помечаются aria-hidden и не мешают индексации.',
  },
  {
    id: 'timeline',
    question: 'Сколько длится разработка и как платить?',
    answer:
      'Промо-спринт занимает 2–3 недели, флагманский сайт — 4–7 недель, R&D-проекты — от 8 недель. Оплата делится на понятные этапы: 40% старт после фиксации концепции, 40% после интерактивного прототипа в браузере, 20% перед финальным релизом и передачей исходников.',
  },
  {
    id: 'cms',
    question: 'Можно ли обновлять тексты и кейсы без разработчика?',
    answer:
      'Да. Все тексты, кейсы, тарифы и FAQ вынесены в чистые структурированные модули. По запросу подключаем лёгкую headless CMS (Strapi, Sanity или Directus) — команда сможет менять кейсы, цены и фото за пару минут без касания кода.',
  },
];

function PricingCard({
  plan,
  onSelect,
}: {
  plan: TariffPlan;
  onSelect: (preset: string) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const card = cardRef.current;
    const spot = spotRef.current;
    if (!card || !spot) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const color = plan.featured
      ? 'rgba(212, 255, 0, 0.16)'
      : 'rgba(255, 59, 31, 0.11)';
    spot.style.opacity = '1';
    spot.style.background = `radial-gradient(360px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${color}, transparent 68%)`;
  };

  const handlePointerLeave = () => {
    if (spotRef.current) {
      spotRef.current.style.opacity = '0';
    }
  };

  const isFeatured = Boolean(plan.featured);

  return (
    <article
      ref={cardRef}
      data-xray-box
      onPointerMove={handlePointerMove}
      onPointerEnter={() => soundEngine.playHover()}
      onPointerLeave={handlePointerLeave}
      className={`group relative flex flex-col justify-between overflow-hidden border p-6 sm:p-8 transition-colors duration-200 ${
        isFeatured
          ? 'bg-[#0A0A0D] text-[#F2F1EC] border-[#0A0A0D]'
          : 'bg-[#F4F3EF] text-[#0A0A0D] border-black/14 hover:border-black/35'
      }`}
    >
      {/* Radial mouse spotlight */}
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
      />

      <div className="relative z-10 space-y-6">
        <div className="flex items-start justify-between gap-3 min-h-[24px]">
          <span
            className={`font-mono text-[11px] tracking-[0.16em] uppercase tabular ${
              isFeatured ? 'text-[#D4FF00]' : 'text-[#0A0A0D]/55'
            }`}
          >
            {plan.index} · {plan.timeline}
          </span>

          {plan.badge && (
            <span className="bg-[#D4FF00] text-[#0A0A0D] font-mono text-[10px] font-semibold tracking-[0.12em] uppercase px-2 py-0.5 whitespace-nowrap shrink-0">
              {plan.badge}
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          <h3 className="font-display font-black text-xl sm:text-2xl tracking-[-0.03em] leading-[1.08]">
            {plan.title}
          </h3>
          <p
            className={`font-display font-bold text-2xl sm:text-[1.85rem] tracking-[-0.03em] leading-none tabular ${
              isFeatured ? 'text-[#D4FF00]' : 'text-[#0A0A0D]'
            }`}
          >
            {plan.price}
          </p>
        </div>

        <p
          className={`text-sm sm:text-[15px] leading-relaxed ${
            isFeatured ? 'text-[#F2F1EC]/74' : 'text-[#0A0A0D]/72'
          }`}
        >
          {plan.description}
        </p>

        <ul
          className={`space-y-3 border-t pt-5 ${
            isFeatured ? 'border-white/12' : 'border-black/10'
          }`}
        >
          {plan.features.map((feat, idx) => (
            <li
              key={feat}
              className={`flex items-start gap-2.5 text-sm leading-snug ${
                isFeatured ? 'text-[#F2F1EC]/86' : 'text-[#0A0A0D]/82'
              }`}
            >
              <span
                className={`font-mono text-[11px] tabular mt-0.5 shrink-0 ${
                  isFeatured ? 'text-[#D4FF00]' : 'text-[#FF3B1F]'
                }`}
              >
                0{idx + 1}
              </span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        data-cursor="СДВИГ"
        data-testid={`pricing-select-${plan.id}`}
        onClick={() => onSelect(plan.title)}
        className={`relative z-10 mt-8 w-full inline-flex items-center justify-center gap-2 font-display font-bold text-[11px] uppercase tracking-[0.06em] py-4 px-5 transition-colors cursor-pointer whitespace-nowrap ${
          isFeatured
            ? 'bg-[#D4FF00] text-[#0A0A0D] hover:bg-[#e1ff4d]'
            : 'bg-[#0A0A0D] text-[#F2F1EC] hover:bg-[#FF3B1F]'
        }`}
      >
        <span>Выбрать формат</span>
        <ArrowUpRight className="w-4 h-4 shrink-0" />
      </button>
    </article>
  );
}

export function PricingSection() {
  const { openLead } = useExperience();
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const handleSelectPlan = (title: string) => {
    soundEngine.playChord(1);
    openLead({ type: title });
  };

  return (
    <section
      id="pricing"
      data-section-polarity="paper"
      aria-label="Форматы работы и тарифы"
      className="relative bg-[#EBEAE6] text-[#0A0A0D] border-b border-black/12 px-4 sm:px-6 lg:px-10 lg:pr-20 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] space-y-16 md:space-y-24">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-black/14">
          <div className="space-y-2.5 max-w-[680px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF3B1F] tabular">
              06 // Тарифы
            </p>
            <h2
              className="font-display font-black tracking-[-0.04em] leading-[1.02] text-[#0A0A0D]"
              style={{ fontSize: 'clamp(2rem, 4.6vw, 4rem)', textWrap: 'balance' }}
            >
              Форматы и бюджет
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-[#0A0A0D]/72 max-w-[54ch]">
              Прозрачные вилки без скрытых строк. Фиксируем смету до старта, а в форме заявки можно
              подобрать уровень дерзости под вашу задачу.
            </p>
          </div>

          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A0A0D]/55 tabular shrink-0">
            Москва · Расчёт в ₽
          </p>
        </div>

        {/* Tariff Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {TARIFF_PLANS.map((plan) => (
            <PricingCard key={plan.id} plan={plan} onSelect={handleSelectPlan} />
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-4">
          <div className="lg:col-span-4 space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0A0A0D]/55">
              Честные ответы
            </p>
            <h3 className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] leading-tight">
              Частые вопросы
            </h3>
            <p className="text-sm leading-relaxed text-[#0A0A0D]/68 max-w-[32ch] pt-1">
              Всё, о чём обычно спрашивают до первого звонка — без воды и обещаний «магии».
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-black/14 divide-y divide-black/14">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => {
                      soundEngine.playSwitch();
                      setOpenFaqId((prev) => (prev === item.id ? null : item.id));
                    }}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-6 text-left cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono text-xs text-[#FF3B1F] tabular shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="font-display font-bold text-base sm:text-lg tracking-[-0.02em] text-[#0A0A0D] group-hover:text-[#FF3B1F] transition-colors">
                        {item.question}
                      </span>
                    </div>

                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="shrink-0 inline-flex items-center justify-center w-8 h-8 border border-black/20 text-[#0A0A0D] group-hover:border-[#FF3B1F] group-hover:text-[#FF3B1F] transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pl-8 sm:pl-10 pr-4 text-sm sm:text-base leading-relaxed text-[#0A0A0D]/76 max-w-[66ch]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
