// ==========================================
// 1. CONSTANTS & CATEGORY CONFIGURATION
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
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const savedTheme = localStorage.getItem("rupee_theme");

let state = {
  budget: Number(localStorage.getItem("rupee_budget")) || 25000,
  expenses: JSON.parse(localStorage.getItem("rupee_expenses")) || [],
  filter: "All",
  searchQuery: "",
  editingId: null,
  theme: savedTheme || (prefersDark ? "dark" : "light"),
};

// ==========================================
// 3. CURRENCY FORMATTER
// ==========================================
// Formats standard JavaScript numbers into Indian numbering format: e.g. ₹1,25,000.00
const formatINR = (val) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(val);
};

// ==========================================
// 4. STORAGE HELPERS
// ==========================================
const persistState = () => {
  localStorage.setItem("rupee_budget", state.budget);
  localStorage.setItem("rupee_expenses", JSON.stringify(state.expenses));
  localStorage.setItem("rupee_theme", state.theme);
};

// ==========================================
// 5. DOM ELEMENTS
// ==========================================
const themeToggleBtn = document.getElementById("themeToggleBtn");
const budgetForm = document.getElementById("budgetForm");
const budgetInput = document.getElementById("budgetInput");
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

const categoryPillsContainer = document.getElementById("categoryPills");
const searchInput = document.getElementById("searchInput");
const filterCount = document.getElementById("filterCount");
const filterTotal = document.getElementById("filterTotal");
const expenseList = document.getElementById("expenseList");
const categoryBreakdown = document.getElementById("categoryBreakdown");

const demoBtn = document.getElementById("demoBtn");
const clearBtn = document.getElementById("clearBtn");

// ==========================================
// 6. UI RENDER FUNCTIONS
// ==========================================

// Render Theme Mode
const renderTheme = () => {
  document.documentElement.setAttribute("data-theme", state.theme);
  if (themeToggleBtn) {
    if (state.theme === "dark") {
      themeToggleBtn.textContent = "☀️ Light";
      themeToggleBtn.setAttribute("aria-label", "Switch to light mode");
    } else {
      themeToggleBtn.textContent = "🌙 Dark";
      themeToggleBtn.setAttribute("aria-label", "Switch to dark mode");
    }
  }
};

// Render Category Filter Pills
const renderFilterPills = () => {
  categoryPillsContainer.innerHTML = CATEGORIES.map(
    (cat) => `
    <button type="button" class="pill ${state.filter === cat ? "active" : ""}" data-cat="${cat}">
      ${cat}
    </button>
  `,
  ).join("");
};

// Render Budget Overview Cards
const renderBudgetOverview = () => {
  const totalSpent = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = state.budget - totalSpent;

  statBudget.textContent = formatINR(state.budget);
  statSpent.textContent = formatINR(totalSpent);
  statBalance.textContent = formatINR(balance);

  if (balance >= 0) {
    budgetStatusBadge.textContent = "Within Budget";
    budgetStatusBadge.className = "badge badge-success";
  } else {
    budgetStatusBadge.textContent = "Over Budget";
    budgetStatusBadge.className = "badge badge-danger";
  }
};

// Render Category Spending Breakdown
const renderCategoryBreakdown = () => {
  const totalSpent = state.expenses.reduce((sum, item) => sum + item.amount, 0);

  if (totalSpent === 0) {
    categoryBreakdown.innerHTML =
      '<p class="empty-state">No expenses to display breakdown.</p>';
    return;
  }

  const categoryTotals = {};
  state.expenses.forEach((item) => {
    categoryTotals[item.category] =
      (categoryTotals[item.category] || 0) + item.amount;
  });

  const html = Object.entries(categoryTotals)
    .map(([cat, amt]) => {
      const percentage = ((amt / totalSpent) * 100).toFixed(1);
      const color = CATEGORY_COLORS[cat] || "#6b7280";

      return `
      <div class="category-progress-item">
        <div class="progress-header">
          <span>${cat} (${percentage}%)</span>
          <strong>${formatINR(amt)}</strong>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar" style="width: ${percentage}%; background-color: ${color};"></div>
        </div>
      </div>
    `;
    })
    .join("");

  categoryBreakdown.innerHTML = html;
};

// Filter expenses by search query and category
const getFilteredExpenses = () => {
  return state.expenses
    .filter((item) => {
      const matchesCategory =
        state.filter === "All" || item.category === state.filter;
      const matchesSearch = item.title
        .toLowerCase()
        .includes(state.searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date)); // Reverse-chronological
};

// Render Filtered Expenses List and Summary Banner
const renderExpenseList = () => {
  const filtered = getFilteredExpenses();
  const totalFiltered = filtered.reduce((sum, item) => sum + item.amount, 0);

  filterCount.textContent = filtered.length;
  filterTotal.textContent = formatINR(totalFiltered);

  if (filtered.length === 0) {
    expenseList.innerHTML =
      '<li class="empty-state">No transactions found.</li>';
    return;
  }

  expenseList.innerHTML = filtered
    .map(
      (item) => `
    <li class="expense-item" data-id="${item.id}">
      <div class="item-left">
        <span class="item-title">${escapeHTML(item.title)}</span>
        <div class="item-subtext">
          <span class="item-badge">${item.category}</span>
          <span>${item.date}</span>
        </div>
      </div>
      <div class="item-right">
        <span class="item-amount">${formatINR(item.amount)}</span>
        <div class="item-actions">
          <button class="btn btn-secondary btn-sm edit-btn" data-id="${item.id}">Edit</button>
          <button class="btn btn-danger-outline btn-sm delete-btn" data-id="${item.id}">Delete</button>
        </div>
      </div>
    </li>
  `,
    )
    .join("");
};

// Helper to escape output strings to prevent basic XSS
const escapeHTML = (str) => {
  const p = document.createElement("p");
  p.textContent = str;
  return p.innerHTML;
};

// Master Render Function
const syncUI = () => {
  renderBudgetOverview();
  renderCategoryBreakdown();
  renderFilterPills();
  renderExpenseList();
};

// ==========================================
// 7. FORM VALIDATION & HANDLING
// ==========================================
const clearErrors = () => {
  document.getElementById("titleError").textContent = "";
  document.getElementById("amountError").textContent = "";
  document.getElementById("categoryError").textContent = "";
  document.getElementById("dateError").textContent = "";
};

const validateForm = () => {
  clearErrors();
  let isValid = true;

  if (!expenseTitle.value.trim()) {
    document.getElementById("titleError").textContent =
      "Description is required";
    isValid = false;
  }

  const amt = Number(expenseAmount.value);
  if (!amt || amt <= 0) {
    document.getElementById("amountError").textContent =
      "Enter an amount greater than 0";
    isValid = false;
  }

  if (!expenseCategory.value) {
    document.getElementById("categoryError").textContent =
      "Please choose a category";
    isValid = false;
  }

  if (!expenseDate.value) {
    document.getElementById("dateError").textContent = "Please select a date";
    isValid = false;
  }

  return isValid;
};

const resetExpenseForm = () => {
  expenseForm.reset();
  state.editingId = null;
  formTitle.textContent = "Add Expense";
  submitExpenseBtn.textContent = "Add Expense";
  cancelEditBtn.classList.add("hidden");
  clearErrors();
  setDefaultDate();
};

const setDefaultDate = () => {
  expenseDate.value = new Date().toISOString().split("T")[0];
};

// Handle Create / Update Expense
expenseForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  const payload = {
    title: expenseTitle.value.trim(),
    amount: parseFloat(expenseAmount.value),
    category: expenseCategory.value,
    date: expenseDate.value,
  };

  if (state.editingId) {
    // Update existing
    state.expenses = state.expenses.map((item) =>
      item.id === state.editingId ? { ...item, ...payload } : item,
    );
  } else {
    // Create new
    state.expenses.push({
      id: Date.now().toString(),
      ...payload,
    });
  }

  persistState();
  resetExpenseForm();
  syncUI();
});

// Populate Form for Editing
const handleEditClick = (id) => {
  const item = state.expenses.find((exp) => exp.id === id);
  if (!item) return;

  state.editingId = item.id;
  expenseTitle.value = item.title;
  expenseAmount.value = item.amount;
  expenseCategory.value = item.category;
  expenseDate.value = item.date;

  formTitle.textContent = "Edit Expense";
  submitExpenseBtn.textContent = "Update Expense";
  cancelEditBtn.classList.remove("hidden");
  clearErrors();

  expenseTitle.focus();
};

// Handle Delete
const handleDeleteClick = (id) => {
  state.expenses = state.expenses.filter((item) => item.id !== id);
  if (state.editingId === id) {
    resetExpenseForm();
  }
  persistState();
  syncUI();
};

// Event Delegation for Edit & Delete buttons
expenseList.addEventListener("click", (e) => {
  const target = e.target;
  const id = target.dataset.id;
  if (!id) return;

  if (target.classList.contains("edit-btn")) {
    handleEditClick(id);
  } else if (target.classList.contains("delete-btn")) {
    handleDeleteClick(id);
  }
});

// Cancel Edit Mode
cancelEditBtn.addEventListener("click", resetExpenseForm);

// Handle Budget Update
budgetForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = Number(budgetInput.value);
  if (val >= 0) {
    state.budget = val;
    budgetInput.value = "";
    persistState();
    renderBudgetOverview();
  }
});

// Handle Category Filter Clicks
categoryPillsContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("pill")) {
    state.filter = e.target.dataset.cat;
    syncUI();
  }
});

// Handle Live Search Input
searchInput.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderExpenseList();
});

// Theme Toggle Button
if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    persistState();
    renderTheme();
  });
}

// Demo Data Loader
demoBtn.addEventListener("click", () => {
  state.expenses = [...DEMO_DATA];
  state.budget = 25000;
  persistState();
  resetExpenseForm();
  syncUI();
});

// Clear All Data
clearBtn.addEventListener("click", () => {
  if (
    confirm(
      "Are you sure you want to delete all expenses and reset the budget?",
    )
  ) {
    state.expenses = [];
    state.budget = 0;
    persistState();
    resetExpenseForm();
    syncUI();
  }
});

// ==========================================
// 8. INITIALIZATION
// ==========================================
setDefaultDate();
renderTheme();
syncUI();
