# 💳 SmartExpense Tracker — Full Stack

A full-stack personal finance tracker with a **React frontend** and a **Python Flask backend** backed by SQLite.

---

## 📁 Project Structure

```
expensetracker/
├── backend/
│   ├── app.py                  ← Flask REST API (all routes)
│   ├── requirements.txt        ← Python dependencies
│   └── expensetracker.db       ← SQLite database (auto-created on first run)
├── frontend/
│   ├── src/
│   │   ├── main.jsx            ← React entry point
│   │   ├── SmartExpenseTracker.jsx  ← Full UI (Dashboard, Transactions, Budgets, Reports, Import)
│   │   └── api.js              ← All API calls in one place
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── start.sh                    ← One-command startup (Mac/Linux)
├── start.bat                   ← One-command startup (Windows)
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** — [python.org](https://www.python.org/downloads/)
- **Node.js 18+ & npm** — [nodejs.org](https://nodejs.org/) (LTS version)

---

### ▶ Option 1 — One-command startup

**Mac / Linux:**
```bash
chmod +x start.sh
./start.sh
```

**Windows:**
```
start.bat
```

---

### ▶ Option 2 — Manual startup (two terminals)

#### Terminal 1 — Start the Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```
✅ Backend runs at → **http://localhost:5000**

#### Terminal 2 — Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
✅ Frontend runs at → **http://localhost:3000**

---

## 🔑 Demo Login

Click **"⚡ Try Demo Account"** on the login screen — it auto-creates and logs in a demo user with sample transaction history.

Or register your own account — sample data is seeded on first login.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 Auth | Register / Login with per-user data isolation |
| 📊 Dashboard | Income, expense, net balance, savings rate, charts, recent transactions |
| 💸 Transactions | Add / Edit / Delete with auto-categorization by description |
| 🎯 Budgets | Set monthly limits per category with live progress bars and over-budget alerts |
| 📈 Reports | 6-month trend line chart + all-time category breakdown |
| 📥 CSV Import | Drag-and-drop CSV file import with preview before saving |
| 💱 Multi-currency | Supports INR, USD, EUR, GBP with automatic INR conversion |
| 🌙 Dark theme | Fully dark UI using #0d1117 GitHub-style palette |

---

## 🛠️ API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login, returns user object |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | Get all transactions for user |
| POST | `/api/transactions` | Create a new transaction |
| PUT | `/api/transactions/:id` | Update a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets` | Get all budgets |
| POST | `/api/budgets` | Create or update a budget |
| DELETE | `/api/budgets/:id` | Delete a budget |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics` | Monthly summary + 6-month trend |

---

## 🗄️ Database Schema

### users
| Column | Type | Notes |
|--------|------|-------|
| id | TEXT (UUID) | Primary key |
| name | TEXT | Full name |
| email | TEXT | Unique |
| password | TEXT | Plain text (use hashing in production) |
| currency | TEXT | Default INR |

### transactions
| Column | Type | Notes |
|--------|------|-------|
| id | TEXT (UUID) | Primary key |
| user_id | TEXT | Foreign key → users |
| amount | REAL | Transaction amount |
| currency | TEXT | INR / USD / EUR / GBP |
| type | TEXT | "income" or "expense" |
| category | TEXT | Auto-categorized or manual |
| description | TEXT | Free text |
| date | TEXT | YYYY-MM-DD |
| source | TEXT | "manual" or "csv" |

### budgets
| Column | Type | Notes |
|--------|------|-------|
| id | TEXT (UUID) | Primary key |
| user_id | TEXT | Foreign key → users |
| category | TEXT | One budget per category |
| amount | REAL | Budget limit |
| currency | TEXT | INR / USD / EUR / GBP |
| period | TEXT | "monthly" |

---

## 🧠 Smart Auto-Categorization

When you type a transaction description, the app automatically suggests a category:

| Keywords | Category |
|----------|----------|
| uber, ola, metro, train, taxi | 🚗 Transport |
| zomato, swiggy, restaurant, food | 🍜 Food & Dining |
| amazon, flipkart, myntra, shop | 🛍️ Shopping |
| rent, house, pg, hostel | 🏠 Housing & Rent |
| electricity, internet, phone, bill | ⚡ Bills & Utilities |
| hospital, doctor, pharmacy | 💊 Health |
| course, school, tuition, book | 📚 Education |
| netflix, spotify, movie, game | 🎬 Entertainment |
| flight, hotel, trip, travel | ✈️ Travel |
| salary, freelance, dividend | 💰 Income |

---

## 📥 CSV Import Format

Your CSV file should have these columns:

```csv
date,description,amount,currency,type
2026-05-01,Monthly Salary,50000,INR,income
2026-05-03,Zomato order,450,INR,expense
2026-05-05,Uber ride,180,INR,expense
```

A sample CSV can be downloaded from the Import page inside the app.

---

## 🔧 Common Issues

| Problem | Fix |
|---------|-----|
| `npm not recognized` | Install Node.js from nodejs.org |
| `pip not found` | Use `pip3` instead |
| `python not found` | Use `py` (Windows) or `python3` (Mac/Linux) |
| Port 5000 in use | `lsof -i :5000` → kill that process |
| Port 3000 in use | Edit `vite.config.js` → change port to 3001 |
| CORS error in browser | Make sure Flask is running before the frontend |
| `Module not found: recharts` | Run `npm install` in the `frontend/` folder |

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Recharts |
| Backend | Python 3, Flask, Flask-CORS |
| Database | SQLite (file-based, zero config) |
| Charts | Recharts (Bar, Line, Pie) |
| Styling | Inline CSS, dark theme |
