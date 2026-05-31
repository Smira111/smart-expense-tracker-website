// api.js — all backend calls

const BASE = "http://localhost:5000/api";

function headers(userId) {
  return {
    "Content-Type": "application/json",
    ...(userId ? { "X-User-Id": userId } : {}),
  };
}

async function req(method, path, userId, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: headers(userId),
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// Auth
export const login    = (email, password)        => req("POST", "/auth/login",    null, { email, password });
export const register = (name, email, password)  => req("POST", "/auth/register", null, { name, email, password });

// Transactions
export const getTransactions    = (uid)       => req("GET",    "/transactions",     uid);
export const createTransaction  = (uid, data) => req("POST",   "/transactions",     uid, data);
export const updateTransaction  = (uid, id, data) => req("PUT", `/transactions/${id}`, uid, data);
export const deleteTransaction  = (uid, id)   => req("DELETE", `/transactions/${id}`, uid);

// Budgets
export const getBudgets         = (uid)       => req("GET",    "/budgets",     uid);
export const createBudget       = (uid, data) => req("POST",   "/budgets",     uid, data);
export const deleteBudget       = (uid, id)   => req("DELETE", `/budgets/${id}`, uid);

// Analytics
export const getAnalytics       = (uid)       => req("GET", "/analytics", uid);
