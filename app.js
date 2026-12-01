// ==========================================
// 1. CONFIGURATION & CONSTANTS
// ==========================================
const CATEGORIES = [
  "All",
  "Food & Dining",
  "Transport",
  "Bills & Utilities",
  "Shopping",
  "Entertainment",
  "Health",
  "Other",
];

const CATEGORY_COLORS = {
  "Food & Dining": "#f97316",
  Transport: "#06b6d4",
  "Bills & Utilities": "#eab308",
  Shopping: "#ec4899",
  Entertainment: "#8b5cf6",
  Health: "#10b981",
  Other: "#6b7280",
};

const DEMO_DATA = [
  {
    id: "1",
    title: "Monthly Groceries",
    amount: 4850,
    category: "Food & Dining",
    date: "2025-05-02",
  },
  {
    id: "2",
    title: "Electricity & Water Bill",
    amount: 2200,
    category: "Bills & Utilities",
    date: "2025-05-05",
  },
  {
    id: "3",
    title: "Metro Smart Card Recharge",
    amount: 800,
    category: "Transport",
    date: "2025-05-10",
  },
  {
    id: "4",
    title: "Running Shoes",
    amount: 3299,
    category: "Shopping",
    date: "2025-05-15",
  },
  {
    id: "5",
    title: "Doctor Consultation",
    amount: 900,
    category: "Health",
    date: "2025-05-18",
  },
];

// ==========================================
// 2. CENTRAL STATE STORE
// ==========================================
const getSavedTheme = () => {
  const saved = localStorage.getItem("rupee_theme");
  if (saved) return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const getSavedBudget = () => {
  const saved = localStorage.getItem("rupee_budget");
  if (saved === null || saved === "") return 25000;
  const parsed = Number(saved);
  return Number.isNaN(parsed) || parsed < 0 ? 25000 : parsed;
};

const getSavedExpenses = () => {
  try {
    const raw = localStorage.getItem("rupee_expenses");
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to parse expenses from storage:", e);
    return [];
  }
};

let state = {
  budget: getSavedBudget(),
  expenses: getSavedExpenses(),
  filter: "All",
  searchQuery: "",
  editingId: null,
  theme: getSavedTheme(),
};

// ==========================================
// 3. UTILITY FUNCTIONS
// ==========================================
const formatINR = (val) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(val || 0);
};

const getLocalDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const escapeHTML = (str) => {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const sanitizeCSVCell = (val) => {
  const stringVal = String(val == null ? "" : val);
  const escaped = stringVal.replace(/"/g, '""');
  if (/^[=\+\-@]/.test(escaped)) {
    return `"'${escaped}"`;
  }
  return `"${escaped}"`;
};

const saveState = () => {
  localStorage.setItem("rupee_budget", state.budget);
  localStorage.setItem("rupee_expenses", JSON.stringify(state.expenses));
  localStorage.setItem("rupee_theme", state.theme);
};

// ==========================================
// 4. DOM ELEMENTS
// ==========================================
const themeToggleBtn = document.getElementById("themeToggleBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const loadDemoBtn = document.getElementById("loadDemoBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

const budgetForm = document.getElementById("budgetForm");
const budgetInput = document.getElementById("budgetInput");
const budgetError = document.getElementById("budgetError");
const statBudget = document.getElementById("statBudget");
const statSpent = document.getElementById("statSpent");
const statBalance = document.getElementById("statBalance");
const budgetStatusBadge = document.getElementById("budgetStatusBadge");

const expenseForm = document.getElementById("expenseForm");
const expenseIdInput = document.getElementById("expenseId");
const expenseTitle = document.getElementById("expenseTitle");
const expenseAmount = document.getElementById("expenseAmount");
const expenseCategory = document.getElementById("expenseCategory");
const expenseDate = document.getElementById("expenseDate");
const submitExpenseBtn = document.getElementById("submitExpenseBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formTitle = document.getElementById("formTitle");

const titleError = document.getElementById("titleError");
const amountError = document.getElementById("amountError");
const categoryError = document.getElementById("categoryError");
const dateError = document.getElementById("dateError");

const categoryBreakdown = document.getElementById("categoryBreakdown");
const categoryPillsContainer = document.getElementById("categoryPills");
const searchInput = document.getElementById("searchInput");
const filterCount = document.getElementById("filterCount");
const filterTotal = document.getElementById("filterTotal");
const transactionList = document.getElementById("transactionList");
const emptyState = document.getElementById("emptyState");

// ==========================================
// 5. RENDERING LOGIC
// ==========================================
const renderTheme = () => {
  document.documentElement.setAttribute("data-theme", state.theme);
  themeToggleBtn.textContent =
    state.theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
};

const renderOverview = () => {
  const totalSpent = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = state.budget - totalSpent;

  statBudget.textContent = formatINR(state.budget);
  statSpent.textContent = formatINR(totalSpent);
  statBalance.textContent = formatINR(balance);

  if (balance < 0) {
    statBalance.style.color = "var(--danger-color)";
    budgetStatusBadge.className = "badge badge-danger";
    budgetStatusBadge.textContent = "Over Budget";
  } else {
    statBalance.style.color = "inherit";
    budgetStatusBadge.className = "badge badge-success";
    budgetStatusBadge.textContent = "On Track";
  }
};

const renderBreakdown = () => {
  const categoryTotals = {};
  const totalSpent = state.expenses.reduce((sum, item) => {
    categoryTotals[item.category] =
      (categoryTotals[item.category] || 0) + item.amount;
    return sum + item.amount;
  }, 0);

  const activeCategories = Object.keys(CATEGORY_COLORS);
  if (totalSpent === 0) {
    categoryBreakdown.innerHTML =
      '<p class="stat-label">No expenses to display.</p>';
    return;
  }

  categoryBreakdown.innerHTML = activeCategories
    .filter((cat) => categoryTotals[cat] > 0)
    .sort((a, b) => categoryTotals[b] - categoryTotals[a])
    .map((cat) => {
      const amount = categoryTotals[cat];
      const percent = Math.min(100, Math.round((amount / totalSpent) * 100));
      const color = CATEGORY_COLORS[cat] || "#6b7280";
      return `
        <div class="breakdown-item">
          <div class="breakdown-header">
            <span>${escapeHTML(cat)}</span>
            <span><strong>${formatINR(amount)}</strong> (${percent}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${percent}%; background-color: ${color};"></div>
          </div>
        </div>
      `;
    })
    .join("");
};

const renderPillStates = () => {
  const buttons = categoryPillsContainer.querySelectorAll(".pill-btn");
  buttons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === state.filter);
  });
};

const renderTransactions = () => {
  const query = state.searchQuery.toLowerCase().trim();
  const filtered = state.expenses.filter((item) => {
    const matchesCategory =
      state.filter === "All" || item.category === state.filter;
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const subtotal = filtered.reduce((sum, item) => sum + item.amount, 0);
  filterCount.textContent = filtered.length;
  filterTotal.textContent = formatINR(subtotal);

  if (filtered.length === 0) {
    transactionList.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";
  transactionList.innerHTML = filtered
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((item) => {
      const color = CATEGORY_COLORS[item.category] || "#6b7280";
      return `
        <tr>
          <td data-label="Title"><strong>${escapeHTML(item.title)}</strong></td>
          <td data-label="Category">
            <span class="category-tag" style="background-color: ${color}20; color: ${color};">
              ${escapeHTML(item.category)}
            </span>
          </td>
          <td data-label="Date">${escapeHTML(item.date)}</td>
          <td data-label="Amount" class="text-right"><strong>${formatINR(item.amount)}</strong></td>
          <td data-label="Actions" class="text-center">
            <button type="button" class="btn-icon" data-action="edit" data-id="${item.id}" aria-label="Edit ${escapeHTML(item.title)}">✏️</button>
            <button type="button" class="btn-icon" data-action="delete" data-id="${item.id}" aria-label="Delete ${escapeHTML(item.title)}">🗑️</button>
          </td>
        </tr>
      `;
    })
    .join("");
};

const syncUI = () => {
  renderTheme();
  renderOverview();
  renderBreakdown();
  renderPillStates();
  renderTransactions();
};

// ==========================================
// 6. EVENT HANDLERS & VALIDATION
// ==========================================

// Budget Submission
budgetForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const rawValue = budgetInput.value.trim();

  if (rawValue === "") {
    budgetError.textContent = "Please enter a valid budget amount.";
    budgetInput.setAttribute("aria-invalid", "true");
    budgetInput.focus();
    return;
  }

  const numericValue = Number(rawValue);

  if (Number.isNaN(numericValue)) {
    budgetError.textContent = "Budget must be a valid number.";
    budgetInput.setAttribute("aria-invalid", "true");
    budgetInput.focus();
    return;
  }

  if (numericValue < 0) {
    budgetError.textContent = "Budget cannot be negative.";
    budgetInput.setAttribute("aria-invalid", "true");
    budgetInput.focus();
    return;
  }

  budgetError.textContent = "";
  budgetInput.removeAttribute("aria-invalid");
  state.budget = Math.round(numericValue * 100) / 100;
  budgetInput.value = "";
  saveState();
  syncUI();
});

// Expense Validation
const clearExpenseErrors = () => {
  titleError.textContent = "";
  amountError.textContent = "";
  categoryError.textContent = "";
  dateError.textContent = "";
  expenseTitle.removeAttribute("aria-invalid");
  expenseAmount.removeAttribute("aria-invalid");
  expenseCategory.removeAttribute("aria-invalid");
  expenseDate.removeAttribute("aria-invalid");
};

const resetExpenseForm = () => {
  expenseForm.reset();
  expenseIdInput.value = "";
  state.editingId = null;
  formTitle.textContent = "Add Expense";
  submitExpenseBtn.textContent = "Add Expense";
  cancelEditBtn.style.display = "none";
  expenseDate.value = getLocalDateString();
  clearExpenseErrors();
};

expenseForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearExpenseErrors();

  const title = expenseTitle.value.trim();
  const amountVal = expenseAmount.value.trim();
  const category = expenseCategory.value;
  const date = expenseDate.value;

  let hasError = false;

  if (!title) {
    titleError.textContent = "Expense title is required.";
    expenseTitle.setAttribute("aria-invalid", "true");
    hasError = true;
  }

  if (!amountVal) {
    amountError.textContent = "Please enter an amount.";
    expenseAmount.setAttribute("aria-invalid", "true");
    hasError = true;
  } else {
    const numAmount = Number(amountVal);
    if (Number.isNaN(numAmount) || numAmount <= 0) {
      amountError.textContent = "Amount must be greater than 0.";
      expenseAmount.setAttribute("aria-invalid", "true");
      hasError = true;
    }
  }

  if (!category) {
    categoryError.textContent = "Please select a category.";
    expenseCategory.setAttribute("aria-invalid", "true");
    hasError = true;
  }

  if (!date) {
    dateError.textContent = "Please select a date.";
    expenseDate.setAttribute("aria-invalid", "true");
    hasError = true;
  }

  if (hasError) return;

  const finalAmount = Math.round(Number(amountVal) * 100) / 100;

  if (state.editingId) {
    state.expenses = state.expenses.map((item) =>
      item.id === state.editingId
        ? { ...item, title, amount: finalAmount, category, date }
        : item,
    );
  } else {
    const newExpense = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()),
      title,
      amount: finalAmount,
      category,
      date,
    };
    state.expenses.push(newExpense);
  }

  saveState();
  resetExpenseForm();
  syncUI();
});

cancelEditBtn.addEventListener("click", resetExpenseForm);

// Table Action Delegation (Edit & Delete)
transactionList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === "delete") {
    if (confirm("Are you sure you want to delete this expense?")) {
      state.expenses = state.expenses.filter((item) => item.id !== id);
      if (state.editingId === id) resetExpenseForm();
      saveState();
      syncUI();
    }
  } else if (action === "edit") {
    const target = state.expenses.find((item) => item.id === id);
    if (!target) return;

    state.editingId = target.id;
    expenseIdInput.value = target.id;
    expenseTitle.value = target.title;
    expenseAmount.value = target.amount;
    expenseCategory.value = target.category;
    expenseDate.value = target.date;

    formTitle.textContent = "Edit Expense";
    submitExpenseBtn.textContent = "Update Expense";
    cancelEditBtn.style.display = "inline-flex";
    clearExpenseErrors();
    expenseTitle.focus();
  }
});

// Category Filter Delegation
categoryPillsContainer.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill-btn");
  if (!btn) return;
  state.filter = btn.dataset.category;
  renderPillStates();
  renderTransactions();
});

// Debounced Search Filter
let searchTimeout;
searchInput.addEventListener("input", (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    state.searchQuery = e.target.value;
    renderTransactions();
  }, 120);
});

// Header Actions
themeToggleBtn.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  renderTheme();
});

exportCsvBtn.addEventListener("click", () => {
  if (state.expenses.length === 0) {
    alert("No expenses available to export.");
    return;
  }

  const headers = ["ID", "Title", "Category", "Date", "Amount (INR)"];
  const rows = state.expenses.map((item) => [
    sanitizeCSVCell(item.id),
    sanitizeCSVCell(item.title),
    sanitizeCSVCell(item.category),
    sanitizeCSVCell(item.date),
    sanitizeCSVCell(item.amount),
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `rupeetracker_export_${getLocalDateString()}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
});

loadDemoBtn.addEventListener("click", () => {
  state.expenses = JSON.parse(JSON.stringify(DEMO_DATA));
  state.budget = 25000;
  saveState();
  resetExpenseForm();
  syncUI();
});

clearAllBtn.addEventListener("click", () => {
  if (
    confirm(
      "Are you sure you want to delete all expenses and reset your budget?",
    )
  ) {
    state.expenses = [];
    state.budget = 0;
    saveState();
    resetExpenseForm();
    syncUI();
  }
});

// ==========================================
// 7. INITIALIZATION
// ==========================================
const initCategoryPills = () => {
  categoryPillsContainer.innerHTML = CATEGORIES.map(
    (cat) => `
    <button type="button" class="pill-btn ${cat === state.filter ? "active" : ""}" data-category="${escapeHTML(cat)}">
      ${escapeHTML(cat)}
    </button>
  `,
  ).join("");
};

const init = () => {
  expenseDate.value = getLocalDateString();
  initCategoryPills();
  syncUI();
};

init();
