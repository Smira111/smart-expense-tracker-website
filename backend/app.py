"""
SmartExpense Tracker - Flask Backend
REST API with SQLite database
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os
import json
import uuid
import re
from datetime import datetime

app = Flask(__name__)
CORS(app)

DB_PATH = os.path.join(os.path.dirname(__file__), "expensetracker.db")

# ─── DB INIT ──────────────────────────────────────────────────────────────────

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    c = conn.cursor()

    c.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            currency TEXT DEFAULT 'INR',
            created_at TEXT DEFAULT (datetime('now'))
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            amount REAL NOT NULL,
            currency TEXT DEFAULT 'INR',
            type TEXT NOT NULL,
            category TEXT,
            description TEXT,
            date TEXT,
            source TEXT DEFAULT 'manual',
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS budgets (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            category TEXT NOT NULL,
            amount REAL NOT NULL,
            currency TEXT DEFAULT 'INR',
            period TEXT DEFAULT 'monthly',
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    conn.commit()
    conn.close()


# ─── HELPERS ──────────────────────────────────────────────────────────────────

FX = {"INR": 1, "USD": 83, "EUR": 91, "GBP": 106}

def to_inr(amount, currency):
    return amount * FX.get(currency, 1)

def auto_categorize(description):
    d = (description or "").lower()
    if re.search(r'uber|ola|metro|bus|train|taxi|cab', d): return "Transport"
    if re.search(r'zomato|swiggy|cafe|restaurant|food|lunch|dinner|breakfast|pizza|burger', d): return "Food & Dining"
    if re.search(r'amazon|flipkart|myntra|shop|mall|store', d): return "Shopping"
    if re.search(r'rent|house|apartment|pg|hostel', d): return "Housing & Rent"
    if re.search(r'bill|electricity|water|gas|internet|wifi|phone|mobile', d): return "Bills & Utilities"
    if re.search(r'hospital|clinic|medicine|doctor|pharmacy|health', d): return "Health"
    if re.search(r'college|school|course|tuition|fee|book|education', d): return "Education"
    if re.search(r'movie|netflix|spotify|game|concert|entertainment', d): return "Entertainment"
    if re.search(r'flight|hotel|travel|trip|tour|holiday', d): return "Travel"
    if re.search(r'salary|freelance|income|payment received|dividend', d): return "Income"
    return "Other"

def seed_demo_data(user_id):
    conn = get_db()
    now = datetime.now()

    transactions = []
    # Current month
    base = [
        (50000, "INR", "income", "Income", "Monthly Salary", 1),
        (5000,  "INR", "income", "Income", "Freelance Project", 5),
        (12000, "INR", "expense", "Housing & Rent", "Monthly Rent", 2),
        (3200,  "INR", "expense", "Food & Dining", "Zomato orders", 8),
        (1500,  "INR", "expense", "Transport", "Uber rides", 10),
        (4500,  "INR", "expense", "Shopping", "Amazon orders", 12),
        (2000,  "INR", "expense", "Bills & Utilities", "Electricity + Internet", 6),
        (800,   "INR", "expense", "Entertainment", "Netflix + Spotify", 3),
        (1200,  "INR", "expense", "Health", "Pharmacy", 14),
        (600,   "INR", "expense", "Education", "Udemy Course", 7),
    ]
    for amount, currency, txn_type, category, desc, day in base:
        d = datetime(now.year, now.month, day).strftime("%Y-%m-%d")
        transactions.append((str(uuid.uuid4()), user_id, amount, currency, txn_type, category, desc, d, "manual"))

    # Last 5 months
    import random
    for m in range(1, 6):
        month = now.month - m
        year = now.year
        while month <= 0:
            month += 12
            year -= 1
        d = datetime(year, month, 15).strftime("%Y-%m-%d")
        d1 = datetime(year, month, 1).strftime("%Y-%m-%d")
        transactions.append((str(uuid.uuid4()), user_id, int(45000 + random.random() * 10000), "INR", "income", "Income", "Salary", d1, "manual"))
        transactions.append((str(uuid.uuid4()), user_id, int(15000 + random.random() * 10000), "INR", "expense", "Housing & Rent", "Rent", d, "manual"))
        transactions.append((str(uuid.uuid4()), user_id, int(2000 + random.random() * 3000), "INR", "expense", "Food & Dining", "Food", d, "manual"))
        transactions.append((str(uuid.uuid4()), user_id, int(1000 + random.random() * 2000), "INR", "expense", "Shopping", "Shopping", d, "manual"))

    conn.executemany(
        "INSERT INTO transactions (id,user_id,amount,currency,type,category,description,date,source) VALUES (?,?,?,?,?,?,?,?,?)",
        transactions
    )

    budgets = [
        (str(uuid.uuid4()), user_id, "Food & Dining", 5000, "INR", "monthly"),
        (str(uuid.uuid4()), user_id, "Shopping", 4000, "INR", "monthly"),
        (str(uuid.uuid4()), user_id, "Transport", 2000, "INR", "monthly"),
        (str(uuid.uuid4()), user_id, "Entertainment", 1000, "INR", "monthly"),
    ]
    conn.executemany(
        "INSERT INTO budgets (id,user_id,category,amount,currency,period) VALUES (?,?,?,?,?,?)",
        budgets
    )
    conn.commit()
    conn.close()


def require_user(req):
    uid = req.headers.get("X-User-Id") or req.args.get("user_id")
    if not uid:
        return None, (jsonify({"error": "Unauthorized"}), 401)
    return uid, None


def txn_to_dict(row):
    return dict(row)

def budget_to_dict(row):
    return dict(row)


# ─── ROOT ─────────────────────────────────────────────────────────────────────

@app.route("/", methods=["GET"])
def root():
    return """
    <html><body style="font-family:sans-serif;padding:40px;background:#0d1117;color:#e6edf3">
    <h2>💳 SmartExpense API — Running!</h2>
    <p>Backend is up. Open the <b>React frontend</b> at:
       <a href="http://localhost:3000" style="color:#8b5cf6">http://localhost:3000</a></p>
    <p style="color:#8b949e">API base: <code>http://localhost:5000/api/...</code></p>
    <a href="/api/health" style="color:#8b5cf6">/api/health</a>
    </body></html>
    """

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


# ─── AUTH ─────────────────────────────────────────────────────────────────────

@app.route("/api/auth/register", methods=["POST"])
def register():
    body = request.get_json()
    name = (body.get("name") or "").strip()
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400
    conn = get_db()
    if conn.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone():
        conn.close()
        return jsonify({"error": "Email already exists"}), 409
    uid = str(uuid.uuid4())
    conn.execute("INSERT INTO users (id,name,email,password) VALUES (?,?,?,?)", (uid, name, email, password))
    conn.commit()
    row = conn.execute("SELECT id,name,email,currency,created_at FROM users WHERE id=?", (uid,)).fetchone()
    conn.close()
    seed_demo_data(uid)
    return jsonify({"user": dict(row)}), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    body = request.get_json()
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    conn = get_db()
    row = conn.execute("SELECT id,name,email,currency,created_at FROM users WHERE email=? AND password=?", (email, password)).fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Invalid credentials"}), 401
    return jsonify({"user": dict(row)})


# ─── TRANSACTIONS ─────────────────────────────────────────────────────────────

@app.route("/api/transactions", methods=["GET"])
def get_transactions():
    uid, err = require_user(request)
    if err: return err
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM transactions WHERE user_id=? ORDER BY date DESC, created_at DESC", (uid,)
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route("/api/transactions", methods=["POST"])
def create_transaction():
    uid, err = require_user(request)
    if err: return err
    body = request.get_json()
    amount = body.get("amount")
    if not amount or float(amount) <= 0:
        return jsonify({"error": "Valid amount is required"}), 400
    category = body.get("category") or auto_categorize(body.get("description", ""))
    txn_type = "income" if category == "Income" else (body.get("type") or "expense")
    tid = str(uuid.uuid4())
    date = body.get("date") or datetime.now().strftime("%Y-%m-%d")
    conn = get_db()
    conn.execute(
        "INSERT INTO transactions (id,user_id,amount,currency,type,category,description,date,source) VALUES (?,?,?,?,?,?,?,?,?)",
        (tid, uid, float(amount), body.get("currency","INR"), txn_type, category,
         body.get("description",""), date, body.get("source","manual"))
    )
    conn.commit()
    row = conn.execute("SELECT * FROM transactions WHERE id=?", (tid,)).fetchone()
    conn.close()
    return jsonify(dict(row)), 201


@app.route("/api/transactions/<tid>", methods=["PUT"])
def update_transaction(tid):
    uid, err = require_user(request)
    if err: return err
    body = request.get_json()
    conn = get_db()
    row = conn.execute("SELECT * FROM transactions WHERE id=? AND user_id=?", (tid, uid)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Not found"}), 404
    category = body.get("category") or auto_categorize(body.get("description",""))
    txn_type = "income" if category == "Income" else (body.get("type") or row["type"])
    conn.execute(
        "UPDATE transactions SET amount=?,currency=?,type=?,category=?,description=?,date=? WHERE id=? AND user_id=?",
        (float(body.get("amount", row["amount"])), body.get("currency", row["currency"]),
         txn_type, category, body.get("description", row["description"]),
         body.get("date", row["date"]), tid, uid)
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM transactions WHERE id=?", (tid,)).fetchone()
    conn.close()
    return jsonify(dict(updated))


@app.route("/api/transactions/<tid>", methods=["DELETE"])
def delete_transaction(tid):
    uid, err = require_user(request)
    if err: return err
    conn = get_db()
    result = conn.execute("DELETE FROM transactions WHERE id=? AND user_id=?", (tid, uid))
    conn.commit()
    conn.close()
    if result.rowcount == 0:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"success": True})


# ─── BUDGETS ──────────────────────────────────────────────────────────────────

@app.route("/api/budgets", methods=["GET"])
def get_budgets():
    uid, err = require_user(request)
    if err: return err
    conn = get_db()
    rows = conn.execute("SELECT * FROM budgets WHERE user_id=?", (uid,)).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route("/api/budgets", methods=["POST"])
def create_or_update_budget():
    uid, err = require_user(request)
    if err: return err
    body = request.get_json()
    category = body.get("category","").strip()
    amount = body.get("amount")
    if not category or not amount:
        return jsonify({"error": "category and amount are required"}), 400
    conn = get_db()
    existing = conn.execute("SELECT id FROM budgets WHERE user_id=? AND category=?", (uid, category)).fetchone()
    if existing:
        conn.execute(
            "UPDATE budgets SET amount=?,currency=?,period=? WHERE id=?",
            (float(amount), body.get("currency","INR"), body.get("period","monthly"), existing["id"])
        )
        bid = existing["id"]
    else:
        bid = str(uuid.uuid4())
        conn.execute(
            "INSERT INTO budgets (id,user_id,category,amount,currency,period) VALUES (?,?,?,?,?,?)",
            (bid, uid, category, float(amount), body.get("currency","INR"), body.get("period","monthly"))
        )
    conn.commit()
    row = conn.execute("SELECT * FROM budgets WHERE id=?", (bid,)).fetchone()
    conn.close()
    return jsonify(dict(row)), 201


@app.route("/api/budgets/<bid>", methods=["DELETE"])
def delete_budget(bid):
    uid, err = require_user(request)
    if err: return err
    conn = get_db()
    conn.execute("DELETE FROM budgets WHERE id=? AND user_id=?", (bid, uid))
    conn.commit()
    conn.close()
    return jsonify({"success": True})


# ─── ANALYTICS ────────────────────────────────────────────────────────────────

@app.route("/api/analytics", methods=["GET"])
def analytics():
    uid, err = require_user(request)
    if err: return err
    now = datetime.now()
    conn = get_db()

    # This month
    month_str = now.strftime("%Y-%m")
    rows = conn.execute(
        "SELECT * FROM transactions WHERE user_id=? AND date LIKE ?", (uid, month_str + "%")
    ).fetchall()

    total_income = sum(r["amount"] * FX.get(r["currency"], 1) for r in rows if r["type"] == "income")
    total_expense = sum(r["amount"] * FX.get(r["currency"], 1) for r in rows if r["type"] == "expense")

    # Category breakdown
    cat_totals = {}
    for r in rows:
        if r["type"] == "expense":
            cat_totals[r["category"]] = cat_totals.get(r["category"], 0) + r["amount"] * FX.get(r["currency"], 1)

    # 6-month trend
    trend = []
    for i in range(5, -1, -1):
        m = now.month - i
        y = now.year
        while m <= 0:
            m += 12
            y -= 1
        ms = f"{y}-{m:02d}"
        month_rows = conn.execute(
            "SELECT * FROM transactions WHERE user_id=? AND date LIKE ?", (uid, ms + "%")
        ).fetchall()
        label = datetime(y, m, 1).strftime("%b")
        trend.append({
            "month": label,
            "Income": round(sum(r["amount"] * FX.get(r["currency"], 1) for r in month_rows if r["type"] == "income")),
            "Expense": round(sum(r["amount"] * FX.get(r["currency"], 1) for r in month_rows if r["type"] == "expense")),
        })

    conn.close()
    net = total_income - total_expense
    savings_rate = round((net / total_income * 100), 1) if total_income > 0 else 0

    return jsonify({
        "totalIncome": round(total_income),
        "totalExpense": round(total_expense),
        "net": round(net),
        "savingsRate": savings_rate,
        "categoryTotals": cat_totals,
        "trend": trend,
    })


if __name__ == "__main__":
    init_db()
    print("✅ SmartExpense DB initialized")
    print("🚀 Starting API on http://localhost:5000")
    app.run(debug=True, port=5000)
