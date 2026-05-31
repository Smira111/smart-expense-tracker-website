import { useState, useEffect, useCallback, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import * as api from "./api";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: "Food & Dining",    icon: "🍜", color: "#f97316" },
  { name: "Housing & Rent",   icon: "🏠", color: "#8b5cf6" },
  { name: "Transport",        icon: "🚗", color: "#3b82f6" },
  { name: "Shopping",         icon: "🛍️", color: "#ec4899" },
  { name: "Bills & Utilities",icon: "⚡", color: "#eab308" },
  { name: "Health",           icon: "💊", color: "#22c55e" },
  { name: "Education",        icon: "📚", color: "#06b6d4" },
  { name: "Entertainment",    icon: "🎬", color: "#f43f5e" },
  { name: "Travel",           icon: "✈️", color: "#a855f7" },
  { name: "Income",           icon: "💰", color: "#10b981" },
  { name: "Other",            icon: "📌", color: "#6b7280" },
];

const CURRENCIES = ["INR", "USD", "EUR", "GBP"];
const FX = { INR: 1, USD: 83, EUR: 91, GBP: 106 };

function toINR(amount, currency) { return amount * (FX[currency] || 1); }

function fmt(amount, currency = "INR") {
  const symbols = { INR: "₹", USD: "$", EUR: "€", GBP: "£" };
  return `${symbols[currency] || ""}${Math.abs(amount).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function autoCategorize(description) {
  const d = (description || "").toLowerCase();
  if (/uber|ola|metro|bus|train|taxi|cab/.test(d))                          return "Transport";
  if (/zomato|swiggy|cafe|restaurant|food|lunch|dinner|breakfast|pizza|burger/.test(d)) return "Food & Dining";
  if (/amazon|flipkart|myntra|shop|mall|store/.test(d))                     return "Shopping";
  if (/rent|house|apartment|pg|hostel/.test(d))                             return "Housing & Rent";
  if (/bill|electricity|water|gas|internet|wifi|phone|mobile/.test(d))      return "Bills & Utilities";
  if (/hospital|clinic|medicine|doctor|pharmacy|health/.test(d))            return "Health";
  if (/college|school|course|tuition|fee|book|education/.test(d))           return "Education";
  if (/movie|netflix|spotify|game|concert|entertainment/.test(d))           return "Entertainment";
  if (/flight|hotel|travel|trip|tour|holiday/.test(d))                      return "Travel";
  if (/salary|freelance|income|payment received|dividend/.test(d))          return "Income";
  return "Other";
}

// ─── Shared Styles ────────────────────────────────────────────────────────────

const inputStyle = {
  width: "100%", padding: "11px 14px", marginBottom: 12,
  border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10,
  background: "rgba(0,0,0,0.3)", color: "#fff", fontSize: 14,
  outline: "none", boxSizing: "border-box", fontFamily: "inherit"
};
const labelStyle   = { display: "block", fontSize: 12, color: "#8b949e", marginBottom: 5, fontWeight: 500 };
const inputStyle2  = { width: "100%", padding: "9px 12px", border: "1px solid #30363d", borderRadius: 8, background: "#0d1117", color: "#e6edf3", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" };
const selectStyle  = { width: "100%", padding: "9px 12px", border: "1px solid #30363d", borderRadius: 8, background: "#0d1117", color: "#e6edf3", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" };

// ─── Auth Page ────────────────────────────────────────────────────────────────

function AuthPage({ onLogin, onRegister }) {
  const [tab, setTab]     = useState("login");
  const [form, setForm]   = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setError(""); setLoading(true);
    try {
      const result = tab === "login"
        ? await onLogin(form.email, form.password)
        : await onRegister(form.name, form.email, form.password);
      if (result?.error) setError(result.error);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const demoLogin = async () => {
    setLoading(true);
    try {
      await onRegister("Demo User", "demo@expense.app", "demo123");
    } catch {
      // already exists — try login
      try { await onLogin("demo@expense.app", "demo123"); } catch {}
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>💳</div>
          <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: 0 }}>SmartExpense</h1>
          <p style={{ color: "rgba(255,255,255,0.5)", margin: "4px 0 0", fontSize: 14 }}>Your personal finance command center</p>
        </div>
        <div style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 20, padding: 32 }}>
          <div style={{ display: "flex", background: "rgba(0,0,0,0.3)", borderRadius: 10, marginBottom: 24, padding: 4 }}>
            {["login", "register"].map(t => (
              <button key={t} onClick={() => { setTab(t); setError(""); }}
                style={{ flex: 1, padding: 8, border: "none", borderRadius: 7, cursor: "pointer", background: tab === t ? "rgba(139,92,246,0.8)" : "transparent", color: tab === t ? "#fff" : "rgba(255,255,255,0.5)", fontWeight: 600, fontSize: 14, textTransform: "capitalize" }}>
                {t === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>
          {tab === "register" && (
            <input placeholder="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={inputStyle} />
          )}
          <input placeholder="Email address" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} style={inputStyle} />
          <input placeholder="Password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && handle()} style={{ ...inputStyle, marginBottom: 0 }} />
          {error && <p style={{ color: "#f87171", fontSize: 13, margin: "8px 0 0" }}>{error}</p>}
          <button onClick={handle} disabled={loading} style={{ width: "100%", marginTop: 20, padding: 12, border: "none", borderRadius: 10, background: "linear-gradient(135deg, #8b5cf6, #6366f1)", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
            {loading ? "..." : tab === "login" ? "Sign In →" : "Create Account →"}
          </button>
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <button onClick={demoLogin} style={{ background: "none", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 8, color: "rgba(255,255,255,0.6)", padding: "8px 20px", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
              ⚡ Try Demo Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Layout ───────────────────────────────────────────────────────────────────

function Layout({ children, page, setPage, user, onLogout, alerts }) {
  const nav = [
    { id: "dashboard",    label: "Dashboard",   icon: "📊" },
    { id: "transactions", label: "Transactions", icon: "💸" },
    { id: "budgets",      label: "Budgets",      icon: "🎯" },
    { id: "reports",      label: "Reports",      icon: "📈" },
    { id: "import",       label: "Import CSV",   icon: "📥" },
  ];
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0d1117", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#e6edf3" }}>
      <aside style={{ width: 220, background: "#161b22", borderRight: "1px solid #21262d", display: "flex", flexDirection: "column", padding: "20px 12px", flexShrink: 0 }}>
        <div style={{ padding: "8px 12px 24px", borderBottom: "1px solid #21262d", marginBottom: 12 }}>
          <div style={{ fontSize: 22 }}>💳</div>
          <div style={{ fontWeight: 800, fontSize: 16, color: "#fff", marginTop: 4 }}>SmartExpense</div>
          <div style={{ fontSize: 12, color: "#8b949e", marginTop: 2 }}>Hello, {user.name.split(" ")[0]} 👋</div>
        </div>
        {alerts > 0 && (
          <div style={{ background: "rgba(248,81,73,0.15)", border: "1px solid rgba(248,81,73,0.3)", borderRadius: 8, padding: "8px 12px", marginBottom: 12, fontSize: 12, color: "#f85149" }}>
            ⚠️ {alerts} budget{alerts > 1 ? "s" : ""} over limit!
          </div>
        )}
        {nav.map(n => (
          <button key={n.id} onClick={() => setPage(n.id)}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer", textAlign: "left", background: page === n.id ? "rgba(139,92,246,0.2)" : "transparent", color: page === n.id ? "#a78bfa" : "#8b949e", fontWeight: page === n.id ? 600 : 400, fontSize: 14, borderLeft: page === n.id ? "2px solid #8b5cf6" : "2px solid transparent", transition: "all 0.15s", width: "100%", marginBottom: 2 }}>
            <span>{n.icon}</span> {n.label}
          </button>
        ))}
        <div style={{ marginTop: "auto", borderTop: "1px solid #21262d", paddingTop: 12 }}>
          <button onClick={onLogout} style={{ width: "100%", padding: "9px 12px", border: "1px solid #21262d", borderRadius: 8, background: "transparent", color: "#8b949e", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
            🚪 Sign Out
          </button>
        </div>
      </aside>
      <main style={{ flex: 1, overflow: "auto", padding: "28px 32px" }}>{children}</main>
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 60 }}>
      <div style={{ width: 36, height: 36, border: "3px solid #21262d", borderTop: "3px solid #8b5cf6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ msg, type }) {
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, background: type === "error" ? "#f85149" : "#10b981", color: "#fff", padding: "12px 20px", borderRadius: 10, fontWeight: 600, fontSize: 14, boxShadow: "0 4px 20px rgba(0,0,0,0.3)", animation: "slideUp 0.3s ease" }}>
      <style>{`@keyframes slideUp { from { transform: translateY(20px); opacity:0 } to { transform: translateY(0); opacity:1 } }`}</style>
      {msg}
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ txns, budgets, analytics }) {
  const now = new Date();
  const thisMonth = txns.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalIncome  = analytics?.totalIncome  ?? thisMonth.filter(t => t.type === "income").reduce((a, t) => a + toINR(t.amount, t.currency), 0);
  const totalExpense = analytics?.totalExpense ?? thisMonth.filter(t => t.type === "expense").reduce((a, t) => a + toINR(t.amount, t.currency), 0);
  const net          = totalIncome - totalExpense;
  const savingsRate  = analytics?.savingsRate ?? (totalIncome > 0 ? ((net / totalIncome) * 100).toFixed(1) : 0);

  const catData = CATEGORIES.filter(c => c.name !== "Income").map(c => ({
    name: c.name, icon: c.icon, color: c.color,
    value: thisMonth.filter(t => t.type === "expense" && t.category === c.name).reduce((a, t) => a + toINR(t.amount, t.currency), 0)
  })).filter(c => c.value > 0).sort((a, b) => b.value - a.value);

  const trendData = analytics?.trend ?? [];
  const recentTxns = txns.slice(0, 5);

  return (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800, color: "#fff" }}>
        Dashboard <span style={{ fontSize: 14, color: "#8b949e", fontWeight: 400 }}>— {now.toLocaleString("en-IN", { month: "long", year: "numeric" })}</span>
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Income",   value: fmt(totalIncome),        icon: "📈", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
          { label: "Total Expenses", value: fmt(totalExpense),       icon: "📉", color: "#f85149", bg: "rgba(248,81,73,0.1)" },
          { label: "Net Balance",    value: fmt(net),                icon: "💎", color: net >= 0 ? "#10b981" : "#f85149", bg: net >= 0 ? "rgba(16,185,129,0.1)" : "rgba(248,81,73,0.1)" },
          { label: "Savings Rate",   value: `${savingsRate}%`,       icon: "🎯", color: "#8b5cf6", bg: "rgba(139,92,246,0.1)" },
        ].map((k, i) => (
          <div key={i} style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 12, color: "#8b949e", marginBottom: 6 }}>{k.label}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.value}</div>
              </div>
              <div style={{ background: k.bg, borderRadius: 10, padding: "8px 10px", fontSize: 18 }}>{k.icon}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 24 }}>
        <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, padding: 20 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, color: "#e6edf3", fontWeight: 600 }}>Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trendData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
              <XAxis dataKey="month" tick={{ fill: "#8b949e", fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fill: "#8b949e", fontSize: 11 }} axisLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={v => fmt(v)} contentStyle={{ background: "#1c2128", border: "1px solid #30363d", borderRadius: 8, color: "#e6edf3" }} />
              <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Expense" fill="#f85149" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, padding: 20 }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 15, color: "#e6edf3", fontWeight: 600 }}>Category Breakdown</h3>
          {catData.length === 0 ? <div style={{ color: "#8b949e", fontSize: 13, paddingTop: 20 }}>No expense data</div> : (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                    {catData.map((c, i) => <Cell key={i} fill={c.color} />)}
                  </Pie>
                  <Tooltip formatter={v => fmt(v)} contentStyle={{ background: "#1c2128", border: "1px solid #30363d", borderRadius: 8, color: "#e6edf3" }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {catData.slice(0, 4).map((c, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#8b949e" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.color, display: "inline-block" }} />
                      {c.icon} {c.name}
                    </span>
                    <span style={{ color: "#e6edf3", fontWeight: 600 }}>{fmt(c.value)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, padding: 20 }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 15, color: "#e6edf3", fontWeight: 600 }}>Recent Transactions</h3>
        {recentTxns.length === 0 ? <div style={{ color: "#8b949e", fontSize: 13 }}>No transactions yet</div> : (
          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {recentTxns.map(t => {
              const cat = CATEGORIES.find(c => c.name === t.category) || CATEGORIES[CATEGORIES.length - 1];
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #21262d" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: cat.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{cat.icon}</div>
                    <div>
                      <div style={{ fontSize: 14, color: "#e6edf3", fontWeight: 500 }}>{t.description || t.category}</div>
                      <div style={{ fontSize: 12, color: "#8b949e" }}>{fmtDate(t.date)} · {t.category}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: t.type === "income" ? "#10b981" : "#f85149" }}>
                    {t.type === "income" ? "+" : "−"}{fmt(t.amount, t.currency)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Transactions ─────────────────────────────────────────────────────────────

function Transactions({ txns, onAdd, onUpdate, onDelete, loading }) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [filter, setFilter]     = useState({ type: "all", category: "all", search: "" });
  const [form, setForm]         = useState({ type: "expense", amount: "", currency: "INR", description: "", category: "", date: new Date().toISOString().slice(0, 10) });
  const [page, setPage]         = useState(1);
  const PAGE_SIZE = 10;

  const filtered = txns.filter(t => {
    if (filter.type !== "all" && t.type !== filter.type) return false;
    if (filter.category !== "all" && t.category !== filter.category) return false;
    if (filter.search && !((t.description || "").toLowerCase().includes(filter.search.toLowerCase()))) return false;
    return true;
  });
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSubmit = async () => {
    if (!form.amount || isNaN(form.amount)) return;
    if (editId) {
      await onUpdate(editId, { ...form, amount: parseFloat(form.amount) });
      setEditId(null);
    } else {
      await onAdd({ ...form, amount: parseFloat(form.amount) });
    }
    setForm({ type: "expense", amount: "", currency: "INR", description: "", category: "", date: new Date().toISOString().slice(0, 10) });
    setShowForm(false);
  };

  const startEdit = (t) => {
    setForm({ type: t.type, amount: t.amount, currency: t.currency, description: t.description, category: t.category, date: t.date.slice(0, 10) });
    setEditId(t.id);
    setShowForm(true);
  };

  const autoFill = (desc) => {
    const suggested = autoCategorize(desc);
    setForm(f => ({ ...f, description: desc, category: f.category || suggested }));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#fff" }}>Transactions</h2>
        <button onClick={() => { setEditId(null); setForm({ type: "expense", amount: "", currency: "INR", description: "", category: "", date: new Date().toISOString().slice(0, 10) }); setShowForm(true); }}
          style={{ padding: "9px 18px", background: "linear-gradient(135deg, #8b5cf6, #6366f1)", border: "none", borderRadius: 9, color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
          + Add Transaction
        </button>
      </div>

      {showForm && (
        <div style={{ background: "#161b22", border: "1px solid #30363d", borderRadius: 12, padding: 24, marginBottom: 20 }}>
          <h3 style={{ margin: "0 0 16px", color: "#fff", fontSize: 16 }}>{editId ? "Edit" : "Add"} Transaction</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            <div>
              <label style={labelStyle}>Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value, category: "" }))} style={selectStyle}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Amount</label>
              <input type="number" placeholder="0.00" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} style={inputStyle2} />
            </div>
            <div>
              <label style={labelStyle}>Currency</label>
              <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} style={selectStyle}>
                {CURRENCIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: "1 / 3" }}>
              <label style={labelStyle}>Description (auto-categorizes!)</label>
              <input placeholder="What was this for?" value={form.description} onChange={e => autoFill(e.target.value)} style={inputStyle2} />
            </div>
            <div>
              <label style={labelStyle}>Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inputStyle2} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Category</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {CATEGORIES.filter(c => form.type === "income" ? c.name === "Income" : c.name !== "Income").map(c => (
                  <button key={c.name} onClick={() => setForm(f => ({ ...f, category: c.name }))}
                    style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${form.category === c.name ? c.color : "#30363d"}`, background: form.category === c.name ? c.color + "33" : "transparent", color: form.category === c.name ? c.color : "#8b949e", cursor: "pointer", fontSize: 12, fontWeight: 500 }}>
                    {c.icon} {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button onClick={handleSubmit} disabled={loading} style={{ padding: "9px 22px", background: "#8b5cf6", border: "none", borderRadius: 8, color: "#fff", fontWeight: 600, cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Saving…" : editId ? "Update" : "Add Transaction"}
            </button>
            <button onClick={() => { setShowForm(false); setEditId(null); }} style={{ padding: "9px 16px", background: "transparent", border: "1px solid #30363d", borderRadius: 8, color: "#8b949e", cursor: "pointer" }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input placeholder="🔍 Search transactions…" value={filter.search} onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
          style={{ ...inputStyle2, width: 220, marginBottom: 0 }} />
        <select value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))} style={{ ...selectStyle, width: 130 }}>
          <option value="all">All Types</option>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <select value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))} style={{ ...selectStyle, width: 180 }}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
        </select>
      </div>

      {loading ? <Spinner /> : (
        <>
          <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, overflow: "hidden" }}>
            {paged.length === 0 ? (
              <div style={{ padding: 40, textAlign: "center", color: "#8b949e" }}>No transactions found</div>
            ) : paged.map(t => {
              const cat = CATEGORIES.find(c => c.name === t.category) || CATEGORIES[CATEGORIES.length - 1];
              return (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 20px", borderBottom: "1px solid #21262d" }}>
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: cat.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{cat.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, color: "#e6edf3", fontWeight: 500 }}>{t.description || t.category}</div>
                    <div style={{ fontSize: 12, color: "#8b949e" }}>{fmtDate(t.date)} · {t.category} · {t.currency}</div>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: t.type === "income" ? "#10b981" : "#f85149", marginRight: 12 }}>
                    {t.type === "income" ? "+" : "−"}{fmt(t.amount, t.currency)}
                  </div>
                  <button onClick={() => startEdit(t)} style={{ background: "none", border: "1px solid #30363d", borderRadius: 7, color: "#8b949e", padding: "5px 10px", cursor: "pointer", fontSize: 12 }}>Edit</button>
                  <button onClick={() => onDelete(t.id)} style={{ background: "none", border: "1px solid rgba(248,81,73,0.3)", borderRadius: 7, color: "#f85149", padding: "5px 10px", cursor: "pointer", fontSize: 12 }}>Delete</button>
                </div>
              );
            })}
          </div>
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 16 }}>
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  style={{ padding: "6px 12px", borderRadius: 7, border: "1px solid #30363d", background: page === i + 1 ? "#8b5cf6" : "transparent", color: page === i + 1 ? "#fff" : "#8b949e", cursor: "pointer" }}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Budgets ──────────────────────────────────────────────────────────────────

function Budgets({ txns, budgets, onAdd, onDelete, loading }) {
  const [form, setForm] = useState({ category: "", amount: "", currency: "INR", period: "monthly" });

  const now = new Date();
  const thisMonth = txns.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && t.type === "expense";
  });

  const handleAdd = async () => {
    if (!form.category || !form.amount) return;
    await onAdd({ ...form, amount: parseFloat(form.amount) });
    setForm({ category: "", amount: "", currency: "INR", period: "monthly" });
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800, color: "#fff" }}>Budgets</h2>
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 16px", color: "#e6edf3", fontSize: 15 }}>Set a Budget</h3>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 12, alignItems: "end" }}>
          <div>
            <label style={labelStyle}>Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={selectStyle}>
              <option value="">Select category…</option>
              {CATEGORIES.filter(c => c.name !== "Income").map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Amount</label>
            <input type="number" placeholder="0" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} style={inputStyle2} />
          </div>
          <div>
            <label style={labelStyle}>Currency</label>
            <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} style={selectStyle}>
              {CURRENCIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button onClick={handleAdd} disabled={loading} style={{ padding: "9px 18px", background: "#8b5cf6", border: "none", borderRadius: 8, color: "#fff", fontWeight: 600, cursor: "pointer", height: 38 }}>
            {loading ? "…" : "Save"}
          </button>
        </div>
      </div>

      {loading ? <Spinner /> : (
        <div style={{ display: "grid", gap: 12 }}>
          {budgets.length === 0 && <div style={{ color: "#8b949e", textAlign: "center", padding: 40 }}>No budgets set yet</div>}
          {budgets.map(b => {
            const spent = thisMonth.filter(t => t.category === b.category).reduce((a, t) => a + toINR(t.amount, t.currency), 0);
            const limit = toINR(b.amount, b.currency);
            const pct   = Math.min((spent / limit) * 100, 100);
            const over  = spent > limit;
            const cat   = CATEGORIES.find(c => c.name === b.category) || CATEGORIES[CATEGORIES.length - 1];
            return (
              <div key={b.id} style={{ background: "#161b22", border: `1px solid ${over ? "rgba(248,81,73,0.4)" : "#21262d"}`, borderRadius: 12, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 22 }}>{cat.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, color: "#e6edf3" }}>{b.category}</div>
                      <div style={{ fontSize: 12, color: "#8b949e" }}>Monthly budget</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: over ? "#f85149" : "#e6edf3" }}>{fmt(spent)} <span style={{ color: "#8b949e", fontWeight: 400 }}>/ {fmt(b.amount, b.currency)}</span></div>
                    {over && <div style={{ fontSize: 12, color: "#f85149" }}>⚠️ Over by {fmt(spent - limit)}</div>}
                  </div>
                </div>
                <div style={{ height: 8, background: "#21262d", borderRadius: 4, overflow: "hidden", marginBottom: 8 }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: over ? "#f85149" : cat.color, borderRadius: 4, transition: "width 0.5s" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: "#8b949e" }}>{Math.round(pct)}% used</span>
                  <button onClick={() => onDelete(b.id)} style={{ background: "none", border: "1px solid rgba(248,81,73,0.3)", borderRadius: 6, color: "#f85149", padding: "4px 10px", cursor: "pointer", fontSize: 12 }}>Remove</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Reports ──────────────────────────────────────────────────────────────────

function Reports({ txns }) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const label = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
    const monthTxns = txns.filter(t => { const td = new Date(t.date); return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear(); });
    return {
      month: label,
      Income:  Math.round(monthTxns.filter(t => t.type === "income").reduce((a, t) => a + toINR(t.amount, t.currency), 0)),
      Expense: Math.round(monthTxns.filter(t => t.type === "expense").reduce((a, t) => a + toINR(t.amount, t.currency), 0)),
    };
  });

  const catMonthly = CATEGORIES.filter(c => c.name !== "Income").map(c => ({
    name: c.name, icon: c.icon, color: c.color,
    total: txns.filter(t => t.type === "expense" && t.category === c.name).reduce((a, t) => a + toINR(t.amount, t.currency), 0)
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800, color: "#fff" }}>Reports</h2>
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, padding: 20, marginBottom: 20 }}>
        <h3 style={{ margin: "0 0 16px", color: "#e6edf3", fontSize: 15, fontWeight: 600 }}>6-Month Income vs Expense</h3>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={months}>
            <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
            <XAxis dataKey="month" tick={{ fill: "#8b949e", fontSize: 12 }} />
            <YAxis tick={{ fill: "#8b949e", fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={v => fmt(v)} contentStyle={{ background: "#1c2128", border: "1px solid #30363d", borderRadius: 8, color: "#e6edf3" }} />
            <Legend />
            <Line type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="Expense" stroke="#f85149" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, padding: 20 }}>
        <h3 style={{ margin: "0 0 16px", color: "#e6edf3", fontSize: 15, fontWeight: 600 }}>All-Time Spending by Category</h3>
        {catMonthly.map(c => {
          const maxVal = catMonthly[0]?.total || 1;
          return (
            <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: 18, width: 24 }}>{c.icon}</span>
              <span style={{ width: 140, fontSize: 13, color: "#8b949e", flexShrink: 0 }}>{c.name}</span>
              <div style={{ flex: 1, height: 24, background: "#21262d", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(c.total / maxVal) * 100}%`, background: c.color, borderRadius: 6, display: "flex", alignItems: "center", paddingLeft: 8, transition: "width 0.6s" }}>
                  <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>{fmt(c.total)}</span>
                </div>
              </div>
            </div>
          );
        })}
        {catMonthly.length === 0 && <div style={{ color: "#8b949e", textAlign: "center", padding: 20 }}>No expense data yet</div>}
      </div>
    </div>
  );
}

// ─── Import CSV ───────────────────────────────────────────────────────────────

function ImportCSV({ onAdd }) {
  const [preview, setPreview]   = useState([]);
  const [dragging, setDragging] = useState(false);
  const [imported, setImported] = useState(0);
  const [loading, setLoading]   = useState(false);
  const fileRef = useRef(null);

  const parseCSV = (text) => {
    const lines = text.trim().split("\n");
    const headers = lines[0].split(",").map(h => h.trim().replace(/"/g, ""));
    return lines.slice(1).map(line => {
      const vals = line.split(",").map(v => v.trim().replace(/"/g, ""));
      const row = {};
      headers.forEach((h, i) => { row[h] = vals[i] || ""; });
      return row;
    }).filter(r => Object.values(r).some(v => v));
  };

  const processFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try { setPreview(parseCSV(e.target.result).slice(0, 5)); }
      catch { alert("Error parsing CSV"); }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setLoading(true);
    let count = 0;
    for (const row of preview) {
      const amount = parseFloat(row.amount || row.Amount || row.debit || row.credit || 0);
      if (!amount) continue;
      const description = row.description || row.Description || row.memo || "";
      const date = row.date || row.Date || new Date().toISOString().slice(0, 10);
      const currency = (row.currency || row.Currency || "INR").toUpperCase();
      const type = (row.type || "expense").toLowerCase();
      await onAdd({ amount: Math.abs(amount), currency, description, date: new Date(date).toISOString().slice(0, 10), type, source: "csv" });
      count++;
    }
    setImported(count);
    setPreview([]);
    setLoading(false);
  };

  const sampleCSV = `date,description,amount,currency,type\n2026-05-01,Monthly Salary,50000,INR,income\n2026-05-03,Zomato order,450,INR,expense\n2026-05-05,Uber ride,180,INR,expense\n2026-05-08,Amazon shopping,2300,INR,expense`;

  const downloadSample = () => {
    const blob = new Blob([sampleCSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "sample_transactions.csv"; a.click();
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 800, color: "#fff" }}>Import Transactions</h2>
      <div style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 12, padding: 20, marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 8px", color: "#a78bfa", fontSize: 14, fontWeight: 600 }}>📋 CSV Format Guide</h3>
        <p style={{ color: "#8b949e", fontSize: 13, margin: "0 0 8px" }}>Required columns: <code style={{ color: "#a78bfa" }}>date, description, amount, currency, type</code></p>
        <p style={{ color: "#8b949e", fontSize: 13, margin: "0 0 12px" }}>Date: YYYY-MM-DD | Type: income or expense | Currency: INR, USD, EUR, GBP</p>
        <button onClick={downloadSample} style={{ padding: "7px 16px", background: "rgba(139,92,246,0.3)", border: "1px solid rgba(139,92,246,0.5)", borderRadius: 7, color: "#a78bfa", cursor: "pointer", fontSize: 13 }}>⬇️ Download Sample CSV</button>
      </div>
      <div onClick={() => fileRef.current?.click()} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); processFile(e.dataTransfer.files[0]); }}
        style={{ border: `2px dashed ${dragging ? "#8b5cf6" : "#30363d"}`, borderRadius: 12, padding: "48px 24px", textAlign: "center", cursor: "pointer", background: dragging ? "rgba(139,92,246,0.08)" : "#161b22", marginBottom: 24 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
        <div style={{ color: "#e6edf3", fontWeight: 600, marginBottom: 4 }}>Drop CSV file here or click to browse</div>
        <div style={{ color: "#8b949e", fontSize: 13 }}>Supports bank exports, custom CSVs, and expense reports</div>
        <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }} onChange={e => processFile(e.target.files[0])} />
      </div>
      {preview.length > 0 && (
        <div style={{ background: "#161b22", border: "1px solid #21262d", borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid #21262d", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, color: "#e6edf3", fontSize: 15 }}>Preview (first 5 rows)</h3>
            <button onClick={handleImport} disabled={loading} style={{ padding: "8px 20px", background: "#10b981", border: "none", borderRadius: 7, color: "#fff", fontWeight: 600, cursor: "pointer" }}>
              {loading ? "Importing…" : `Import ${preview.length} Transactions`}
            </button>
          </div>
          <div style={{ overflow: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr style={{ background: "#0d1117" }}>{Object.keys(preview[0]).map(h => <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, color: "#8b949e", fontWeight: 600 }}>{h}</th>)}</tr></thead>
              <tbody>{preview.map((row, i) => <tr key={i} style={{ borderTop: "1px solid #21262d" }}>{Object.values(row).map((v, j) => <td key={j} style={{ padding: "10px 14px", fontSize: 13, color: "#e6edf3" }}>{v}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
      {imported > 0 && <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 10, padding: "14px 20px", color: "#10b981", fontWeight: 600 }}>✅ Successfully imported {imported} transactions!</div>}
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [user, setUser]               = useState(() => { try { return JSON.parse(localStorage.getItem("expense_user")); } catch { return null; } });
  const [txns, setTxns]               = useState([]);
  const [budgets, setBudgets]         = useState([]);
  const [analytics, setAnalytics]     = useState(null);
  const [page, setPage]               = useState("dashboard");
  const [loading, setLoading]         = useState(false);
  const [actionLoading, setAL]        = useState(false);
  const [toast, setToast]             = useState(null);
  const [apiError, setApiError]       = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  // Persist user to localStorage so page refresh keeps them logged in
  useEffect(() => {
    if (user) localStorage.setItem("expense_user", JSON.stringify(user));
    else localStorage.removeItem("expense_user");
  }, [user]);

  // Load data on login
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setApiError(null);
    Promise.all([
      api.getTransactions(user.id),
      api.getBudgets(user.id),
      api.getAnalytics(user.id),
    ]).then(([t, b, a]) => { setTxns(t); setBudgets(b); setAnalytics(a); })
      .catch(e => setApiError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  const refreshAnalytics = async () => {
    try { const a = await api.getAnalytics(user.id); setAnalytics(a); } catch {}
  };

  // Auth
  const handleLogin = async (email, password) => {
    const { user: u } = await api.login(email, password);
    setUser(u);
  };

  const handleRegister = async (name, email, password) => {
    const { user: u } = await api.register(name, email, password);
    setUser(u);
  };

  const handleLogout = () => { setUser(null); setTxns([]); setBudgets([]); setAnalytics(null); };

  // Transactions CRUD
  const handleAddTransaction = async (data) => {
    setAL(true);
    try {
      const t = await api.createTransaction(user.id, data);
      setTxns(prev => [t, ...prev]);
      showToast("Transaction added!");
      refreshAnalytics();
    } catch (e) { showToast(e.message, "error"); }
    finally { setAL(false); }
  };

  const handleUpdateTransaction = async (id, data) => {
    setAL(true);
    try {
      const t = await api.updateTransaction(user.id, id, data);
      setTxns(prev => prev.map(x => x.id === id ? t : x));
      showToast("Transaction updated!");
      refreshAnalytics();
    } catch (e) { showToast(e.message, "error"); }
    finally { setAL(false); }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await api.deleteTransaction(user.id, id);
      setTxns(prev => prev.filter(t => t.id !== id));
      showToast("Transaction deleted.", "error");
      refreshAnalytics();
    } catch (e) { showToast(e.message, "error"); }
  };

  // Budgets CRUD
  const handleAddBudget = async (data) => {
    setAL(true);
    try {
      const b = await api.createBudget(user.id, data);
      setBudgets(prev => { const existing = prev.find(x => x.category === b.category); return existing ? prev.map(x => x.category === b.category ? b : x) : [...prev, b]; });
      showToast("Budget saved!");
    } catch (e) { showToast(e.message, "error"); }
    finally { setAL(false); }
  };

  const handleDeleteBudget = async (id) => {
    try {
      await api.deleteBudget(user.id, id);
      setBudgets(prev => prev.filter(b => b.id !== id));
      showToast("Budget removed.", "error");
    } catch (e) { showToast(e.message, "error"); }
  };

  // Budget alerts
  const now = new Date();
  const thisMonthExpenses = txns.filter(t => { const d = new Date(t.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && t.type === "expense"; });
  const alerts = budgets.filter(b => {
    const spent = thisMonthExpenses.filter(t => t.category === b.category).reduce((a, t) => a + toINR(t.amount, t.currency), 0);
    return spent > toINR(b.amount, b.currency);
  }).length;

  if (!user) return <AuthPage onLogin={handleLogin} onRegister={handleRegister} />;

  return (
    <Layout page={page} setPage={setPage} user={user} onLogout={handleLogout} alerts={alerts}>
      {apiError && (
        <div style={{ background: "rgba(248,81,73,0.1)", border: "1px solid rgba(248,81,73,0.3)", borderRadius: 10, padding: "14px 18px", marginBottom: 20, color: "#f85149", fontSize: 14 }}>
          ⚠️ Could not connect to backend: {apiError}. Make sure Flask is running on port 5000.
        </div>
      )}
      {loading ? <Spinner /> : (
        <>
          {page === "dashboard"    && <Dashboard txns={txns} budgets={budgets} analytics={analytics} />}
          {page === "transactions" && <Transactions txns={txns} onAdd={handleAddTransaction} onUpdate={handleUpdateTransaction} onDelete={handleDeleteTransaction} loading={actionLoading} />}
          {page === "budgets"      && <Budgets txns={txns} budgets={budgets} onAdd={handleAddBudget} onDelete={handleDeleteBudget} loading={actionLoading} />}
          {page === "reports"      && <Reports txns={txns} />}
          {page === "import"       && <ImportCSV onAdd={handleAddTransaction} />}
        </>
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </Layout>
  );
}
