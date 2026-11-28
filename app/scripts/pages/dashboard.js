import { familyProfile, arisanCircles } from '../data/household-data.js';
import {
  categoryTotals,
  dailyCashflowSeries,
  describeMonth,
  envelopeStates,
  insightCards,
  monthAsOf,
  monthTotals,
  nextCycleBills,
  safeToSpend,
  visibleTransactions,
} from '../state/budget-store.js';
import { cashflowChart, donutChart, progressRing } from '../ui/charts.js';
import { avatarStack, billRow, envelopeMiniCard, sectionHeader, transactionRow } from '../ui/components.js';
import { escapeHtml, formatDate, formatPercent, formatRupiah, formatSignedRupiah } from '../ui/format.js';
import { icon } from '../ui/icons.js';

export function renderDashboard() {
  const totals = monthTotals();
  const envelopes = envelopeStates();
  const series = dailyCashflowSeries();
  const asOf = monthAsOf();
  const transactions = visibleTransactions().slice(0, 5);
  const allBills = nextCycleBills();
  const bills = allBills.slice(0, 2);
  const nextBillsTotal = allBills.reduce((total, bill) => total + bill.amount, 0);
  const categories = categoryTotals().slice(0, 5);
  const tightest = [...envelopes].sort((a, b) => b.ratio - a.ratio)[0];
  const usageRatio = totals.income ? totals.spent / totals.income : 0;

  return `<section class="page dashboard-page" data-page="dashboard">
    <div class="page-heading">
      <div>
        <p class="eyebrow">${escapeHtml(describeMonth())} · diperbarui ${escapeHtml(formatDate(asOf, 'long'))}</p>
        <h1>Halo, Keluarga Harsanto.</h1>
        <p class="lede">Gaji, arisan, token listrik, dan jajan warung tercatat dalam satu meja kerja yang tenang.</p>
      </div>
      <div class="heading-actions">
        <button class="ghost-button" type="button" data-action="export-csv">${icon('download', 17)} Ekspor CSV</button>
        <a class="primary-button" href="#/catatan?add=1">${icon('plus', 17)} Catat pengeluaran</a>
      </div>
    </div>

    <div class="stat-grid four">
      ${heroStat('Aman dipakai hari ini', formatRupiah(safeToSpend()), 'tagihan dan sisa minggu', 'leaf', 'good')}
      ${heroStat('Pemasukan bulan ini', formatRupiah(totals.income, { compact: true }), 'gaji, katering, desain', 'arrow', 'neutral')}
      ${heroStat('Sudah terpakai', formatRupiah(totals.spent, { compact: true }), `${formatPercent(usageRatio)} dari pemasukan`, 'chart', 'warm')}
      ${heroStat('Proyeksi akhir bulan', formatSignedRupiah(totals.projectedEnd, { compact: true }), 'bila ritme bertahan', 'shield', totals.projectedEnd >= 0 ? 'good' : 'danger')}
    </div>

    <div class="dashboard-grid">
      <article class="card cashflow-card span-8">
        ${sectionHeader('arus kas harian', 'Napas masuk-keluar November', 'Garis menunjukkan posisi kas berjalan; batang hangat adalah pengeluaran harian.', `<a class="text-link" href="#/laporan">lihat laporan ${icon('arrow', 14)}</a>`)}
        ${cashflowChart(series, { markerDay: Number(asOf.slice(-2)), height: 226, markerLabel: `${formatRupiah(totals.income - totals.spent, { compact: true })} kas berjalan` })}
        <div class="chart-footnotes">
          <span><i class="legend-dot expense"></i>keluar harian</span>
          <span><i class="legend-dot income"></i>masuk</span>
          <span><i class="legend-line"></i>kas berjalan</span>
          <strong>Rata-rata keluar ${formatRupiah(totals.spent / Number(asOf.slice(-2)), { compact: true })}/hari</strong>
        </div>
      </article>

      <aside class="dashboard-rail span-4">
        <article class="card pulse-card">
          <div class="pulse-copy">
            <p class="eyebrow">skor napas kas</p>
            <strong>${familyProfile.cashPulseScore}</strong>
            <span>stabil, tetapi ${escapeHtml(tightest.shortName)} menipis</span>
          </div>
          <div class="pulse-ring" style="--score:${familyProfile.cashPulseScore * 3.6}deg">${progressRing(familyProfile.cashPulseScore / 100, { size: 96, stroke: 10 })}<b>${formatPercent(usageRatio)}</b></div>
        </article>

        <article class="card due-card">
          <div class="card-title-row">
            <div><p class="eyebrow">tagihan dekat</p><h3>Siklus berikutnya</h3></div>
            <a class="text-link" href="#/amplop">atur dana</a>
          </div>
          <ul class="bill-list">${bills.map(billRow).join('')}</ul>
          <div class="due-more"><span>${formatRupiah(nextBillsTotal, { compact: true })} terjadwal</span><a href="#/amplop">detail pos</a></div>
        </article>
      </aside>

      <article class="card envelope-preview span-7">
        ${sectionHeader('amplop bulan ini', 'Sembilan pos, semua punya batas', 'Amplop paling ketat muncul dulu supaya keputusan makan di luar tidak menebak-nebak.', `<a class="text-link" href="#/amplop">semua amplop ${icon('arrow', 14)}</a>`)}
        <div class="mini-envelope-grid">
          ${[...envelopes].sort((a, b) => b.ratio - a.ratio).slice(0, 4).map(envelopeMiniCard).join('')}
        </div>
      </article>

      <article class="card ledger-preview span-5">
        ${sectionHeader('catatan terakhir', 'Baru saja tercatat', 'QRIS warung, pasar, dan transfer rumah masuk otomatis ke amplopnya.', `<a class="text-link" href="#/catatan">buka buku kas ${icon('arrow', 14)}</a>`)}
        <div class="transaction-list compact">${transactions.map((tx) => transactionRow(tx)).join('')}</div>
      </article>

      <article class="card composition-card span-4">
        <div class="card-title-row">
          <div><p class="eyebrow">komposisi</p><h3>Ke mana rupiah pergi</h3></div>
          <span class="soft-badge">top 5</span>
        </div>
        <div class="donut-layout">
          ${donutChart(categories, { size: 156, stroke: 17 })}
          <ul class="donut-legend">
            ${categories.map((item) => `<li><i style="--dot:${item.color}"></i><span>${escapeHtml(item.name)}</span><b>${formatRupiah(item.spent, { compact: true })}</b></li>`).join('')}
          </ul>
        </div>
      </article>

      <article class="card arisan-card span-4">
        <div class="card-title-row">
          <div><p class="eyebrow">arisan</p><h3>Lingkar komunitas</h3></div>
          <span class="soft-badge leaf">Ratna cair Des</span>
        </div>
        <div class="arisan-list">
          ${arisanCircles.map((circle) => `<div class="arisan-item">
            <span class="arisan-icon">${icon('people', 18)}</span>
            <div><strong>${escapeHtml(circle.name)}</strong><small>${circle.members} anggota · giliran ${escapeHtml(circle.nextTurn)} · ${escapeHtml(circle.date)}</small></div>
            <b>${formatRupiah(circle.pot, { compact: true })}</b>
          </div>`).join('')}
        </div>
      </article>

      <article class="card insight-card span-4">
        <div class="card-title-row">
          <div><p class="eyebrow">catatan cerdas</p><h3>Hal yang patut dicek</h3></div>
          <span class="soft-badge sun">3 sinyal</span>
        </div>
        <div class="insight-list">
          ${insightCards().map((insight) => `<div class="insight ${insight.tone}">
            ${icon(insight.tone === 'warn' ? 'warning' : insight.tone === 'good' ? 'leaf' : 'spark', 18)}
            <div><strong>${escapeHtml(insight.title)}</strong><p>${escapeHtml(insight.body)}</p></div>
          </div>`).join('')}
        </div>
      </article>
    </div>

    <footer class="family-footnote card">
      <div>${avatarStack(familyProfile.members)}<span><b>${escapeHtml(familyProfile.name)}</b> · ${escapeHtml(familyProfile.city)}</span></div>
      <p>Data demo lokal per 28 November 2026 — semua angka dapat diubah dan disimpan di peramban ini.</p>
    </footer>
  </section>`;
}

function heroStat(label, value, detail, iconName, tone) {
  return `<article class="hero-stat tone-${tone}">
    <span>${icon(iconName, 19)}</span>
    <div><small>${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong><em>${escapeHtml(detail)}</em></div>
  </article>`;
}
