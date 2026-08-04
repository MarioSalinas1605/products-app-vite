// The entire backend dependency lives in this file. Nothing else in the app
// calls fetch() — if the API changes, this is the only file that changes.

// Where the API lives.
//
// The browser always calls the REST API directly — there is no Vite proxy in front
// of it. Both environments therefore issue a real cross-origin request, which the
// backend permits through its CORS headers (CORS_ORIGIN).
//
//   Dev  — VITE_API_URL is unset, so BASE falls back to the local API at
//          http://localhost:3000/api.
//
//   Prod — VITE_API_URL is set at build time to the absolute base URL of the deployed
//          API, e.g. https://products-api.onrender.com/api.
//
// Note the value already includes the /api suffix — this file never adds it.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Shared fetch helper: performs the request and normalizes errors.
 *
 * The API reports failures in two shapes:
 *   400 { errors: ["name is required", "price must be a number"] }  — validation
 *       { error: "Product not found" }                              — everything else
 *
 * Either way we throw a plain Error whose message is safe to render in the UI.
 */
async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    // The error body might be missing or not JSON (API down, HTML error page, …),
    // so parsing must never be allowed to mask the real failure.
    let body = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }

    let message;
    if (body && Array.isArray(body.errors)) {
      message = body.errors.join(', ');
    } else if (body && body.error) {
      message = body.error;
    } else {
      message = res.statusText || `Request failed with status ${res.status}`;
    }

    throw new Error(message);
  }

  // 204 No Content (DELETE) has no body — calling res.json() would throw.
  if (res.status === 204) return null;

  return res.json();
}

export function listProducts() {
  return request('/products');
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

export function createProduct(data) {
  return request('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateProduct(id, data) {
  return request(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteProduct(id) {
  return request(`/products/${id}`, { method: 'DELETE' });
}
