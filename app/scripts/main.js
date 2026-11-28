import { familyProfile, monthKeys } from './data/household-data.js';
import {
  addGoalContribution,
  addTransaction,
  adjustAllocation,
  deleteTransaction,
  describeMonth,
  exportTransactionsCsv,
  getBudgetState,
  resetDemoData,
  selectEnvelope,
  setMonth,
  setTransactionFilter,
  subscribeToBudget,
  toggleBillPaid,
} from './state/budget-store.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderEnvelopes, setEnvelopeFilter } from './pages/envelopes.js';
import { renderGoals } from './pages/goals.js';
import { renderReports } from './pages/reports.js';
import { renderTransactions } from './pages/transactions.js';
import { avatarStack } from './ui/components.js';
import { escapeHtml } from './ui/format.js';
import { icon } from './ui/icons.js';

const app = document.querySelector('#app');
let addModalOpen = false;
let lastRoute = '';
let toastTimer = 0;

const routes = {
  '/': { label: 'Dasbor', render: renderDashboard },
  '/amplop': { label: 'Amplop', render: renderEnvelopes },
  '/catatan': { label: 'Buku kas', render: renderTransactions },
  '/goals': { label: 'Goals', render: renderGoals },
  '/laporan': { label: 'Laporan', render: renderReports },
};

export function renderApp() {
  const route = parseRoute();
  const page = routes[route.path] ?? routes['/'];
  const showAdd = page === routes['/catatan'] && (addModalOpen || route.query.get('add') === '1');
  const focused = document.activeElement instanceof HTMLElement && app.contains(document.activeElement)
    ? document.activeElement
    : null;
  const focusKey = focused?.dataset.filterInput ? `[data-filter-input="${focused.dataset.filterInput}"]` : '';
  const selectionStart = focused instanceof HTMLInputElement ? focused.selectionStart : null;
  const selectionEnd = focused instanceof HTMLInputElement ? focused.selectionEnd : null;
  app.innerHTML = `${renderShell(page.render({ showAdd }), route.path)}`;
  if (focusKey) {
    const replacement = app.querySelector(focusKey);
    replacement?.focus({ preventScroll: true });
    if (replacement instanceof HTMLInputElement && selectionStart !== null) {
      replacement.setSelectionRange(selectionStart, selectionEnd ?? selectionStart);
    }
  }
  document.body.dataset.route = route.path;
  lastRoute = route.path;
  requestAnimationFrame(() => app.querySelector('.page')?.classList.add('is-visible'));
}

function parseRoute() {
  const rawHash = globalThis.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = rawHash.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  return { path, query: new URLSearchParams(queryPart) };
}

function renderShell(content, activePath) {
  const state = getBudgetState();
  const monthIndex = monthKeys.indexOf(state.month);
  return `<div class="app-shell">
    <aside class="sidebar">
      <a class="brand" href="#/" aria-label="Lumbung Kas — ke dasbor">
        <span class="brand-mark">${icon('barn', 28)}</span>
        <span><strong>Lumbung</strong><small>kas keluarga</small></span>
      </a>
      <nav class="main-nav" aria-label="Navigasi utama">
        ${navLink('/', 'dashboard', 'Dasbor', activePath)}
        ${navLink('/amplop', 'envelope', 'Amplop', activePath)}
        ${navLink('/catatan', 'ledger', 'Buku kas', activePath)}
        ${navLink('/goals', 'target', 'Goals', activePath)}
        ${navLink('/laporan', 'chart', 'Laporan', activePath)}
      </nav>
      <div class="family-card">
        <div class="family-card-top">${avatarStack(familyProfile.members)}<span>4 anggota</span></div>
        <strong>${escapeHtml(familyProfile.name)}</strong>
        <small>${escapeHtml(familyProfile.city)} · data lokal peramban</small>
      </div>
      <div class="sidebar-note">
        ${icon('shield', 17)}
        <span>Privat: tidak ada server, tidak ada sinkronisasi keluar.</span>
      </div>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <div class="month-switcher" aria-label="Pilih bulan">
          <button type="button" data-month-step="-1" ${monthIndex === 0 ? 'disabled' : ''} aria-label="Bulan sebelumnya">‹</button>
          <div><small>bulan kerja</small><strong>${escapeHtml(describeMonth(state.month))}</strong></div>
          <button type="button" data-month-step="1" ${monthIndex === monthKeys.length - 1 ? 'disabled' : ''} aria-label="Bulan berikutnya">›</button>
        </div>
        <div class="topbar-status">
          <span class="live-dot"></span>
          <span>tersimpan lokal</span>
          <button class="icon-button reset-button" type="button" data-action="reset-demo" aria-label="Muat ulang data contoh">${icon('refresh', 17)}</button>
        </div>
      </header>
      <main class="content" tabindex="-1">${content}</main>
    </div>
    <div class="toast-region" aria-live="polite" aria-atomic="true"></div>
  </div>`;
}

function navLink(path, iconName, label, activePath) {
  const active = activePath === path || (path !== '/' && activePath.startsWith(path));
  return `<a class="${active ? 'is-active' : ''}" href="#${path}">${icon(iconName, 19)}<span>${label}</span></a>`;
}

function stepMonth(step) {
  const current = getBudgetState().month;
  const index = monthKeys.indexOf(current);
  const next = monthKeys[index + step];
  if (next) {
    setMonth(next);
    showToast(`Bulan kerja diganti ke ${describeMonth(next)}.`);
  }
}

function openTransactionModal() {
  addModalOpen = true;
  if (parseRoute().path !== '/catatan') globalThis.location.hash = '#/catatan?add=1';
  else renderApp();
}

function closeTransactionModal() {
  addModalOpen = false;
  if (parseRoute().query.get('add') === '1') globalThis.location.hash = '#/catatan';
  else renderApp();
}

function downloadCsv() {
  const csv = exportTransactionsCsv();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `lumbung-kas-${getBudgetState().month}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast('CSV buku kas diunduh.');
}

function showToast(message) {
  const region = document.querySelector('.toast-region');
  if (!region) return;
  clearTimeout(toastTimer);
  region.innerHTML = `<div class="toast">${icon('check', 17)}<span>${escapeHtml(message)}</span></div>`;
  toastTimer = setTimeout(() => { region.innerHTML = ''; }, 3200);
}

function parseAmount(text) {
  return Number(String(text).replaceAll('.', '').replace(/[^0-9-]/g, ''));
}

app.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const monthButton = target.closest('[data-month-step]');
  if (monthButton) {
    stepMonth(Number(monthButton.dataset.monthStep));
    return;
  }

  const selectedEnvelope = target.closest('[data-select-envelope]');
  if (selectedEnvelope) {
    selectEnvelope(selectedEnvelope.dataset.selectEnvelope);
    return;
  }

  const adjustButton = target.closest('[data-adjust]');
  if (adjustButton) {
    const [envelopeId, amount] = adjustButton.dataset.adjust.split(':');
    adjustAllocation(envelopeId, Number(amount));
    showToast(`Alokasi amplop diubah ${Number(amount) > 0 ? 'naik' : 'turun'} Rp100rb.`);
    return;
  }

  const filterButton = target.closest('[data-envelope-filter]');
  if (filterButton) {
    setEnvelopeFilter(filterButton.dataset.envelopeFilter);
    renderApp();
    return;
  }

  const typeButton = target.closest('[data-filter-type]');
  if (typeButton) {
    setTransactionFilter('type', typeButton.dataset.filterType);
    return;
  }

  const billButton = target.closest('[data-toggle-bill]');
  if (billButton) {
    toggleBillPaid(billButton.dataset.toggleBill);
    return;
  }

  const deleteButton = target.closest('[data-delete-transaction]');
  if (deleteButton) {
    deleteTransaction(deleteButton.dataset.deleteTransaction);
    showToast('Catatan buatanmu dihapus.');
    return;
  }

  const goalButton = target.closest('[data-goal-add]');
  if (goalButton) {
    const [goalId, amount] = goalButton.dataset.goalAdd.split(':');
    addGoalContribution(goalId, Number(amount));
    showToast('Setoran goal ditambahkan.');
    return;
  }

  if (target.closest('[data-open-add-transaction]')) {
    openTransactionModal();
    return;
  }

  const closeControl = target.closest('button[data-close-modal]');
  if (closeControl || target.classList.contains('modal-backdrop')) {
    closeTransactionModal();
    return;
  }

  const action = target.closest('[data-action]')?.dataset.action;
  if (action === 'export-csv') downloadCsv();
  if (action === 'print-page') {
    showToast('Dialog cetak dibuka.');
    setTimeout(() => globalThis.print(), 80);
  }
  if (action === 'reset-demo') {
    resetDemoData();
    showToast('Data contoh dimuat ulang.');
  }
});

app.addEventListener('input', (event) => {
  const input = event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement ? event.target : null;
  if (!input) return;
  if (input.matches('[data-filter-input]')) {
    setTransactionFilter(input.dataset.filterInput, input.value);
    return;
  }
  if (input.matches('[data-contribution-slider]')) {
    const readout = input.closest('.contribution-slider')?.querySelector('[data-slider-readout]');
    if (readout) readout.textContent = `Rp${Number(input.value).toLocaleString('id-ID')}`;
  }
});

app.addEventListener('change', (event) => {
  const input = event.target instanceof HTMLInputElement ? event.target : null;
  if (!input?.matches('[data-contribution-slider]')) return;
  addGoalContribution(input.dataset.contributionSlider, Number(input.value));
  showToast('Simulasi setoran goal disimpan.');
});

app.addEventListener('submit', (event) => {
  const form = event.target instanceof HTMLFormElement ? event.target : null;
  if (!form?.matches('[data-add-transaction-form]')) return;
  event.preventDefault();
  const data = new FormData(form);
  const tx = addTransaction({
    merchant: String(data.get('merchant') ?? ''),
    type: String(data.get('type') ?? 'expense'),
    amount: parseAmount(String(data.get('amount') ?? '0')),
    date: String(data.get('date') ?? ''),
    envelope: String(data.get('envelope') ?? ''),
    method: String(data.get('method') ?? ''),
    account: String(data.get('account') ?? ''),
    note: String(data.get('note') ?? ''),
  });
  if (!tx) {
    showToast('Nama, amplop, dan jumlah perlu diisi.');
    return;
  }
  addModalOpen = false;
  if (parseRoute().query.get('add') === '1') globalThis.location.hash = '#/catatan';
  showToast('Transaksi tersimpan dan amplop dihitung ulang.');
});

globalThis.addEventListener('hashchange', () => {
  if (!parseRoute().query.get('add')) addModalOpen = false;
  renderApp();
});

subscribeToBudget(() => renderApp());

if (!globalThis.location.hash) globalThis.location.hash = '#/';
renderApp();
