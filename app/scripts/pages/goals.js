import { goalStates, monthTotals } from '../state/budget-store.js';
import { progressRing, weeklyBars } from '../ui/charts.js';
import { sectionHeader } from '../ui/components.js';
import { escapeHtml, formatPercent, formatRupiah, formatSignedRupiah } from '../ui/format.js';
import { icon } from '../ui/icons.js';

export function renderGoals() {
  const goals = goalStates();
  const totals = monthTotals();
  const featured = goals[1];
  const monthlyGoalFunding = goals.reduce((sum, goal) => sum + goal.monthly, 0);
  const weeks = [
    { label: 'Mgg 1', income: 16950000, expense: 8120000 },
    { label: 'Mgg 2', income: 0, expense: 3110000 },
    { label: 'Mgg 3', income: 1500000, expense: 2550000 },
    { label: 'Mgg 4', income: 0, expense: 2260000 },
  ];

  return `<section class="page goals-page" data-page="goals">
    <div class="page-heading slim">
      <div>
        <p class="eyebrow">goals & rencana</p>
        <h1>Target besar dipecah jadi transfer kecil.</h1>
        <p class="lede">Setiap goal punya tenggat, ritme bulanan, dan konsekuensi jika kas bulan ini berubah.</p>
      </div>
      <div class="heading-actions">
        <button class="ghost-button" type="button" data-action="print-page">${icon('print', 17)} Cetak rencana</button>
        <a class="primary-button" href="#/laporan">${icon('chart', 17)} Baca laporan</a>
      </div>
    </div>

    <div class="goal-summary card">
      <div class="goal-summary-copy">
        <p class="eyebrow">komitmen goals</p>
        <strong>${formatRupiah(monthlyGoalFunding)}</strong>
        <span>dialokasikan tiap bulan; ruang bebas setelah amplop adalah ${formatRupiah(totals.unassigned)}.</span>
      </div>
      <div class="goal-summary-meter"><span style="width:${Math.min(100, (monthlyGoalFunding / Math.max(1, totals.unassigned)) * 100).toFixed(1)}%"></span></div>
      <p>${formatPercent(monthlyGoalFunding / Math.max(1, totals.unassigned))} ruang bebas sudah punya tugas. Sisanya sengaja dibiarkan sebagai bantal kecil.</p>
    </div>

    <div class="goal-grid">
      ${goals.map((goal) => goalCard(goal)).join('')}
    </div>

    <div class="goal-lab-grid">
      <article class="card goal-lab" style="--env:${featured.color}">
        ${sectionHeader('simulator cepat', featured.name, 'Geser nominal tambahan bulan ini dan lihat dampaknya pada tanggal selesai.', '')}
        <div class="lab-visual">
          <div class="large-ring">${progressRing(featured.progress, { size: 168, stroke: 16 })}<div><strong>${formatPercent(featured.progress)}</strong><span>terkumpul</span></div></div>
          <div class="lab-numbers">
            <div><small>terkumpul</small><strong>${formatRupiah(featured.saved)}</strong></div>
            <div><small>kurang</small><strong>${formatRupiah(featured.remaining)}</strong></div>
            <div><small>perlu per bulan</small><strong>${formatRupiah(featured.neededMonthly)}</strong></div>
          </div>
        </div>
        <label class="contribution-slider"><span>Tambahan bulan ini <b data-slider-readout>${formatRupiah(250000)}</b></span>
          <input type="range" min="0" max="1500000" step="50000" value="250000" data-contribution-slider="${featured.id}">
        </label>
        <div class="quick-contributions">
          ${[100000, 250000, 500000].map((amount) => `<button class="small-button" type="button" data-goal-add="${featured.id}:${amount}">${icon('plus', 14)} ${formatRupiah(amount, { compact: true })}</button>`).join('')}
        </div>
      </article>

      <article class="card monthly-review">
        ${sectionHeader('tinjauan mingguan', 'Ritme kas empat pekan', 'Pemasukan besar di awal bulan tetap perlu dipagari supaya tidak terasa seperti rezeki berlebih.', '')}
        ${weeklyBars(weeks)}
        <div class="review-callout">
          ${icon('spark', 19)}
          <div><strong>Keputusan minggu ini</strong><p>Tahan jajan akhir pekan di bawah Rp180rb, lalu pindahkan selisihnya ke goal mudik sebelum arisan cair.</p></div>
        </div>
      </article>
    </div>
  </section>`;
}

function goalCard(goal) {
  const neededTone = goal.paceDelta >= 0 ? 'good' : 'warn';
  return `<article class="card goal-card" style="--env:${goal.color}">
    <header>
      <div class="goal-topline"><span class="goal-icon">${icon(goal.icon, 24)}</span><div class="goal-ring">${progressRing(goal.progress, { size: 64, stroke: 8 })}<b>${Math.round(goal.progress * 100)}%</b></div></div>
      <div><p class="eyebrow">${escapeHtml(goal.deadline)} · ${goal.monthsLeft} bulan lagi</p><h2>${escapeHtml(goal.name)}</h2></div>
    </header>
    <p>${escapeHtml(goal.detail)}</p>
    <div class="goal-numbers">
      <div><small>terkumpul</small><strong>${formatRupiah(goal.saved, { compact: true })}</strong></div>
      <div><small>target</small><strong>${formatRupiah(goal.target, { compact: true })}</strong></div>
      <div><small>ritme kini</small><strong>${formatRupiah(goal.monthly, { compact: true })}/bln</strong></div>
    </div>
    <div class="goal-meter"><span style="width:${Math.min(100, goal.progress * 100).toFixed(1)}%"></span></div>
    <footer>
      <span class="pace ${neededTone}">${goal.paceDelta >= 0 ? `lebih cepat ${formatRupiah(goal.paceDelta, { compact: true })}` : `kurang ${formatRupiah(Math.abs(goal.paceDelta), { compact: true })}/bln`}</span>
      <div>
        <button class="tiny-adjust" type="button" data-goal-add="${goal.id}:100000">+100rb</button>
        <button class="tiny-adjust" type="button" data-goal-add="${goal.id}:500000">+500rb</button>
      </div>
    </footer>
  </article>`;
}
