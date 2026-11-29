import {
  API_ENDPOINTS,
  getAuthHeaders,
  isLiveEndpointConfigured,
} from '../config/api.js';

export async function readApiError(response) {
  let detail = `HTTP ${response.status} ${response.statusText}`.trim();
  try {
    const rawText = await response.text();
    if (!rawText) return detail;
    try {
      const body = JSON.parse(rawText);
      if (typeof body.detail === 'string') detail = body.detail;
      else if (Array.isArray(body.detail) && body.detail[0]?.msg) detail = body.detail[0].msg;
      else if (body.detail?.message) detail = body.detail.message;
      else detail = body.error || body.message || detail;
    } catch {
      const trimmed = rawText.trim();
      if (trimmed) detail = trimmed.slice(0, 240);
    }
  } catch {
    // Keep HTTP status fallback.
  }
  return detail;
}

export async function apiFetch(
  service,
  { url, method = 'POST', json, body, headers = {}, signal } = {}
) {
  const targetUrl = url ?? API_ENDPOINTS[service];
  if (!targetUrl) {
    throw new Error(
      `No API endpoint configured for "${service}". Update .env to enable this service.`
    );
  }

  const finalHeaders = {
    ...getAuthHeaders(service),
    ...headers,
  };

  let requestBody = body;
  if (json !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(json);
  }

  let response;
  try {
    response = await fetch(targetUrl, {
      method,
      headers: finalHeaders,
      body: requestBody,
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Request cancelled.');
    }
    const message = error instanceof Error ? error.message : 'Network error while reaching the API.';
    throw new Error(`Connection failed: ${message}`);
  }

  if (!response.ok) {
    throw new Error(`API returned an error: ${await readApiError(response)}`);
  }

  return response;
}

export async function checkBackendHealth({ signal } = {}) {
  const response = await apiFetch('health', { method: 'GET', signal });
  return response.json();
}

export async function sendContactMessage(payload, { signal } = {}) {
  if (!isLiveEndpointConfigured('contact')) {
    return {
      mode: 'local',
      reference: `DG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };
  }

  const response = await apiFetch('contact', { method: 'POST', json: payload, signal });
  let data = {};
  try {
    data = await response.json();
  } catch {
    // Endpoint may return 204 No Content.
  }
  return {
    mode: 'live',
    reference:
      data.reference ||
      data.id ||
      `DG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    data,
  };
}

export async function loginViaApi(credentials, { signal } = {}) {
  if (!isLiveEndpointConfigured('login')) return null;
  const response = await apiFetch('login', { method: 'POST', json: credentials, signal });
  return response.json();
}

export async function signupViaApi(payload, { signal } = {}) {
  if (!isLiveEndpointConfigured('signup')) return null;
  const response = await apiFetch('signup', { method: 'POST', json: payload, signal });
  return response.json();
}
