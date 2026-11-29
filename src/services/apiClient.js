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

function buildLocalForensicReply({ projectTitle, scenario, prompt, artifacts = [] }) {
  const q = (prompt || '').toLowerCase();

  if (!artifacts.length) {
    return (
      `Project "${projectTitle}" (${scenario}) has no scanned files or submissions yet.\n\n` +
      `To get started, attach an image, audio clip, video, or text file below—or switch the mode pill to "Detect Text" or "Detect URL"—and I will run verification and compile evidence for this project.`
    );
  }

  const scored = artifacts.filter((a) => typeof a.score === 'number');
  const highest = [...scored].sort((a, b) => b.score - a.score)[0];
  const flagged = artifacts.filter((a) => a.isFlagged);

  if (q.includes('hash') || q.includes('sha') || q.includes('integrity') || q.includes('fingerprint')) {
    const lines = artifacts.map(
      (a, idx) => `${idx + 1}. ${a.name} (${a.modality.toUpperCase()}): ${a.sha256 || 'No file hash (text/URL submission)'}`
    );
    return `Chain-of-custody SHA-256 hashes recorded in "${projectTitle}":\n\n${lines.join('\n')}`;
  }

  if (q.includes('report') || q.includes('summary') || q.includes('summarize') || q.includes('overview')) {
    const lines = artifacts.map((a, idx) => {
      const scoreText = typeof a.score === 'number' ? `${a.score}%` : 'Not assessed';
      return `${idx + 1}. [${a.modality.toUpperCase()}] ${a.name} — ${a.verdict} (${scoreText}, ${a.confidence} confidence)`;
    });
    return (
      `Forensic Summary for "${projectTitle}" (${scenario}):\n` +
      `• Total items analyzed: ${artifacts.length}\n` +
      `• Flagged / elevated items: ${flagged.length}\n` +
      (highest ? `• Highest indicator: ${highest.name} (${highest.score}% — ${highest.verdict})\n` : '') +
      `\nItemized Findings:\n${lines.join('\n')}\n\n` +
      `Note: You can also open the "Evidence & Report" tab above to export the full JSON or printable PDF report. All results are probabilistic estimates and require human review.`
    );
  }

  if (q.includes('risk') || q.includes('suspect') || q.includes('highest') || q.includes('fake') || q.includes('ai')) {
    if (!flagged.length) {
      return (
        `Across the ${artifacts.length} scanned item(s) in "${projectTitle}", none crossed the elevated AI/risk threshold.` +
        (highest ? ` The highest score observed was ${highest.score}% on "${highest.name}" (${highest.verdict}).` : '') +
        `\n\nRemember that low scores do not prove authenticity—re-encoding, editing, or newer generators can reduce detection certainty.`
      );
    }
    const list = flagged.map((a) => `• ${a.name} (${a.modality.toUpperCase()}): ${a.verdict} — ${a.score}%`).join('\n');
    return (
      `${flagged.length} of ${artifacts.length} item(s) in "${projectTitle}" showed elevated synthetic/risk indicators:\n\n${list}\n\n` +
      `Recommended next step: review the Evidence & Report tab for hashes and detailed findings before acting on any item.`
    );
  }

  const matchedArtifact = artifacts.find(
    (a) => a.name && q.includes(a.name.toLowerCase())
  );
  if (matchedArtifact) {
    const scoreText = typeof matchedArtifact.score === 'number' ? `${matchedArtifact.score}%` : 'Not assessed';
    return (
      `Details for "${matchedArtifact.name}" (${matchedArtifact.modality.toUpperCase()}):\n` +
      `• Verdict: ${matchedArtifact.verdict}\n` +
      `• Score: ${scoreText} (${matchedArtifact.confidence} confidence)\n` +
      (matchedArtifact.sha256 ? `• SHA-256: ${matchedArtifact.sha256}\n` : '') +
      `• Scanned at: ${new Date(matchedArtifact.createdAt).toLocaleString()}\n\n` +
      `Ask me to "summarize the project", "list SHA-256 hashes", or "show highest risk items", or attach another file to expand this case.`
    );
  }

  return (
    `I reviewed the ${artifacts.length} artifact(s) currently in "${projectTitle}" (${flagged.length} flagged` +
    (highest ? `, peak score ${highest.score}% on ${highest.name}` : '') +
    `).\n\n` +
    `You can ask me to:\n` +
    `• "Generate a summary report" of all files in this project\n` +
    `• "List SHA-256 hashes" for chain-of-custody verification\n` +
    `• "Which items have the highest risk?"\n` +
    `• Or attach more files / switch to Detect Text or Detect URL to add new evidence.\n\n` +
    `(Tip: Add VITE_CHAT_API_URL in .env to connect a custom LLM chat backend for open-ended Q&A.)`
  );
}

export async function sendProjectChat(payload, { signal } = {}) {
  if (!isLiveEndpointConfigured('chat')) {
    return {
      mode: 'local',
      reply: buildLocalForensicReply(payload),
    };
  }

  const response = await apiFetch('chat', { method: 'POST', json: payload, signal });
  const data = await response.json();
  const reply =
    data.reply ||
    data.message ||
    data.answer ||
    data.content ||
    'Response received from chat backend.';
  return { mode: 'live', reply, data };
}
