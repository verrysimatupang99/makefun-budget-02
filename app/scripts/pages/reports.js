import {
  categoryTotals,
  dailyCashflowSeries,
  describeMonth,
  envelopeStates,
  insightCards,
  monthAsOf,
  monthTotals,
  safeToSpend,
} from '../state/budget-store.js';
import { cashflowChart, donutChart } from '../ui/charts.js';
import { sectionHeader } from '../ui/components.js';
import { escapeHtml, formatPercent, formatRupiah, formatSignedRupiah } from '../ui/format.js';
import { icon } from '../ui/icons.js';

export function renderReports() {
  const totals = monthTotals();
  const categories = categoryTotals();
  const envelopes = envelopeStates();
  const series = dailyCashflowSeries();
  const asOf = monthAsOf();
  const burn = totals.spent / Math.max(1, Number(asOf.slice(-2)));
  const savingsRate = totals.income ? (totals.income - totals.spent) / totals.income : 0;

  return `<section class="page reports-page" data-page="reports">
    <div class="page-heading slim">
      <div>
        <p class="eyebrow">laporan · ${escapeHtml(describeMonth())}</p>
        <h1>Baca bulan ini seperti laporan rumah tangga.</h1>
        <p class="lede">Bukan sekadar total: ritme, pos bocor, dan keputusan kecil berikutnya.</p>
      </div>
      <div class="heading-actions">
        <button class="ghost-button" type="button" data-action="export-csv">${icon('download', 17)} CSV</button>
        <button class="primary-button" type="button" data-action="print-page">${icon('print', 17)} Cetak laporan</button>
      </div>
    </div>

    <div class="report-kpis">
      ${reportKpi('Rata-rata keluar', `${formatRupiah(burn, { compact: true })}/hari`, 'dihitung sampai tanggal catatan terakhir', 'clock')}
      ${reportKpi('Savings rate', formatPercent(savingsRate, 1), 'sebelum transfer goals tambahan', 'leaf')}
      ${reportKpi('Aman harian', formatRupiah(safeToSpend()), 'untuk pos fleksibel sampai akhir bulan', 'shield')}
      ${reportKpi('Proyeksi akhir', formatSignedRupiah(totals.projectedEnd, { compact: true }), 'dengan tagihan berulang yang belum jatuh tempo', 'chart')}
    </div>

    <div class="report-grid">
      <article class="card report-main span-8">
        ${sectionHeader('arus kas', 'Kurva kas dan pengeluaran harian', 'Gunakan untuk melihat apakah gaji awal bulan benar-benar bertahan sampai pekan terakhir.', '')}
        ${cashflowChart(series, { markerDay: Number(asOf.slice(-2)), markerLabel: `${formatRupiah(totals.income - totals.spent, { compact: true })} kas berjalan` })}
      </article>

      <article class="card report-donut span-4">
        <div class="card-title-row"><div><p class="eyebrow">struktur belanja</p><h3>Sembilan pos</h3></div><span class="soft-badge">bulan ini</span></div>
        <div class="donut-layout vertical">
          ${donutChart(categories, { size: 176, stroke: 20 })}
          <ul class="donut-legend report-legend">
            ${categories.map((item) => `<li><i style="--dot:${item.color}"></i><span>${escapeHtml(item.name)}</span><b>${formatRupiah(item.spent, { compact: true })}</b></li>`).join('')}
          </ul>
        </div>
      </article>

      <article class="card envelope-report span-7">
        ${sectionHeader('disiplin amplop', 'Pos yang paling dekat batas', 'Rasio di atas 86% diberi warna hangat; lewat 100% berarti perlu pemindahan antarpos.', '')}
        <div class="report-table" role="table" aria-label="Disiplin amplop">
          <div class="report-row head" role="row"><span>Pos</span><span>Terpakai</span><span>Batas</span><span>Rasio</span><span>Sisa</span></div>
          ${envelopes.map((envelope) => `<div class="report-row" role="row" style="--env:${envelope.color}">
            <span><i></i>${escapeHtml(envelope.name)}</span>
            <span>${formatRupiah(envelope.spent, { compact: true })}</span>
            <span>${formatRupiah(envelope.allocated, { compact: true })}</span>
            <span class="ratio ${envelope.status}">${formatPercent(envelope.ratio)}</span>
            <span>${formatSignedRupiah(envelope.remaining, { compact: true })}</span>
          </div>`).join('')}
        </div>
      </article>

      <article class="card report-insights span-5">
        ${sectionHeader('rekomendasi', 'Tiga langkah pekan depan', 'Spesifik untuk ritme Harsanto, bukan nasihat umum.', '')}
        <div class="recommendation-list">
          ${insightCards().map((insight, index) => `<div class="recommendation ${insight.tone}">
            <b>${index + 1}</b>
            <div><strong>${escapeHtml(insight.title)}</strong><p>${escapeHtml(insight.body)}</p></div>
          </div>`).join('')}
        </div>
        <div class="print-note">
          ${icon('print', 19)}<span>Mode cetak merapikan laporan ke satu halaman ringkas untuk arsip keluarga.</span>
        </div>
      </article>
    </div>
  </section>`;
}

function reportKpi(label, value, detail, iconName) {
  return `<article class="report-kpi card"><span>${icon(iconName, 19)}</span><div><small>${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong><p>${escapeHtml(detail)}</p></div></article>`;
}
