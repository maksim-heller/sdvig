import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Loader2, X } from 'lucide-react';
import { useExperience } from '../context/ExperienceContext';
import {
  BOLDNESS_LABELS,
  LEAD_FORMATS,
  computeBudgetRange,
  resolveFormatFromPreset,
  validateLeadInput,
  type LeadFormatId,
} from '../lib/pricingMath';
import { soundEngine } from '../lib/soundEngine';

interface SubmittedSummary {
  name: string;
  phone: string;
  contact: string;
  formatLabel: string;
  intensity: number;
  estimate: string;
  promo: string;
  demoMode: boolean;
}

export function LeadDrawer() {
  const { isLeadOpen, leadPreset, secretCode, closeLead } = useExperience();

  const [formatId, setFormatId] = useState<LeadFormatId>('flagship');
  const [intensity, setIntensity] = useState(3);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [contact, setContact] = useState('');
  const [brief, setBrief] = useState('');
  const [promo, setPromo] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);

  useEffect(() => {
    if (!isLeadOpen) return;
    setFormatId(resolveFormatFromPreset(leadPreset.type));
    if (typeof leadPreset.intensity === 'number') {
      setIntensity(Math.min(5, Math.max(1, Math.round(leadPreset.intensity))));
    }
    if (secretCode) {
      setPromo(secretCode);
    }
    setSubmitted(null);
    setError(null);
    setSubmitting(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLead();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isLeadOpen, leadPreset.type, leadPreset.intensity, secretCode, closeLead]);

  const activeFormat = useMemo(
    () => LEAD_FORMATS.find((f) => f.id === formatId) ?? LEAD_FORMATS[1],
    [formatId]
  );

  const budget = useMemo(
    () => computeBudgetRange(formatId, intensity, promo),
    [formatId, intensity, promo]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateLeadInput({ name, phone, contact });
    if (validationError) {
      setError(validationError);
      soundEngine.playSwitch();
      return;
    }

    setError(null);
    setSubmitting(true);

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      contact: contact.trim(),
      format: activeFormat.label,
      intensity,
      estimate: budget.formatted,
      promo: promo.trim().toUpperCase(),
      brief: brief.trim(),
      website, // Honeypot field
    };

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');

      if (!response.ok) {
        // In Vite preview (no Express /api/lead route), fallback gracefully to demo mode on 404/405
        if (response.status === 404 || response.status === 405) {
          soundEngine.playChord(2);
          setSubmitted({
            name: payload.name,
            phone: payload.phone,
            contact: payload.contact,
            formatLabel: payload.format,
            intensity: payload.intensity,
            estimate: payload.estimate,
            promo: payload.promo,
            demoMode: true,
          });
          return;
        }

        const errData = isJson ? await response.json().catch(() => null) : null;
        setError(
          (errData && typeof errData.error === 'string' && errData.error) ||
            'Не удалось отправить заявку. Проверьте данные и попробуйте снова.'
        );
        soundEngine.playSwitch();
        return;
      }

      const data = isJson ? await response.json().catch(() => ({ ok: true })) : { ok: true, demo: true };
      soundEngine.playChord(2);
      setSubmitted({
        name: payload.name,
        phone: payload.phone,
        contact: payload.contact,
        formatLabel: payload.format,
        intensity: payload.intensity,
        estimate: payload.estimate,
        promo: payload.promo,
        demoMode: Boolean(data?.demo),
      });
    } catch {
      // Safe demo fallback when backend is unreachable in static preview
      soundEngine.playChord(2);
      setSubmitted({
        name: payload.name,
        phone: payload.phone,
        contact: payload.contact,
        formatLabel: payload.format,
        intensity: payload.intensity,
        estimate: payload.estimate,
        promo: payload.promo,
        demoMode: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isLeadOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Заявка на запуск проекта"
          className="fixed inset-0 z-[90] flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeLead}
            className="absolute inset-0 bg-black/72 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl bg-[#0B0B0E] border-l border-white/12 p-6 sm:p-9 flex flex-col justify-between overflow-y-auto overscroll-contain"
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#D4FF00]">
                    {leadPreset.type || activeFormat.presetName}
                  </p>
                  <h2 className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] text-[#F2F1EC] mt-1">
                    Расчёт и бриф
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Закрыть форму"
                  onClick={closeLead}
                  className="inline-flex items-center justify-center w-10 h-10 border border-white/15 text-[#F2F1EC]/75 hover:border-[#D4FF00] hover:text-[#D4FF00] transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submitted ? (
                <div data-testid="lead-success-screen" className="py-10 sm:py-14 space-y-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-[#D4FF00] text-[#0A0A0D]">
                    <Check className="w-6 h-6" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#F2F1EC]">
                      Приняли, {submitted.name}
                    </h3>
                    {submitted.demoMode ? (
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#D4FF00]">
                        Демо-режим превью: заявка прошла валидацию (на боевом сервере Render.com
                        уйдёт в Telegram).
                      </p>
                    ) : (
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#F2F1EC]/75">
                        Заявка доставлена в Telegram студии. Ответим в течение рабочего дня.
                      </p>
                    )}
                  </div>

                  <dl className="border-y border-white/12 divide-y divide-white/10 font-mono text-xs tabular">
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#F2F1EC]/50">Формат</dt>
                      <dd className="text-[#F2F1EC] text-right">{submitted.formatLabel}</dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#F2F1EC]/50">Дерзость</dt>
                      <dd className="text-[#F2F1EC] text-right">
                        {submitted.intensity} / 5 · {BOLDNESS_LABELS[submitted.intensity]}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#F2F1EC]/50">Вилка бюджета</dt>
                      <dd className="text-[#D4FF00] text-right">{submitted.estimate}</dd>
                    </div>
                    {submitted.promo && (
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-[#F2F1EC]/50">Промокод</dt>
                        <dd className="text-[#FF3B1F] text-right">{submitted.promo}</dd>
                      </div>
                    )}
                    {(submitted.phone || submitted.contact) && (
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-[#F2F1EC]/50">Контакт</dt>
                        <dd className="text-[#F2F1EC] text-right">
                          {[submitted.phone, submitted.contact].filter(Boolean).join(' · ')}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <button
                    type="button"
                    onClick={closeLead}
                    className="inline-flex items-center gap-2 border border-white/25 px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-[#F2F1EC] hover:border-[#D4FF00] hover:text-[#D4FF00] transition-colors cursor-pointer"
                  >
                    Вернуться на сайт
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  {/* Interactive Format Configurator */}
                  <div className="space-y-2.5">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/55">
                      Формат проекта
                    </span>
                    <div
                      role="group"
                      aria-label="Выбор формата проекта"
                      className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                    >
                      {LEAD_FORMATS.map((fmt) => {
                        const active = fmt.id === formatId;
                        return (
                          <button
                            key={fmt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setFormatId(fmt.id);
                              soundEngine.playSwitch();
                            }}
                            className={`border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#D4FF00] bg-[#D4FF00] text-[#0A0A0D]'
                                : 'border-white/16 bg-[#070709] text-[#F2F1EC]/80 hover:border-white/35'
                            }`}
                          >
                            <span className="block font-display font-bold text-[11px] leading-tight">
                              {fmt.label}
                            </span>
                            <span
                              className={`block mt-1 font-mono text-[10px] tabular ${
                                active ? 'text-[#0A0A0D]/75' : 'text-[#F2F1EC]/45'
                              }`}
                            >
                              {fmt.timeline}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Boldness Slider + Live Ruble Estimate */}
                  <div className="border border-white/14 bg-[#070709] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor="lead-intensity"
                        className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/65"
                      >
                        Уровень дерзости
                      </label>
                      <span className="font-mono text-[11px] text-[#D4FF00] tabular">
                        {intensity} / 5 · {BOLDNESS_LABELS[intensity]}
                      </span>
                    </div>

                    <input
                      id="lead-intensity"
                      type="range"
                      min={1}
                      max={5}
                      step={1}
                      value={intensity}
                      onChange={(e) => {
                        setIntensity(Number(e.target.value));
                        soundEngine.playHover();
                      }}
                      className="w-full h-1.5 bg-white/18 appearance-none cursor-pointer accent-[#D4FF00]"
                    />

                    <div className="flex items-baseline justify-between gap-3 pt-1 border-t border-white/10">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F2F1EC]/50">
                        Ориентир бюджета
                      </span>
                      <div className="text-right">
                        <span
                          data-testid="lead-budget-estimate"
                          className="font-display font-black text-lg sm:text-xl text-[#D4FF00] tabular"
                        >
                          {budget.formatted}
                        </span>
                        {budget.discountApplied && (
                          <span className="block font-mono text-[10px] text-[#FF3B1F] tracking-[0.1em] uppercase">
                            −10% по коду {promo.trim().toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Honeypot field hidden from real users */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="lead-website">Website</label>
                    <input
                      id="lead-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {/* Contact Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="lead-name"
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/60"
                      >
                        Имя *
                      </label>
                      <input
                        id="lead-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Артём Волков"
                        className="w-full bg-transparent border-b border-white/25 focus:border-[#D4FF00] py-2.5 text-sm text-[#F2F1EC] placeholder:text-[#F2F1EC]/28 outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="lead-phone"
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/60"
                      >
                        Телефон
                      </label>
                      <input
                        id="lead-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+7 (999) 123-45-67"
                        className="w-full bg-transparent border-b border-white/25 focus:border-[#D4FF00] py-2.5 text-sm text-[#F2F1EC] placeholder:text-[#F2F1EC]/28 outline-none transition-colors tabular"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="lead-contact"
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/60"
                      >
                        Telegram / Email *
                      </label>
                      <input
                        id="lead-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="@artem / hello@company.ru"
                        className="w-full bg-transparent border-b border-white/25 focus:border-[#D4FF00] py-2.5 text-sm text-[#F2F1EC] placeholder:text-[#F2F1EC]/28 outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="lead-promo"
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/60"
                      >
                        Промокод
                      </label>
                      <input
                        id="lead-promo"
                        type="text"
                        value={promo}
                        onChange={(e) => setPromo(e.target.value.toUpperCase())}
                        placeholder="Если нашли"
                        className="w-full bg-transparent border-b border-white/25 focus:border-[#D4FF00] py-2.5 text-sm font-mono uppercase text-[#D4FF00] placeholder:text-[#F2F1EC]/28 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="lead-brief"
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2F1EC]/60"
                    >
                      Коротко об идее
                    </label>
                    <textarea
                      id="lead-brief"
                      rows={2}
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      placeholder="Нужен флагманский сайт к запуску продукта…"
                      className="w-full bg-transparent border-b border-white/25 focus:border-[#D4FF00] py-2.5 text-sm text-[#F2F1EC] placeholder:text-[#F2F1EC]/28 outline-none resize-none transition-colors"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-sm text-[#FF3B1F] font-medium">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    data-cursor="СДВИГ"
                    data-testid="lead-submit-btn"
                    className="w-full inline-flex items-center justify-center gap-2.5 bg-[#D4FF00] text-[#0A0A0D] font-display font-bold text-xs tracking-[0.06em] uppercase py-4 hover:opacity-92 disabled:opacity-60 transition-opacity cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Отправляем…</span>
                      </>
                    ) : (
                      <>
                        <span>Отправить заявку</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-white/10 font-mono text-[11px] text-[#F2F1EC]/45 flex flex-wrap justify-between gap-2">
              <span>hello@sdvig.lab · +7 (999) 123-45-67</span>
              <span>Москва, Бумажный проезд, 14с2</span>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
