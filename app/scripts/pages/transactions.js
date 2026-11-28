import { accounts, paymentMethods } from '../data/household-data.js';
import {
  categoryTotals,
  describeMonth,
  envelopeStates,
  getBudgetState,
  monthTotals,
  visibleTransactions,
} from '../state/budget-store.js';
import { emptyState, sectionHeader, transactionRow } from '../ui/components.js';
import { escapeHtml, formatRupiah } from '../ui/format.js';
import { icon } from '../ui/icons.js';

export function renderTransactions(options = {}) {
  const state = getBudgetState();
  const transactions = visibleTransactions();
  const totals = monthTotals();
  const categories = categoryTotals().slice(0, 4);
  const filters = state.transactionFilters;
  const queryValue = filters.query;

  return `<section class="page transactions-page" data-page="transactions">
    <div class="page-heading slim">
      <div>
        <p class="eyebrow">buku kas · ${escapeHtml(describeMonth())}</p>
        <h1>Setiap rupiah punya jejak.</h1>
        <p class="lede">Cari warung, metode bayar, atau catatan kecil; tambah transaksi tanpa meninggalkan halaman.</p>
      </div>
      <div class="heading-actions">
        <button class="ghost-button" type="button" data-action="print-page">${icon('print', 17)} Cetak</button>
        <button class="primary-button" type="button" data-open-add-transaction>${icon('plus', 17)} Catat transaksi</button>
      </div>
    </div>

    <div class="ledger-layout">
      <div class="ledger-main">
        <article class="card ledger-tools">
          <label class="search-field">${icon('search', 18)}<span class="sr-only">Cari catatan</span><input type="search" data-filter-input="query" value="${escapeHtml(queryValue)}" placeholder="Cari warung, pasar, token, arisan…"></label>
          <label><span>Amplop</span><select data-filter-input="envelope">
            <option value="all">Semua amplop</option>
            ${envelopeStates().map((envelope) => `<option value="${envelope.id}" ${filters.envelope === envelope.id ? 'selected' : ''}>${escapeHtml(envelope.name)}</option>`).join('')}
          </select></label>
          <label><span>Metode</span><select data-filter-input="method">
            <option value="all">Semua metode</option>
            ${paymentMethods.map((method) => `<option value="${method}" ${filters.method === method ? 'selected' : ''}>${escapeHtml(method)}</option>`).join('')}
          </select></label>
          <div class="type-toggle" role="group" aria-label="Jenis transaksi">
            ${typeButton('all', 'Semua', filters.type)}
            ${typeButton('expense', 'Keluar', filters.type)}
            ${typeButton('income', 'Masuk', filters.type)}
          </div>
        </article>

        <article class="card transaction-table-card">
          ${sectionHeader(`${transactions.length} catatan`, 'Mutasi rumah tangga', 'Diurutkan dari tanggal terbaru; catatan buatan sendiri bisa dihapus.', `<button class="text-link button-reset" type="button" data-action="export-csv">unduh CSV ${icon('download', 14)}</button>`)}
          <div class="transaction-list full">
            ${transactions.length ? transactions.map((tx) => transactionRow(tx, { canDelete: true })).join('') : emptyState('Tidak ada catatan cocok', 'Longgarkan kata kunci atau pilih semua amplop untuk melihat mutasi bulan ini.', 'search')}
          </div>
        </article>
      </div>

      <aside class="ledger-side">
        <article class="card month-ledger-summary">
          <p class="eyebrow">rekap bulan</p>
          <h2>${formatRupiah(totals.spent)}</h2>
          <p>keluar dari ${formatRupiah(totals.income)} pemasukan. Sisa bersih sementara ${formatRupiah(totals.income - totals.spent)}.</p>
          <div class="summary-split">
            <div><small>masuk</small><strong>${formatRupiah(totals.income, { compact: true })}</strong></div>
            <div><small>keluar</small><strong>${formatRupiah(totals.spent, { compact: true })}</strong></div>
          </div>
        </article>

        <article class="card top-spend-card">
          <div class="card-title-row"><div><p class="eyebrow">pos terbesar</p><h3>Empat teratas</h3></div><span class="soft-badge">live</span></div>
          <div class="top-spend-list">
            ${categories.map((item, index) => `<div class="top-spend-item" style="--env:${item.color}">
              <b>${index + 1}</b><span>${escapeHtml(item.name)}</span><strong>${formatRupiah(item.spent, { compact: true })}</strong>
              <div class="mini-meter"><i style="width:${Math.min(100, item.ratio * 100).toFixed(1)}%"></i></div>
            </div>`).join('')}
          </div>
        </article>

        <article class="card account-card">
          <div class="card-title-row"><div><p class="eyebrow">sumber dana</p><h3>Dompet tercatat</h3></div></div>
          <ul>${accounts.map((account) => `<li><span></span>${escapeHtml(account)}</li>`).join('')}</ul>
        </article>
      </aside>
    </div>
    ${options.showAdd ? transactionForm() : ''}
  </section>`;
}

function typeButton(value, label, active) {
  return `<button type="button" class="type-pill ${active === value ? 'is-active' : ''}" data-filter-type="${value}">${escapeHtml(label)}</button>`;
}

function transactionForm() {
  const state = getBudgetState();
  const today = `${state.month}-28`;
  return `<div class="modal-backdrop" data-close-modal>
    <form class="transaction-modal" data-add-transaction-form aria-label="Catat transaksi baru">
      <header>
        <div><p class="eyebrow">catatan baru</p><h2>Catat transaksi</h2><p>Masukkan apa adanya; amplop dan grafik langsung berhitung ulang.</p></div>
        <button class="icon-button" type="button" data-close-modal aria-label="Tutup formulir">${icon('close', 18)}</button>
      </header>
      <div class="form-grid">
        <label class="wide"><span>Nama transaksi</span><input name="merchant" required maxlength="72" value="Warung sayur dekat rumah"></label>
        <label><span>Jenis</span><select name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></label>
        <label><span>Jumlah (Rp)</span><input name="amount" required inputmode="numeric" pattern="[0-9.]*" value="75000"></label>
        <label><span>Tanggal</span><input name="date" type="date" value="${today}" min="${state.month}-01" max="${state.month}-30"></label>
        <label><span>Amplop</span><select name="envelope">${envelopeStates().map((envelope) => `<option value="${envelope.id}">${escapeHtml(envelope.name)}</option>`).join('')}</select></label>
        <label><span>Metode</span><select name="method">${paymentMethods.map((method) => `<option>${escapeHtml(method)}</option>`).join('')}</select></label>
        <label><span>Akun</span><select name="account">${accounts.map((account) => `<option>${escapeHtml(account)}</option>`).join('')}</select></label>
        <label class="wide"><span>Catatan kecil</span><input name="note" maxlength="96" value="dibayar QRIS, struk ada di laci dapur"></label>
      </div>
      <footer>
        <button class="ghost-button" type="button" data-close-modal>Batal</button>
        <button class="primary-button" type="submit">${icon('check', 17)} Simpan catatan</button>
      </footer>
    </form>
  </div>`;
}
