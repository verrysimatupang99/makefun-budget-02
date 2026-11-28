import { amountClass, escapeHtml, formatDate, formatPercent, formatRupiah, pluralizeDay } from './format.js';
import { icon } from './icons.js';
import { envelopeById, envelopeName } from '../state/budget-store.js';

export function statCard({ label, value, detail, tone = 'neutral', iconName = 'spark' }) {
  return `<article class="stat-card tone-${tone}">
    <div class="stat-icon">${icon(iconName, 20)}</div>
    <div>
      <p class="eyebrow">${escapeHtml(label)}</p>
      <strong class="stat-value">${escapeHtml(value)}</strong>
      <span class="stat-detail">${escapeHtml(detail)}</span>
    </div>
  </article>`;
}

export function progressTrack(ratio, tone = 'auto', label = '') {
  const percent = Math.max(0, Math.min(1, ratio)) * 100;
  const over = ratio > 1;
  return `<div class="progress-wrap" aria-label="${escapeHtml(label || `terpakai ${formatPercent(ratio)}`)}">
    <div class="progress-track ${over ? 'is-over' : ''}">
      <span class="progress-fill tone-${tone}" style="width:${over ? 100 : percent.toFixed(1)}%"></span>
    </div>
    ${over ? `<span class="progress-over">+${formatRupiah(Math.abs((ratio - 1) * 1000000), { compact: true })}</span>` : ''}
  </div>`;
}

export function envelopeChip(envelope, selected = false) {
  return `<button class="envelope-chip ${selected ? 'is-selected' : ''}" type="button" data-select-envelope="${envelope.id}" style="--chip:${envelope.color};--chip-soft:${envelope.soft}">
    ${icon(envelope.icon, 17)}
    <span>${escapeHtml(envelope.shortName)}</span>
  </button>`;
}

export function envelopeMiniCard(envelope) {
  const percent = Math.min(1, envelope.ratio) * 100;
  return `<article class="mini-envelope ${envelope.status}" style="--env:${envelope.color};--env-soft:${envelope.soft}">
    <header>
      <span class="mini-icon">${icon(envelope.icon, 19)}</span>
      <div><strong>${escapeHtml(envelope.shortName)}</strong><small>${formatPercent(envelope.ratio)} terpakai</small></div>
      <b>${formatRupiah(envelope.remaining, { compact: true })}</b>
    </header>
    <div class="mini-meter"><span style="width:${percent.toFixed(1)}%"></span></div>
    <p>${escapeHtml(envelope.note)}</p>
  </article>`;
}

export function transactionRow(tx, options = {}) {
  const envelope = tx.envelope === 'pemasukan'
    ? { color: '#4f7652', icon: 'arrow', shortName: 'Masuk' }
    : envelopeById(tx.envelope);
  const signed = tx.amount < 0 ? formatRupiah(tx.amount) : formatRupiah(tx.amount, { plus: true });
  return `<article class="transaction-row ${tx.projected ? 'is-projected' : ''}" style="--env:${envelope?.color ?? '#8f7861'}">
    <div class="transaction-date"><b>${escapeHtml(tx.date.slice(-2))}</b><span>${escapeHtml(monthShort(tx.date))}</span></div>
    <div class="transaction-icon">${icon(envelope?.icon ?? 'ledger', 18)}</div>
    <div class="transaction-main">
      <strong>${escapeHtml(tx.merchant)}</strong>
      <small>${escapeHtml(tx.note || envelopeName(tx.envelope))}</small>
    </div>
    <div class="transaction-meta">
      <span>${escapeHtml(envelope?.shortName ?? 'Lainnya')}</span>
      <small>${escapeHtml(tx.method)} · ${escapeHtml(tx.account)}</small>
    </div>
    <strong class="${amountClass(tx.amount)}">${signed}</strong>
    ${options.canDelete && tx.userAdded ? `<button class="icon-button danger" type="button" data-delete-transaction="${tx.id}" aria-label="Hapus catatan">${icon('close', 16)}</button>` : ''}
  </article>`;
}

export function billRow(bill) {
  const envelope = envelopeById(bill.envelope);
  const state = bill.paid ? 'paid' : bill.dueIn < 0 ? 'late' : bill.dueIn <= 3 ? 'soon' : 'open';
  const timing = bill.paid ? 'lunas bulan ini' : bill.dueIn < 0 ? `terlambat ${Math.abs(bill.dueIn)} hari` : pluralizeDay(bill.dueIn);
  return `<li class="bill-row ${state}" style="--env:${envelope?.color ?? '#8f7861'}">
    <button class="bill-check" type="button" data-toggle-bill="${bill.key}" aria-label="${bill.paid ? 'Tandai belum lunas' : 'Tandai lunas'}">${icon('check', 15)}</button>
    <div><strong>${escapeHtml(bill.name)}</strong><small>${bill.dueDate ? escapeHtml(formatDate(bill.dueDate)) : `tanggal ${bill.dueDay}`} · ${escapeHtml(timing)}</small></div>
    <b>${formatRupiah(bill.amount, { compact: true })}</b>
  </li>`;
}

export function sectionHeader(kicker, title, copy, action = '') {
  return `<div class="section-header">
    <div>
      <p class="eyebrow">${escapeHtml(kicker)}</p>
      <h2>${escapeHtml(title)}</h2>
      ${copy ? `<p>${escapeHtml(copy)}</p>` : ''}
    </div>
    ${action}
  </div>`;
}

export function emptyState(title, body, iconName = 'spark') {
  return `<div class="empty-state">
    <span>${icon(iconName, 26)}</span>
    <strong>${escapeHtml(title)}</strong>
    <p>${escapeHtml(body)}</p>
  </div>`;
}

export function avatarStack(names) {
  return `<div class="avatar-stack" aria-label="Anggota keluarga">${names.map((name) => `<span title="${escapeHtml(name)}">${escapeHtml(initials(name))}</span>`).join('')}</div>`;
}

export function monthShort(dateText) {
  return formatDate(dateText).split(' ')[1] ?? '';
}

function initials(name) {
  return name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

export function statusLabel(status) {
  return {
    calm: 'longgar',
    steady: 'stabil',
    tight: 'menipis',
    over: 'lewat batas',
  }[status] ?? status;
}
