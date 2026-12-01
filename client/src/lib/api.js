const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'kismatlab_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage limits
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text };
  }

  if (!res.ok) {
    if (res.status >= 500 && (!text || text.trim().startsWith('<'))) {
      throw new Error('Backend API server is not reachable. Check DATABASE_URL or server logs.');
    }
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getAuthToken,
  setAuthToken,
  registerAuth: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  loginAuth: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  getMe: () => request('/api/auth/me'),
  logoutAuth: () => request('/api/auth/logout', { method: 'POST' }),

  getHealth: () => request('/api/health'),
  getMeta: () => request('/api/users/meta'),
  demoLogin: () => request('/api/users/demo-login', { method: 'POST' }),
  onboardUser: (payload) => request('/api/users/onboard', { method: 'POST', body: payload }),
  getUser: (id) => request(`/api/users/${id}`),
  updateUser: (id, patch) => request(`/api/users/${id}`, { method: 'PATCH', body: patch }),

  getMatches: (userId, radius) => {
    const q = radius !== undefined ? `?radius=${encodeURIComponent(radius)}` : '';
    return request(`/api/matches/${userId}${q}`);
  },
  getUserChats: (userId) => request(`/api/matches/${encodeURIComponent(userId)}/chats`),
  getQuiz: (matchId, viewerId) =>
    request(`/api/matches/${matchId}/quiz?viewer=${encodeURIComponent(viewerId)}`),
  answerQuiz: (matchId, viewerId, questionId, choice) =>
    request(`/api/matches/${matchId}/quiz/answer`, {
      method: 'POST',
      body: { viewerId, questionId, choice },
    }),
  unlockMatch: (matchId, viewerId, answers) =>
    request(`/api/matches/${matchId}/unlock`, {
      method: 'POST',
      body: { viewerId, answers },
    }),

  getReport: (matchId, viewerId) =>
    request(`/api/matches/${matchId}/report?viewer=${encodeURIComponent(viewerId)}`),
  getMessages: (matchId) => request(`/api/matches/${matchId}/messages`),
  sendMessage: (matchId, payload) =>
    request(`/api/matches/${matchId}/messages`, { method: 'POST', body: payload }),
  proposeDate: (matchId, payload) =>
    request(`/api/matches/${matchId}/propose-date`, { method: 'POST', body: payload }),
  acceptDate: (matchId, payload) =>
    request(`/api/matches/${matchId}/accept-date`, { method: 'POST', body: payload }),
  simulateReply: (matchId, viewerId) =>
    request(`/api/matches/${matchId}/simulate-reply`, {
      method: 'POST',
      body: { viewerId },
    }),

  getMidpointRestaurants: (matchId, viewerId, radius = 10) =>
    request(
      `/api/restaurants/midpoint?matchId=${encodeURIComponent(matchId)}&viewer=${encodeURIComponent(
        viewerId,
      )}&radius=${encodeURIComponent(radius)}`,
    ),
  createBooking: (payload) => request('/api/bookings', { method: 'POST', body: payload }),
  getUserBookings: (userId) => request(`/api/bookings/user/${encodeURIComponent(userId)}`),
  getWeekendPlan: (matchId, viewerId) =>
    request(`/api/plans/${matchId}/weekend?viewer=${encodeURIComponent(viewerId)}`),
  getTripPlan: (matchId, viewerId) =>
    request(`/api/plans/${matchId}/trip?viewer=${encodeURIComponent(viewerId)}`),
};
