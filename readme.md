# RupeeTracker

RupeeTracker is an accessible, zero-dependency personal expense and budget manager built with vanilla HTML5, CSS3, and JavaScript. Designed specifically for Indian Rupee (₹) tracking, it runs entirely client-side in the browser and keeps all financial data private by storing it inside `localStorage`.

---

[![Deploy to GitHub Pages](https://github.com/rajeshm100/SWYNEX-Expense-Tracker-Web-App/actions/workflows/deploy.yml/badge.svg)](https://github.com/rajeshm100/SWYNEX-Expense-Tracker-Web-App/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/demo-online-brightgreen)](https://rajeshm100.github.io/SWYNEX-Expense-Tracker-Web-App/)

---

## Screenshots

### Desktop View

![RupeeTracker Desktop Dashboard Light Mode](light-mode.png)
![RupeeTracker Desktop Dashboard Dark Mode](dark-mode.png)

---

## Features

- **Budget Management**: Set and track a monthly budget. The overview dashboard displays total budget, total spend, remaining balance, and an automated status badge (`On Track` vs. `Over Budget`).
- **Expense CRUD Operations**: Create, read, edit, and delete transactions with full data validation for titles, positive numeric amounts, categories, and calendar dates.
- **Stacked Mobile Table Architecture**: Fully adaptive transaction section switches from a multi-column desktop data table to an accessible, stacked-card layout on screens $\le 600\,\text{px}$, preventing mobile horizontal scrollbars while preserving data semantics.
- **Dynamic Category Analytics**: Real-time spending breakdown bars calculate percentage allocations dynamically across expense categories.
- **Search & Filter Engine**: Debounced search input paired with category pills filters transactions instantly without page refreshes.
- **CSV Data Export**: Direct export of logged transactions to a formatted `.csv` file with automated CSV injection defense.
- **Theme Persistence**: Light and Dark mode options matching user preferences or system OS defaults (`prefers-color-scheme`).
- **Demo Mode & Data Reset**: Single-click demo dataset generation for quick testing, alongside a global clear option.

---

## File Structure

```text
rupeetracker/
├── index.html       # Semantic layout, ARIA live regions, and forms
├── styles.css       # CSS custom properties, responsive layout, and mobile card rules
├── app.js           # Central state manager, form validation, and DOM rendering
└── README.md        # Project documentation
```

## Getting Started

Because RupeeTracker has zero external build tools, frameworks, or runtime dependencies, it runs out of the box in any modern web browser.

## Prerequisites

A modern browser such as Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari with JavaScript enabled.

## Installation & Launch

Clone or download the repository to your local machine:

```bash
git clone https://github.com/rajeshm100/SWYNEX-Expense-Tracker-Web-App.git
cd rupeetracker
```

Open index.html directly in your browser:
Double-click index.html from your file explorer, or
Serve it using a lightweight local development server:

# Using Python 3

```bash
python3 -m http.server 8000
```

# Using Node.js (npx)

```bash
npx serve
```

Navigate to http://localhost:8000 (or the port specified by your local server).

## Data Schema & Storage

State is centrally managed in memory and synchronized to localStorage under three keys:

Key Type Description Default

| Key              | Type            | Description                            | Default      |
| :--------------- | :-------------- | :------------------------------------- | :----------- |
| `rupee_budget`   | `Number`        | Monthly spending limit                 | `25000`      |
| `rupee_expenses` | `Array<Object>` | Collection of expense records          | `[]`         |
| `rupee_theme`    | `String`        | Selected theme (`"light"` or `"dark"`) | OS Preferred |

## Expense Object Structure

```json
{
  "id": "1",
  "title": "Monthly Groceries",
  "amount": 4850,
  "category": "Food & Dining",
  "date": "2025-05-02"
}
```
