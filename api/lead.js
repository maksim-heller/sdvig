/**
 * Serverless / Express handler for POST /api/lead.
 * Reads Telegram credentials strictly from server environment variables.
 */

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map();

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeField(value, maxLen = 200) {
  if (typeof value !== 'string') return '';
  // Strip control characters except newlines/tabs, normalize trim & clamp length
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return String(req.ip || req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

function checkRateLimit(ip, now = Date.now()) {
  // Prune stale buckets occasionally to bound memory usage
  if (rateBuckets.size > 500) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (now - entry.windowStart > RATE_WINDOW_MS) {
        rateBuckets.delete(key);
      }
    }
  }

  const current = rateBuckets.get(ip);
  if (!current || now - current.windowStart > RATE_WINDOW_MS) {
    rateBuckets.set(ip, { windowStart: now, count: 1 });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (current.count >= RATE_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - current.windowStart)) / 1000));
    return { allowed: false, retryAfterSec };
  }

  current.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function formatTelegramMessage(lead) {
  const lines = [
    '<b>Новая заявка — СДВИГ</b>',
    '',
    `<b>Имя:</b> ${escapeHtml(lead.name)}`,
    lead.phone ? `<b>Телефон:</b> ${escapeHtml(lead.phone)}` : null,
    lead.contact ? `<b>Telegram / Email:</b> ${escapeHtml(lead.contact)}` : null,
    `<b>Формат:</b> ${escapeHtml(lead.format || 'Не указан')}`,
    `<b>Уровень дерзости:</b> ${escapeHtml(String(lead.intensity || '3'))} / 5`,
    lead.estimate ? `<b>Вилка бюджета:</b> ${escapeHtml(lead.estimate)}` : null,
    lead.promo ? `<b>Промокод:</b> ${escapeHtml(lead.promo)}` : null,
    lead.brief ? `\n<b>Идея:</b>\n${escapeHtml(lead.brief)}` : null,
  ].filter((line) => line !== null);

  return lines.join('\n');
}

export default async function leadHandler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Метод не поддерживается' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};

  // Honeypot trap: silently accept bot submissions without sending notifications
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({ ok: true });
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({
      ok: false,
      error: 'Слишком много запросов. Попробуйте снова через несколько минут.',
    });
  }

  const name = sanitizeField(body.name, 80);
  const phone = sanitizeField(body.phone, 40);
  const contact = sanitizeField(body.contact, 120);
  const format = sanitizeField(body.format, 80);
  const estimate = sanitizeField(body.estimate, 80);
  const promo = sanitizeField(body.promo, 40);
  const brief = sanitizeField(body.brief, 800);
  const intensityRaw = Number(body.intensity);
  const intensity = Number.isFinite(intensityRaw)
    ? Math.min(5, Math.max(1, Math.round(intensityRaw)))
    : 3;

  if (name.length < 2) {
    return res.status(400).json({ ok: false, error: 'Укажите имя (минимум 2 символа).' });
  }

  const hasPhone = phone.replace(/\D/g, '').length >= 7;
  const hasContact = contact.length >= 3;
  if (!hasPhone && !hasContact) {
    return res.status(400).json({
      ok: false,
      error: 'Укажите телефон или Telegram / Email для связи.',
    });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(200).json({
      ok: true,
      demo: true,
      message: 'Telegram env not configured',
    });
  }

  const text = formatTelegramMessage({
    name,
    phone,
    contact,
    format,
    intensity,
    estimate,
    promo,
    brief,
  });

  try {
    const tgResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (!tgResponse.ok) {
      return res.status(502).json({
        ok: false,
        error: 'Не удалось доставить заявку в Telegram. Попробуйте позже.',
      });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({
      ok: false,
      error: 'Сервис уведомлений временно недоступен. Попробуйте позже.',
    });
  }
}
