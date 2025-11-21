// src/api/cont.api.js
const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

async function handleResponse(res) {
  const content = await res.json().catch(() => null);
  if (!res.ok) {
    const errMsg = content?.message || content?.error || `HTTP ${res.status}`;
    const error = new Error(errMsg);
    error.status = res.status;
    error.payload = content;
    throw error;
  }
  // Expecting { success: true, data: ... }
  if (content && content.success === false) {
    const error = new Error(content.message || 'API_ERROR');
    error.payload = content;
    throw error;
  }
  return content?.data ?? content;
}

export async function getConts(params = {}) {
  // params: optional query params object
  const url = new URL(`${API_BASE}/api/conts`);
  Object.keys(params || {}).forEach(k => {
    if (params[k] !== undefined && params[k] !== null) url.searchParams.set(k, params[k]);
  });
  const res = await fetch(url.toString(), { method: 'GET', headers: { Accept: 'application/json' }});
  return handleResponse(res);
}

export async function getContById(id) {
  const res = await fetch(`${API_BASE}/api/conts/${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' }
  });
  return handleResponse(res);
}

export async function createCont(payload) {
  const res = await fetch(`${API_BASE}/api/conts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload)
  });
  return handleResponse(res);
}

export async function updateCont(id, payload) {
  const res = await fetch(`${API_BASE}/api/conts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload)
  });
  return handleResponse(res);
}


export async function updateContStatus(id, payload) {
  const body = (typeof payload === 'string') ? { status: payload } : payload;
  const res = await fetch(`${API_BASE}/api/conts/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body)
  });
  return handleResponse(res);
}

export async function deleteCont(id) {
  const res = await fetch(`${API_BASE}/api/conts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' }
  });
  return handleResponse(res);
}




// kiểm tra số lượng items trên cont (gọn, dùng handleResponse)
export async function checkCont(contId, items) {
  if (!contId) throw new Error("contId is required");
  if (!Array.isArray(items)) throw new Error("items must be an array");

  const res = await fetch(`${API_BASE}/api/conts/${encodeURIComponent(contId)}/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ items }),
  });

  // handleResponse sẽ parse JSON, ném lỗi khi non-ok hoặc content.success === false
  return handleResponse(res);
}
