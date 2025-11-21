
const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

/**
* loadCont(contId, items)
* - contId: number or string
* - items: [{ name, quantity }]
*
* POST /api/conts/{contId}/load
* returns parsed JSON response (throws on network / non-ok)
*/
export async function loadCont(contId, items) {
if (!contId) throw new Error("contId is required");
if (!Array.isArray(items)) throw new Error("items must be an array");


const url = `${API_BASE}/api/conts/${encodeURIComponent(contId)}/load`;
try {
const res = await fetch(url, {
method: "POST",
headers: {
"Content-Type": "application/json",
Accept: "application/json",
},
body: JSON.stringify({ items }),
});


const payload = await res.json().catch(() => null);


if (!res.ok) {
const msg = (payload && (payload.message || payload.error)) || `Server responded with ${res.status}`;
const err = new Error(msg);
err.payload = payload;
throw err;
}


return payload;
} catch (err) {
// normalize
if (err.name === "AbortError") throw err;
const e = err instanceof Error ? err : new Error(String(err));
throw e;
}
}


/**
 * getContHistory(contId, params)
 * - contId: number|string
 * - params: { page, limit, model, sortBy, order }
 * returns: { data: Array, meta: { page, limit, total } }
 */
export async function getContHistory(contId, params = {}) {
  if (!contId) throw new Error("contId is required");

  const url = new URL(`${API_BASE}/api/conts/${encodeURIComponent(contId)}/history`);
  Object.keys(params || {}).forEach(k => {
    const v = params[k];
    if (v !== undefined && v !== null && String(v) !== "") url.searchParams.set(k, String(v));
  });

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { Accept: "application/json" }
  });

  // parse JSON (but still throw on non-ok to surface errors)
  const content = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (content && (content.message || content.error)) || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.payload = content;
    throw err;
  }

  // Expect response shape: { success: true, data: [...], meta: { page, limit, total } }
  return {
    data: content?.data ?? content,
    meta: content?.meta ?? null
  };
}
