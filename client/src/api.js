const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(
  /\/$/, ''
);

const TOKEN_KEY = 'lifebalance_token';
let token = localStorage.getItem(TOKEN_KEY);

export function setToken(value) {
  token = value;
  if (value) {
    localStorage.setItem(TOKEN_KEY, value);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export const getToken = () => token;

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch (error) {
    throw new Error('Cannot reach the server. Check your connection.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Some responses (e.g. 204) have no body.
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      setToken(null);
      window.dispatchEvent(new Event('lifebalance:unauthorized'));
    }
    throw new Error(data?.message || `Request failed (${response.status}).`);
  }

  return data;
}

const jsonBody = (payload) => JSON.stringify(payload);

export const api = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: jsonBody(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: jsonBody(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  getTasks: () => request('/tasks'),
  addTask: (text) =>
    request('/tasks', { method: 'POST', body: jsonBody({ text }) }),
  updateTask: (id, completed) =>
    request(`/tasks/${id}`, { method: 'PUT', body: jsonBody({ completed }) }),
  resetTasks: () => request('/tasks', { method: 'DELETE' }),

  getBudget: () => request('/budget'),
  addIncome: (amount) =>
    request('/budget/income', { method: 'POST', body: jsonBody({ amount }) }),
  addExpense: (category, amount) =>
    request('/budget/expense', { method: 'POST', body: jsonBody({ category, amount }) }),
  addSavings: (amount) =>
    request('/budget/savings', { method: 'POST', body: jsonBody({ amount }) }),
  resetBudget: () => request('/budget', { method: 'DELETE' }),

  getSettings: () => request('/settings'),
  saveSettings: (settings) =>
    request('/settings', { method: 'PUT', body: jsonBody(settings) })
};
