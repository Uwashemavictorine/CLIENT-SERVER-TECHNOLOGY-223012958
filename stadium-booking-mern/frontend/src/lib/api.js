const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Unable to reach the server. Check that the backend is running and try again.");
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  signup: (body) => request("/auth/signup", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  me: (token) => request("/auth/me", { token }),

  matches: (token) => request("/matches", { token }),
  match: (token, id) => request(`/matches/${id}`, { token }),
  createMatch: (token, body) => request("/matches", { method: "POST", body, token }),
  updateMatch: (token, id, body) => request(`/matches/${id}`, { method: "PATCH", body, token }),
  deleteMatch: (token, id) => request(`/matches/${id}`, { method: "DELETE", token }),

  seats: (token, params = "") => request(`/seats${params}`, { token }),
  createSeat: (token, body) => request("/seats", { method: "POST", body, token }),
  deleteSeat: (token, id) => request(`/seats/${id}`, { method: "DELETE", token }),

  tickets: (token, params = "") => request(`/tickets${params}`, { token }),
  ticket: (token, id) => request(`/tickets/${id}`, { token }),
  buyTicket: (token, body) => request("/tickets", { method: "POST", body, token }),
  scanTicket: (token, body) => request("/tickets/scan", { method: "POST", body, token }),

  salesPerSection: (token, matchId) =>
    request(
      `/analytics/sales-per-section${matchId ? `?matchId=${matchId}` : ""}`,
      { token }
    ),
};
