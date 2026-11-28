export function formatRupiah(value, options = {}) {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : options.plus && value > 0 ? '+' : '';
  if (options.compact && abs >= 1000000) {
    const millions = abs / 1000000;
    const digits = millions >= 10 ? 1 : 2;
    return `${sign}Rp${trimNumber(millions.toFixed(digits))}jt`;
  }
  if (options.compact && abs >= 1000) {
    return `${sign}Rp${Math.round(abs / 1000)}rb`;
  }
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
}

export function formatSignedRupiah(value, options = {}) {
  return formatRupiah(value, { ...options, plus: true });
}

export function formatPercent(value, digits = 0) {
  return `${(value * 100).toLocaleString('id-ID', { maximumFractionDigits: digits })}%`;
}

export function formatDate(dateText, style = 'short') {
  const date = new Date(`${dateText}T12:00:00`);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: style === 'long' ? 'numeric' : undefined,
    weekday: style === 'long' ? 'long' : undefined,
  }).format(date);
}

export function formatDayMonth(day, monthKey) {
  return formatDate(`${monthKey}-${String(day).padStart(2, '0')}`);
}

export function trimNumber(text) {
  return text.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1').replace('.', ',');
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function amountClass(value) {
  return value < 0 ? 'amount amount-out' : 'amount amount-in';
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function pluralizeDay(count) {
  if (count === 0) return 'hari ini';
  if (count === 1) return 'besok';
  if (count < 0) return `${Math.abs(count)} hari lalu`;
  return `${count} hari lagi`;
}
