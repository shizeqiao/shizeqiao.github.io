const STORAGE_KEY = 'simple-account-book-entries';
const form = document.getElementById('entry-form');
const typeInput = document.getElementById('type');
const amountInput = document.getElementById('amount');
const tagInput = document.getElementById('tag');
const noteInput = document.getElementById('note');
const dateInput = document.getElementById('date');
const entryList = document.getElementById('entry-list');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const balanceEl = document.getElementById('balance');
const clearAllBtn = document.getElementById('clear-all');

let entries = [];

function loadEntries() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    entries = saved ? JSON.parse(saved) : [];
  } catch (error) {
    entries = [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatCurrency(number) {
  return `¥${number.toFixed(2)}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

function computeMonthlySummary() {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthly = entries.filter((entry) => {
    const date = new Date(entry.date);
    return date.getFullYear() === currentYear && date.getMonth() === currentMonth;
  });

  const income = monthly
    .filter((entry) => entry.type === 'income')
    .reduce((sum, entry) => sum + entry.amount, 0);
  const expense = monthly
    .filter((entry) => entry.type === 'expense')
    .reduce((sum, entry) => sum + entry.amount, 0);

  return { income, expense, balance: income - expense };
}

function renderSummary() {
  const { income, expense, balance } = computeMonthlySummary();
  totalIncomeEl.textContent = formatCurrency(income);
  totalExpenseEl.textContent = formatCurrency(expense);
  balanceEl.textContent = formatCurrency(balance);
}

function renderEntries() {
  entryList.innerHTML = '';

  if (entries.length === 0) {
    entryList.innerHTML = '<li class="empty-state">还没有记录，添加第一笔收入或开支。</li>';
    return;
  }

  entries
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((entry, index) => {
      const item = document.createElement('li');
      item.className = 'entry-item';

      const meta = document.createElement('div');
      meta.className = 'entry-meta';
      meta.innerHTML = `
        <strong>${entry.type === 'income' ? '收入' : '开支'} • ${entry.tag}</strong>
        <span class="note">${entry.note || '无说明'}</span>
        <span class="date">${formatDate(entry.date)}</span>
      `;

      const amount = document.createElement('div');
      amount.className = `entry-amount ${entry.type}`;
      amount.textContent = `${entry.type === 'income' ? '+' : '-'}${formatCurrency(entry.amount)}`;

      item.appendChild(meta);
      item.appendChild(amount);
      entryList.appendChild(item);
    });
}

function resetForm() {
  amountInput.value = '';
  tagInput.value = '';
  noteInput.value = '';
  dateInput.value = new Date().toISOString().slice(0, 10);
  typeInput.value = 'income';
}

function addEntry(entry) {
  entries.push(entry);
  saveEntries();
  renderEntries();
  renderSummary();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const type = typeInput.value;
  const amount = parseFloat(amountInput.value);
  const tag = tagInput.value.trim();
  const note = noteInput.value.trim();
  const date = dateInput.value;

  if (!amount || amount <= 0 || !tag || !date) {
    return;
  }

  addEntry({ type, amount, tag, note, date });
  resetForm();
});

clearAllBtn.addEventListener('click', () => {
  if (confirm('确定要清空所有记账记录吗？此操作不可恢复。')) {
    entries = [];
    saveEntries();
    renderEntries();
    renderSummary();
  }
});

window.addEventListener('load', () => {
  loadEntries();
  resetForm();
  renderEntries();
  renderSummary();
});
