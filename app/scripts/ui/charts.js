import { clamp, formatRupiah } from './format.js';
import { escapeHtml } from './format.js';

export function cashflowChart(series, options = {}) {
  const width = options.width ?? 720;
  const height = options.height ?? 286;
  const pad = { top: 24, right: 24, bottom: 34, left: 42 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const maxExpense = Math.max(...series.map((point) => point.expense), 1);
  const maxIncome = Math.max(...series.map((point) => point.income), 1);
  const cumulativeValues = series.map((point) => point.cumulative);
  const minCumulative = Math.min(...cumulativeValues, 0);
  const maxCumulative = Math.max(...cumulativeValues, 1);
  const range = Math.max(1, maxCumulative - minCumulative);
  const xFor = (day) => pad.left + ((day - 1) / Math.max(1, series.length - 1)) * innerWidth;
  const yExpense = (value) => pad.top + innerHeight - (value / maxExpense) * innerHeight * 0.58;
  const yIncome = (value) => pad.top + innerHeight - (value / maxIncome) * innerHeight * 0.78;
  const yLine = (value) => pad.top + innerHeight * 0.68 - ((value - minCumulative) / range) * innerHeight * 0.56;
  const barWidth = Math.max(4, innerWidth / series.length * 0.42);
  const incomeWidth = Math.max(3, innerWidth / series.length * 0.22);

  const expenseBars = series.map((point) => {
    if (!point.expense) return '';
    const x = xFor(point.day) - barWidth * 0.55;
    const y = yExpense(point.expense);
    const h = pad.top + innerHeight - y;
    return `<rect class="flow-bar expense" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(5, barWidth / 2)}"><title>${point.day} Nov · keluar ${formatRupiah(point.expense)}</title></rect>`;
  }).join('');

  const incomeBars = series.map((point) => {
    if (!point.income) return '';
    const x = xFor(point.day) + barWidth * 0.2;
    const y = yIncome(point.income);
    const h = pad.top + innerHeight - y;
    return `<rect class="flow-bar income" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${incomeWidth.toFixed(1)}" height="${h.toFixed(1)}" rx="${incomeWidth / 2}"><title>${point.day} Nov · masuk ${formatRupiah(point.income)}</title></rect>`;
  }).join('');

  const points = series.map((point) => `${xFor(point.day).toFixed(1)},${yLine(point.cumulative).toFixed(1)}`).join(' ');
  const areaPoints = `${pad.left},${pad.top + innerHeight} ${points} ${pad.left + innerWidth},${pad.top + innerHeight}`;
  const markerDay = options.markerDay ?? Math.max(...series.filter((point) => point.income || point.expense).map((point) => point.day), 1);
  const markerX = xFor(markerDay);
  const grid = [0.25, 0.5, 0.75].map((ratio) => {
    const y = pad.top + innerHeight * ratio;
    return `<line class="chart-grid" x1="${pad.left}" x2="${pad.left + innerWidth}" y1="${y}" y2="${y}"/>`;
  }).join('');
  const labels = [1, 7, 14, 21, 28].filter((day) => day <= series.length).map((day) => {
    return `<text class="chart-label" x="${xFor(day)}" y="${height - 10}" text-anchor="middle">${day}</text>`;
  }).join('');

  return `<svg class="cashflow-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik arus kas harian bulan ini">
    <defs>
      <linearGradient id="cashArea" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stop-color="#467657" stop-opacity=".22"/>
        <stop offset="100%" stop-color="#467657" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${grid}
    <polygon class="flow-area" points="${areaPoints}"/>
    ${expenseBars}
    ${incomeBars}
    <polyline class="flow-line" points="${points}"/>
    <line class="today-line" x1="${markerX}" x2="${markerX}" y1="${pad.top - 5}" y2="${pad.top + innerHeight}"/>
    <circle class="today-dot" cx="${markerX}" cy="${yLine(series[markerDay - 1]?.cumulative ?? 0)}" r="4.5"/>
    ${options.markerLabel ? `<text class="chart-marker-label" x="${markerX - 9}" y="${Math.max(18, yLine(series[markerDay - 1]?.cumulative ?? 0) - 13)}" text-anchor="end">${escapeHtml(options.markerLabel)}</text>` : ''}
    ${labels}
    <text class="chart-label chart-label-left" x="${pad.left - 8}" y="${pad.top + 5}" text-anchor="end">${formatRupiah(maxExpense, { compact: true })}</text>
    <text class="chart-label chart-label-left" x="${pad.left - 8}" y="${pad.top + innerHeight}" text-anchor="end">0</text>
  </svg>`;
}

export function donutChart(items, options = {}) {
  const size = options.size ?? 172;
  const stroke = options.stroke ?? 18;
  const radius = (size - stroke) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((sum, item) => sum + item.spent, 0) || 1;
  let offset = 0;
  const segments = items.map((item) => {
    const length = (item.spent / total) * circumference;
    const segment = `<circle class="donut-segment" cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="${item.color}" stroke-width="${stroke}" stroke-linecap="butt" stroke-dasharray="${length.toFixed(2)} ${(circumference - length).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"><title>${escapeHtml(item.name)} · ${formatRupiah(item.spent)}</title></circle>`;
    offset += length;
    return segment;
  }).join('');
  return `<svg class="donut-chart" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Komposisi pengeluaran">
    <circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="#eadfce" stroke-width="${stroke}"/>
    <g transform="rotate(-90 ${center} ${center})">${segments}</g>
  </svg>`;
}

export function progressRing(value, options = {}) {
  const size = options.size ?? 112;
  const stroke = options.stroke ?? 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = clamp(value, 0, 1);
  const dash = circumference * ratio;
  return `<svg class="progress-ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Kemajuan ${Math.round(ratio * 100)} persen">
    <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="currentColor" opacity=".14" stroke-width="${stroke}"/>
    <circle class="ring-value" cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
}

export function weeklyBars(weeks, options = {}) {
  const width = options.width ?? 460;
  const height = options.height ?? 210;
  const pad = { top: 22, right: 16, bottom: 34, left: 34 };
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const maxValue = Math.max(...weeks.flatMap((week) => [week.income, week.expense]), 1);
  const groupWidth = innerWidth / weeks.length;
  const barWidth = Math.min(34, groupWidth * 0.26);
  const bars = weeks.map((week, index) => {
    const baseX = pad.left + groupWidth * index + groupWidth / 2;
    const expenseHeight = (week.expense / maxValue) * innerHeight;
    const incomeHeight = (week.income / maxValue) * innerHeight;
    const yBase = pad.top + innerHeight;
    return `<g>
      <rect class="week-income" x="${baseX - barWidth - 3}" y="${yBase - incomeHeight}" width="${barWidth}" height="${incomeHeight}" rx="6"><title>Masuk ${formatRupiah(week.income)}</title></rect>
      <rect class="week-expense" x="${baseX + 3}" y="${yBase - expenseHeight}" width="${barWidth}" height="${expenseHeight}" rx="6"><title>Keluar ${formatRupiah(week.expense)}</title></rect>
      <text class="chart-label" x="${baseX}" y="${height - 10}" text-anchor="middle">${escapeHtml(week.label)}</text>
    </g>`;
  }).join('');
  return `<svg class="weekly-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Perbandingan pemasukan dan pengeluaran mingguan">${bars}</svg>`;
}
