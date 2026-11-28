import {
  accounts,
  envelopes,
  goals,
  incomes,
  insights,
  monthKeys,
  monthLabels,
  monthlyAdjustments,
  paymentMethods,
  recurringBills,
  transactions as seedTransactions,
} from '../data/household-data.js';

const STORAGE_KEY = 'lumbung-kas-state-v1';
const listeners = new Set();

const baseState = {
  month: '2026-11',
  customTransactions: [],
  allocationDeltas: {},
  goalContributions: {},
  dismissedInsightIds: [],
  paidBillIds: [],
  selectedEnvelope: 'dapur',
  transactionFilters: {
    query: '',
    envelope: 'all',
    method: 'all',
    type: 'all',
  },
};

let state = loadState();

function loadState() {
  try {
    const stored = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!stored) return structuredClone(baseState);
    const parsed = JSON.parse(stored);
    return {
      ...structuredClone(baseState),
      ...parsed,
      transactionFilters: { ...baseState.transactionFilters, ...(parsed.transactionFilters ?? {}) },
    };
  } catch {
    return structuredClone(baseState);
  }
}

function persistState() {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The household ledger still works for the current session when storage is unavailable.
  }
}

function notify(change = 'state') {
  persistState();
  for (const listener of listeners) listener(state, change);
}

export function subscribeToBudget(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getBudgetState() {
  return state;
}

export function setMonth(month) {
  if (!monthKeys.includes(month)) return;
  state = { ...state, month };
  notify('month');
}

export function selectEnvelope(envelopeId) {
  state = { ...state, selectedEnvelope: envelopeId };
  notify('select-envelope');
}

export function setTransactionFilter(key, value) {
  state = {
    ...state,
    transactionFilters: { ...state.transactionFilters, [key]: value },
  };
  notify('filter');
}

export function adjustAllocation(envelopeId, amount) {
  const key = `${state.month}:${envelopeId}`;
  const allocationDeltas = {
    ...state.allocationDeltas,
    [key]: (state.allocationDeltas[key] ?? 0) + amount,
  };
  state = { ...state, allocationDeltas };
  notify('allocation');
}

export function addTransaction(input) {
  const now = new Date();
  const amount = Math.round(Number(input.amount) || 0);
  if (!input.merchant || !input.envelope || amount === 0) return null;
  const signedAmount = input.type === 'income' ? Math.abs(amount) : -Math.abs(amount);
  const tx = {
    id: `tx-user-${now.getTime()}`,
    month: input.date?.slice(0, 7) ?? state.month,
    date: input.date ?? `${state.month}-28`,
    merchant: input.merchant.trim(),
    envelope: input.envelope,
    amount: signedAmount,
    method: input.method || paymentMethods[0],
    account: input.account || accounts[0],
    note: input.note?.trim() ?? '',
    userAdded: true,
  };
  state = {
    ...state,
    month: tx.month,
    customTransactions: [tx, ...state.customTransactions],
  };
  notify('transaction');
  return tx;
}

export function deleteTransaction(id) {
  state = {
    ...state,
    customTransactions: state.customTransactions.filter((tx) => tx.id !== id),
  };
  notify('transaction-delete');
}

export function addGoalContribution(goalId, amount) {
  const contribution = Math.max(0, Math.round(Number(amount) || 0));
  if (!contribution) return;
  const goalContributions = {
    ...state.goalContributions,
    [goalId]: (state.goalContributions[goalId] ?? 0) + contribution,
  };
  state = { ...state, goalContributions };
  notify('goal');
}

export function toggleBillPaid(billId) {
  const paid = new Set(state.paidBillIds);
  if (paid.has(billId)) paid.delete(billId);
  else paid.add(billId);
  state = { ...state, paidBillIds: [...paid] };
  notify('bill');
}

export function resetDemoData() {
  state = structuredClone(baseState);
  notify('reset');
}

export function allTransactions(month = state.month) {
  return [...state.customTransactions, ...seedTransactions]
    .filter((tx) => tx.month === month)
    .sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)));
}

export function monthIncome(month = state.month) {
  return incomes
    .filter((income) => income.month === month)
    .reduce((total, income) => total + income.amount, 0);
}

export function allocationFor(envelope, month = state.month) {
  const seasonal = monthlyAdjustments[month]?.[envelope.id] ?? 0;
  const personal = state.allocationDeltas[`${month}:${envelope.id}`] ?? 0;
  return Math.max(0, envelope.plan + seasonal + personal);
}

export function spentForEnvelope(envelopeId, month = state.month) {
  return allTransactions(month)
    .filter((tx) => tx.envelope === envelopeId && tx.amount < 0)
    .reduce((total, tx) => total + Math.abs(tx.amount), 0);
}

export function envelopeStates(month = state.month) {
  return envelopes.map((envelope) => {
    const allocated = allocationFor(envelope, month);
    const spent = spentForEnvelope(envelope.id, month);
    const remaining = allocated - spent;
    const ratio = allocated === 0 ? 0 : spent / allocated;
    const status = ratio > 1 ? 'over' : ratio > 0.86 ? 'tight' : ratio > 0.58 ? 'steady' : 'calm';
    return { ...envelope, allocated, spent, remaining, ratio, status };
  });
}

export function monthTotals(month = state.month) {
  const income = monthIncome(month);
  const envelopeData = envelopeStates(month);
  const allocated = envelopeData.reduce((total, envelope) => total + envelope.allocated, 0);
  const spent = envelopeData.reduce((total, envelope) => total + envelope.spent, 0);
  const remaining = allocated - spent;
  const unassigned = income - allocated;
  const projectedEnd = income - spent - projectedRemainingBills(month);
  return { income, allocated, spent, remaining, unassigned, projectedEnd };
}

export function monthAsOf(month = state.month) {
  const dates = allTransactions(month).map((tx) => tx.date).sort();
  return dates.at(-1) ?? `${month}-01`;
}

export function safeToSpend(month = state.month) {
  const flexibleIds = ['dapur', 'jajan', 'transport', 'keluarga'];
  const flexibleRemaining = envelopeStates(month)
    .filter((envelope) => flexibleIds.includes(envelope.id))
    .reduce((total, envelope) => total + Math.max(0, envelope.remaining), 0);
  const asOf = new Date(`${monthAsOf(month)}T12:00:00`);
  const end = new Date(asOf.getFullYear(), asOf.getMonth() + 1, 0);
  const daysLeft = Math.max(1, end.getDate() - asOf.getDate() + 1);
  return Math.floor(flexibleRemaining / daysLeft);
}

export function projectedRemainingBills(month = state.month) {
  const asOf = new Date(`${monthAsOf(month)}T12:00:00`);
  return recurringBills
    .filter((bill) => bill.dueDay > asOf.getDate())
    .reduce((total, bill) => total + bill.amount, 0);
}

export function dailyCashflowSeries(month = state.month) {
  const [year, monthNumber] = month.split('-').map(Number);
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const series = Array.from({ length: dayCount }, (_, index) => ({
    day: index + 1,
    income: 0,
    expense: 0,
    net: 0,
    cumulative: 0,
  }));

  for (const income of incomes.filter((item) => item.month === month)) {
    const day = Number(income.date.slice(-2));
    series[day - 1].income += income.amount;
  }
  for (const tx of allTransactions(month)) {
    const day = Number(tx.date.slice(-2));
    if (tx.amount < 0) series[day - 1].expense += Math.abs(tx.amount);
    else series[day - 1].income += tx.amount;
  }

  let running = 0;
  for (const point of series) {
    point.net = point.income - point.expense;
    running += point.net;
    point.cumulative = running;
  }
  return series;
}

export function categoryTotals(month = state.month) {
  return envelopeStates(month)
    .map((envelope) => ({
      id: envelope.id,
      name: envelope.shortName,
      color: envelope.color,
      spent: envelope.spent,
      ratio: envelope.ratio,
    }))
    .filter((item) => item.spent > 0)
    .sort((a, b) => b.spent - a.spent);
}

export function goalStates() {
  return goals.map((goal) => {
    const extra = state.goalContributions[goal.id] ?? 0;
    const saved = Math.min(goal.target, goal.saved + extra);
    const remaining = Math.max(0, goal.target - saved);
    const monthsLeft = Math.max(1, monthDistance('2026-11', goal.deadline));
    const neededMonthly = Math.ceil(remaining / monthsLeft);
    const paceDelta = goal.monthly - neededMonthly;
    return { ...goal, saved, remaining, monthsLeft, neededMonthly, paceDelta, progress: saved / goal.target };
  });
}

function monthDistance(fromKey, deadlineLabel) {
  const [fromYear, fromMonth] = fromKey.split('-').map(Number);
  const monthMap = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, Mei: 5, Jun: 6, Jul: 7, Agu: 8, Sep: 9, Okt: 10, Nov: 11, Des: 12 };
  const [label, yearText] = deadlineLabel.split(' ');
  const targetMonth = monthMap[label] ?? 12;
  const targetYear = Number(yearText) || fromYear;
  return (targetYear - fromYear) * 12 + targetMonth - fromMonth;
}

export function upcomingBills(month = state.month) {
  const asOfDate = Number(monthAsOf(month).slice(-2));
  const matcher = {
    kpr: 'kpr',
    spp: 'spp',
    pln: 'token pln',
    bpjs: 'bpjs',
    internet: 'internet rumah',
    pdam: 'pdam',
    arisan: 'arisan rt',
  };
  return recurringBills.map((bill) => {
    const key = `${month}:${bill.id}`;
    const needle = matcher[bill.id] ?? bill.name.toLowerCase();
    const paidAmount = allTransactions(month)
      .filter((tx) => tx.envelope === bill.envelope && tx.merchant.toLowerCase().includes(needle))
      .reduce((total, tx) => total + Math.abs(tx.amount), 0);
    const paid = state.paidBillIds.includes(key) || paidAmount >= bill.amount * 0.85;
    return { ...bill, key, paid, dueIn: bill.dueDay - asOfDate };
  }).sort((a, b) => a.dueDay - b.dueDay);
}

export function nextCycleBills(month = state.month) {
  const [year, monthNumber] = month.split('-').map(Number);
  const asOfDate = Number(monthAsOf(month).slice(-2));
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const nextDate = new Date(year, monthNumber, 1);
  const nextKey = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;
  return recurringBills.map((bill) => ({
    ...bill,
    key: `${nextKey}:${bill.id}`,
    paid: state.paidBillIds.includes(`${nextKey}:${bill.id}`),
    dueIn: daysInMonth - asOfDate + bill.dueDay,
    dueDate: `${nextKey}-${String(bill.dueDay).padStart(2, '0')}`,
  })).sort((a, b) => a.dueIn - b.dueIn);
}

export function insightCards() {
  return insights.filter((insight, index) => !state.dismissedInsightIds.includes(`${index}`));
}

export function ledgerTransactions(month = state.month) {
  const incomeRows = incomes
    .filter((income) => income.month === month)
    .map((income) => ({
      id: income.id,
      month: income.month,
      date: income.date,
      merchant: income.source,
      envelope: 'pemasukan',
      amount: income.amount,
      method: 'Transfer',
      account: income.account,
      note: income.projected ? 'pemasukan terencana' : 'pemasukan keluarga',
      projected: income.projected,
    }));
  return [...allTransactions(month), ...incomeRows];
}

export function visibleTransactions(month = state.month) {
  const filters = state.transactionFilters;
  const query = filters.query.trim().toLowerCase();
  return ledgerTransactions(month)
    .filter((tx) => filters.envelope === 'all' || tx.envelope === filters.envelope)
    .filter((tx) => filters.method === 'all' || tx.method === filters.method)
    .filter((tx) => {
      if (filters.type === 'income') return tx.amount > 0;
      if (filters.type === 'expense') return tx.amount < 0;
      return true;
    })
    .filter((tx) => {
      if (!query) return true;
      const haystack = `${tx.merchant} ${tx.note} ${tx.method} ${tx.account}`.toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function describeMonth(month = state.month) {
  return monthLabels[month] ?? month;
}

export function exportTransactionsCsv(month = state.month) {
  const rows = ledgerTransactions(month).map((tx) => [
    tx.date,
    csvEscape(tx.merchant),
    envelopeName(tx.envelope),
    csvEscape(tx.method),
    csvEscape(tx.account),
    tx.amount,
    csvEscape(tx.note ?? ''),
  ]);
  return ['date,merchant,envelope,method,account,amount_idr,note', ...rows.map((row) => row.join(','))].join('\n');
}

function csvEscape(value) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function envelopeName(id) {
  if (id === 'pemasukan') return 'Pemasukan';
  return envelopes.find((envelope) => envelope.id === id)?.name ?? 'Lainnya';
}

export function envelopeById(id) {
  return envelopes.find((envelope) => envelope.id === id);
}
