export type LeadFormatId = 'promo' | 'flagship' | 'rnd';

export interface LeadFormatConfig {
  id: LeadFormatId;
  label: string;
  presetName: string;
  baseMin: number;
  baseMax: number;
  timeline: string;
}

export const LEAD_FORMATS: LeadFormatConfig[] = [
  {
    id: 'promo',
    label: 'Промо-сайт',
    presetName: 'СПРИНТ / ПРОМО',
    baseMin: 280_000,
    baseMax: 420_000,
    timeline: '2–3 недели',
  },
  {
    id: 'flagship',
    label: 'Флагман-портфолио',
    presetName: 'ФЛАГМАН / СТУДИЯ',
    baseMin: 650_000,
    baseMax: 920_000,
    timeline: '4–7 недель',
  },
  {
    id: 'rnd',
    label: 'R&D / Инсталляция',
    presetName: 'ЛАБОРАТОРИЯ / R&D',
    baseMin: 1_200_000,
    baseMax: 1_750_000,
    timeline: 'от 8 недель',
  },
];

export const BOLDNESS_LABELS: Record<number, string> = {
  1: 'Спокойная роскошь',
  2: 'Уверенный характер',
  3: 'Кинетический баланс',
  4: 'Дерзкий сдвиг',
  5: 'Полный разнос и звук',
};

export const SECRET_PROMO_CODE = 'СДВИГ-404';

const INTENSITY_MULTIPLIERS: Record<number, number> = {
  1: 0.85,
  2: 0.94,
  3: 1.0,
  4: 1.18,
  5: 1.38,
};

/** Formats an integer ruble amount with non-breaking space grouping. */
export function formatRubles(amount: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  return `${String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
}

/** Rounds ruble estimate to clean 10 000 ₽ steps for realistic commercial quotes. */
function roundToTenThousand(amount: number): number {
  return Math.round(amount / 10_000) * 10_000;
}

/** Resolves LeadFormatId from preset label passed by pricing cards or case modals. */
export function resolveFormatFromPreset(preset?: string): LeadFormatId {
  if (!preset) return 'flagship';
  const norm = preset.toLowerCase();
  if (norm.includes('спринт') || norm.includes('промо') || norm.includes('фестивал')) {
    return 'promo';
  }
  if (
    norm.includes('лаборатор') ||
    norm.includes('r&d') ||
    norm.includes('инвест') ||
    norm.includes('инсталляц') ||
    norm.includes('deeptech') ||
    norm.includes('конфигуратор')
  ) {
    return 'rnd';
  }
  return 'flagship';
}

export interface BudgetEstimate {
  min: number;
  max: number;
  discountApplied: boolean;
  formatted: string;
}

/** Dynamically calculates budget range in ₽ based on format, boldness level (1..5), and promo code. */
export function computeBudgetRange(
  formatId: LeadFormatId,
  intensity: number,
  promoCode = ''
): BudgetEstimate {
  const cfg = LEAD_FORMATS.find((f) => f.id === formatId) ?? LEAD_FORMATS[1];
  const clampedLevel = Math.min(5, Math.max(1, Math.round(Number.isFinite(intensity) ? intensity : 3)));
  const mult = INTENSITY_MULTIPLIERS[clampedLevel] ?? 1.0;
  const discountApplied = promoCode.trim().toUpperCase() === SECRET_PROMO_CODE;
  const discountFactor = discountApplied ? 0.9 : 1.0;

  const min = roundToTenThousand(cfg.baseMin * mult * discountFactor);
  const max = roundToTenThousand(cfg.baseMax * mult * discountFactor);

  return {
    min,
    max,
    discountApplied,
    formatted: `${formatRubles(min).replace(' ₽', '')} – ${formatRubles(max)}`,
  };
}

export interface LeadValidationInput {
  name: string;
  phone: string;
  contact: string;
}

export function validateLeadInput(input: LeadValidationInput): string | null {
  if (!input.name.trim() || input.name.trim().length < 2) {
    return 'Представьтесь, пожалуйста — хотя бы имя.';
  }
  const hasPhone = input.phone.trim().replace(/\D/g, '').length >= 7;
  const hasContact = input.contact.trim().length >= 3;
  if (!hasPhone && !hasContact) {
    return 'Укажите телефон или Telegram / Email, чтобы мы могли ответить.';
  }
  return null;
}
