import {
  allTransactions,
  describeMonth,
  envelopeStates,
  getBudgetState,
  monthTotals,
  upcomingBills,
} from '../state/budget-store.js';
import { billRow, sectionHeader, statusLabel, transactionRow } from '../ui/components.js';
import { escapeHtml, formatPercent, formatRupiah } from '../ui/format.js';
import { icon } from '../ui/icons.js';

let activeFilter = 'all';

export function renderEnvelopes() {
  const states = envelopeStates();
  const totals = monthTotals();
  const filtered = states.filter((envelope) => {
    if (activeFilter === 'attention') return envelope.status === 'tight' || envelope.status === 'over';
    if (activeFilter === 'steady') return envelope.status === 'steady' || envelope.status === 'calm';
    return true;
  });
  const selected = states.find((envelope) => envelope.id === getBudgetState().selectedEnvelope) ?? states[0];
  const selectedTransactions = allTransactions().filter((tx) => tx.envelope === selected.id).slice(-6).reverse();
  const linkedBills = upcomingBills().filter((bill) => bill.envelope === selected.id);

  return `<section class="page envelopes-page" data-page="envelopes">
    <div class="page-heading slim">
      <div>
        <p class="eyebrow">amplop digital · ${escapeHtml(describeMonth())}</p>
        <h1>Batas belanja yang bisa digeser, bukan ditebak.</h1>
        <p class="lede">Ubah alokasi kecil tanpa menghapus sejarah; sisa tiap pos langsung terlihat.</p>
      </div>
      <div class="heading-actions">
        <button class="ghost-button" type="button" data-action="reset-demo">${icon('refresh', 17)} Muat ulang contoh</button>
        <a class="primary-button" href="#/catatan?add=1">${icon('plus', 17)} Catat belanja</a>
      </div>
    </div>

    <div class="allocation-strip card">
      <div><small>total dialokasikan</small><strong>${formatRupiah(totals.allocated)}</strong><span>${formatPercent(totals.income ? totals.allocated / totals.income : 0)} dari pemasukan</span></div>
      <div><small>sudah keluar</small><strong>${formatRupiah(totals.spent)}</strong><span>${formatPercent(totals.allocated ? totals.spent / totals.allocated : 0)} batas terpakai</span></div>
      <div><small>sisa amplop</small><strong>${formatRupiah(totals.remaining)}</strong><span>termasuk pos tetap rumah</span></div>
      <div><small>belum diamplopkan</small><strong>${formatRupiah(totals.unassigned)}</strong><span>ruang untuk goals dan dana darurat</span></div>
    </div>

    <div class="filter-row" role="toolbar" aria-label="Saring amplop">
      ${filterButton('all', 'Semua amplop', states.length)}
      ${filterButton('attention', 'Perlu perhatian', states.filter((item) => item.status === 'tight' || item.status === 'over').length)}
      ${filterButton('steady', 'Masih stabil', states.filter((item) => item.status === 'steady' || item.status === 'calm').length)}
    </div>

    <div class="envelope-layout">
      <div class="envelope-card-grid">
        ${filtered.map((envelope) => envelopeCard(envelope, envelope.id === selected.id)).join('')}
      </div>

      <aside class="card envelope-detail" style="--env:${selected.color};--env-soft:${selected.soft}">
        <div class="detail-hero">
          <span class="detail-icon">${icon(selected.icon, 28)}</span>
          <div><p class="eyebrow">amplop terpilih</p><h2>${escapeHtml(selected.name)}</h2><p>${escapeHtml(selected.note)}</p></div>
        </div>
        <div class="detail-numbers">
          <div><small>batas</small><strong>${formatRupiah(selected.allocated)}</strong></div>
          <div><small>terpakai</small><strong>${formatRupiah(selected.spent)}</strong></div>
          <div><small>sisa</small><strong>${formatRupiah(selected.remaining)}</strong></div>
        </div>
        <div class="detail-meter"><span style="width:${Math.min(100, selected.ratio * 100).toFixed(1)}%"></span></div>
        <p class="detail-verdict">${verdictCopy(selected)}</p>
        <div class="detail-actions">
          <button type="button" class="small-button" data-adjust="${selected.id}:-100000">${icon('minus', 15)} Rp100rb</button>
          <button type="button" class="small-button" data-adjust="${selected.id}:100000">${icon('plus', 15)} Rp100rb</button>
        </div>
        ${linkedBills.length ? `<div class="linked-bills"><h3>Tagihan terkait</h3><ul class="bill-list">${linkedBills.map(billRow).join('')}</ul></div>` : ''}
        <div class="detail-transactions">
          <h3>Catatan di amplop ini</h3>
          ${selectedTransactions.length ? `<div class="transaction-list compact">${selectedTransactions.map((tx) => transactionRow(tx)).join('')}</div>` : '<p class="muted-copy">Belum ada pengeluaran pada bulan ini.</p>'}
        </div>
      </aside>
    </div>
  </section>`;
}

export function setEnvelopeFilter(filter) {
  activeFilter = filter;
}

export function getEnvelopeFilter() {
  return activeFilter;
}

function filterButton(id, label, count) {
  return `<button class="filter-pill ${activeFilter === id ? 'is-active' : ''}" type="button" data-envelope-filter="${id}">${escapeHtml(label)}<span>${count}</span></button>`;
}

function envelopeCard(envelope, selected) {
  const percent = Math.min(1, envelope.ratio) * 100;
  return `<article class="envelope-card ${selected ? 'is-selected' : ''} status-${envelope.status}" data-envelope="${envelope.id}" style="--env:${envelope.color};--env-soft:${envelope.soft}">
    <button class="envelope-select" type="button" data-select-envelope="${envelope.id}" aria-label="Buka detail ${escapeHtml(envelope.name)}">
      <header>
        <span class="envelope-icon">${icon(envelope.icon, 22)}</span>
        <div><strong>${escapeHtml(envelope.name)}</strong><small>${escapeHtml(envelope.note)}</small></div>
        <em>${statusLabel(envelope.status)}</em>
      </header>
      <div class="envelope-figures">
        <div><small>terpakai</small><b>${formatRupiah(envelope.spent, { compact: true })}</b></div>
        <div><small>batas</small><b>${formatRupiah(envelope.allocated, { compact: true })}</b></div>
        <div><small>sisa</small><b>${formatRupiah(envelope.remaining, { compact: true })}</b></div>
      </div>
      <div class="envelope-meter"><span style="width:${percent.toFixed(1)}%"></span></div>
    </button>
    <footer>
      <span>${formatPercent(envelope.ratio)}</span>
      <div>
        <button class="tiny-adjust" type="button" data-adjust="${envelope.id}:-100000" aria-label="Kurangi alokasi ${escapeHtml(envelope.name)} Rp100 ribu">−100rb</button>
        <button class="tiny-adjust" type="button" data-adjust="${envelope.id}:100000" aria-label="Tambah alokasi ${escapeHtml(envelope.name)} Rp100 ribu">+100rb</button>
      </div>
    </footer>
  </article>`;
}

function verdictCopy(envelope) {
  if (envelope.status === 'over') return `Amplop ini sudah lewat ${formatRupiah(Math.abs(envelope.remaining))}. Geser dari pos lain sebelum mencatat belanja berikutnya.`;
  if (envelope.status === 'tight') return `Sisa ${formatRupiah(envelope.remaining)} harus cukup sampai akhir bulan; prioritaskan kebutuhan yang sudah dijadwalkan.`;
  if (envelope.status === 'steady') return `Ritme terpakai ${formatPercent(envelope.ratio)} masih sejalan dengan tanggal berjalan.`;
  return `Pos ini masih longgar. Jangan buru-buru dipakai — sisa dapat menguatkan goals akhir bulan.`;
}
