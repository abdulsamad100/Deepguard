import { API_ENDPOINTS, isLiveEndpointConfigured } from '../config/api.js';

export const LIMITS = {
  textMaxChars: 20000,
  imageMaxBytes: 15 * 1024 * 1024, // 15 MB
  audioMaxBytes: 20 * 1024 * 1024, // 20 MB
  videoMaxBytes: 250 * 1024 * 1024, // 250 MB
  imageExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  audioExtensions: ['.wav', '.mp3', '.ogg', '.m4a', '.flac', '.webm'],
};

function computeConfidenceLevel(probability) {
  const distanceFromThreshold = Math.abs(probability - 0.5);
  if (distanceFromThreshold >= 0.3) return 'High';
  if (distanceFromThreshold >= 0.15) return 'Moderate';
  return 'Low';
}

function validateApiResponse(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid response format received from detection API.');
  }

  const rawProbability = Number(payload.ai_probability);
  if (!Number.isFinite(rawProbability) || rawProbability < 0 || rawProbability > 1) {
    throw new Error('API response is missing a valid ai_probability score.');
  }

  const aiProbability = rawProbability;
  const isAiGenerated =
    typeof payload.is_ai_generated === 'boolean'
      ? payload.is_ai_generated
      : aiProbability >= 0.5;
  const label =
    typeof payload.label === 'string' && payload.label.trim().length > 0
      ? payload.label.trim()
      : isAiGenerated
        ? 'AI Generated'
        : 'Human / Authentic';

  return { ai_probability: aiProbability, is_ai_generated: isAiGenerated, label };
}

async function readApiError(response) {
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

async function readVideoProgressStream(response, onProgress) {
  if (!response.body) throw new Error('Video progress stream is unavailable.');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let evidence = null;

  const consumeLine = (line) => {
    if (!line.startsWith('data: ')) return;
    const event = JSON.parse(line.slice(6));
    if (event.type === 'progress') {
      onProgress?.({
        step: String(event.step ?? 'Processing'),
        status: String(event.status ?? 'in_progress'),
        detail: String(event.detail ?? ''),
      });
    } else if (event.type === 'complete' && event.result && typeof event.result === 'object') {
      evidence = event.result;
    } else if (event.type === 'error') {
      throw new Error(String(event.message ?? 'Video examination failed.'));
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';
      for (const line of lines) consumeLine(line);
      if (done) break;
    }
    if (buffer.trim()) consumeLine(buffer.trim());
  } finally {
    reader.releaseLock();
  }

  if (!evidence) throw new Error('Video stream ended without a completed evidence package.');
  return evidence;
}

function buildVideoStreamUrl(endpoint) {
  let parsedEndpoint;
  try {
    parsedEndpoint = new URL(endpoint);
  } catch {
    throw new Error('VITE_VIDEO_API_URL must be a valid absolute URL.');
  }
  let path = parsedEndpoint.pathname.replace(/\/+$/, '');
  if (path.endsWith('/video-forensics/stream')) {
    parsedEndpoint.pathname = path;
  } else if (path.endsWith('/video-forensics')) {
    parsedEndpoint.pathname = `${path}/stream`;
  } else {
    throw new Error('VITE_VIDEO_API_URL must end with /video-forensics or /video-forensics/stream.');
  }
  return parsedEndpoint.toString();
}

export function validateInput({ modality, text, file }) {
  if (modality === 'text') {
    const trimmed = text?.trim() ?? '';
    if (!trimmed) return 'Please enter text before running analysis.';
    if (trimmed.length > LIMITS.textMaxChars) {
      return `Text exceeds the ${LIMITS.textMaxChars.toLocaleString()} character limit.`;
    }
    return null;
  }

  if (modality === 'url') {
    const trimmed = text?.trim() ?? '';
    if (trimmed.length < 4) return 'Please enter a valid web address before running analysis.';
    return null;
  }

  if (!file) return `Please upload a valid ${modality} file before running analysis.`;

  const lowerName = (file.name || '').toLowerCase();
  if (modality === 'image') {
    if (!LIMITS.imageExtensions.some((ext) => lowerName.endsWith(ext))) {
      return 'Unsupported image format. Use JPG, JPEG, PNG, or WEBP.';
    }
    if (file.size > LIMITS.imageMaxBytes) {
      return 'Image file exceeds the 15 MB upload limit.';
    }
  } else if (modality === 'audio') {
    if (!LIMITS.audioExtensions.some((ext) => lowerName.endsWith(ext))) {
      return 'Unsupported audio format. Use WAV, MP3, OGG, M4A, FLAC, or WEBM.';
    }
    if (file.size > LIMITS.audioMaxBytes) {
      return 'Audio file exceeds the 20 MB upload limit.';
    }
  } else if (modality === 'video') {
    if (file.size > LIMITS.videoMaxBytes) {
      return 'Video exceeds the 250 MB upload limit.';
    }
  }

  return null;
}

export async function analyzeContent({ modality, text, file, onProgress, signal }) {
  const validationError = validateInput({ modality, text, file });
  if (validationError) throw new Error(validationError);

  if (!isLiveEndpointConfigured(modality)) {
    throw new Error(
      `No live ${modality.toUpperCase()} API URL is configured. Set VITE_${modality.toUpperCase()}_API_URL in .env.`
    );
  }

  const startedAt = performance.now();
  const endpoint = API_ENDPOINTS[modality];
  let response;

  try {
    if (modality === 'text') {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
        signal,
      });
    } else if (modality === 'url') {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: text.trim() }),
        signal,
      });
    } else {
      const formData = new FormData();
      formData.append('file', file);
      const targetEndpoint = modality === 'video' ? buildVideoStreamUrl(endpoint) : endpoint;
      response = await fetch(targetEndpoint, {
        method: 'POST',
        body: formData,
        signal,
      });
    }
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Analysis cancelled.');
    }
    const message = error instanceof Error ? error.message : 'Network error while reaching the detection API.';
    throw new Error(`Connection failed: ${message}`);
  }

  if (!response.ok) {
    throw new Error(`Detection endpoint returned an error: ${await readApiError(response)}`);
  }

  const payload =
    modality === 'video'
      ? await readVideoProgressStream(response, onProgress)
      : await response.json();
  const processingTimeMs = Math.round(performance.now() - startedAt);

  if (modality === 'video') {
    const evidence = payload;
    if (
      !evidence ||
      evidence.examination_status !== 'evidence_prepared' ||
      !evidence.evidence_integrity?.sha256 ||
      !evidence.video_metadata ||
      !evidence.frame_sampling?.frame_hashes ||
      !evidence.model_input_gate?.model_id ||
      !Array.isArray(evidence.model_input_gate.blocking_reasons)
    ) {
      throw new Error('Video forensic API returned an incomplete evidence package.');
    }

    return {
      ai_probability: null,
      is_ai_generated: null,
      label: 'Evidence Prepared · Classification Not Assessed',
      modality: 'video',
      processingTimeMs: Number(evidence.processing_time_ms) || processingTimeMs,
      confidenceLevel: 'Low',
      videoForensics: evidence,
    };
  }

  if (modality === 'url') {
    const riskScore = Number(payload.risk_score);
    if (!Number.isFinite(riskScore) || riskScore < 0 || riskScore > 100) {
      throw new Error('URL API response is missing a valid risk_score.');
    }
    const isSuspicious = Boolean(payload.is_suspicious);
    return {
      ai_probability: riskScore / 100,
      is_ai_generated: isSuspicious,
      label: typeof payload.label === 'string' ? payload.label : 'URL Risk Assessment',
      modality: 'url',
      processingTimeMs: Number(payload.processing_time_ms) || processingTimeMs,
      confidenceLevel: computeConfidenceLevel(riskScore / 100),
      riskScore,
      submittedUrl: typeof payload.submitted_url === 'string' ? payload.submitted_url : text.trim(),
      finalUrl: typeof payload.final_url === 'string' ? payload.final_url : null,
      httpStatus: typeof payload.http_status === 'number' ? payload.http_status : null,
      redirectCount: Number(payload.redirect_count) || 0,
      reasons: Array.isArray(payload.reasons)
        ? payload.reasons.filter((item) => typeof item === 'string')
        : [],
      checks: Array.isArray(payload.checks) ? payload.checks : [],
    };
  }

  const parsed = validateApiResponse(payload);
  const audioProbabilities =
    payload.probabilities && typeof payload.probabilities === 'object' ? payload.probabilities : null;

  return {
    ...parsed,
    modality,
    processingTimeMs: Number(payload.processing_time_ms) || processingTimeMs,
    confidenceLevel: computeConfidenceLevel(parsed.ai_probability),
    ...(modality === 'image'
      ? {
          modelId: typeof payload.model_id === 'string' ? payload.model_id : undefined,
          imageWidth: typeof payload.image_width === 'number' ? payload.image_width : undefined,
          imageHeight: typeof payload.image_height === 'number' ? payload.image_height : undefined,
          imageProbabilities:
            payload.probabilities && typeof payload.probabilities === 'object'
              ? {
                  ai: Number(payload.probabilities.ai) || 0,
                  real: Number(payload.probabilities.real) || 0,
                }
              : undefined,
        }
      : {}),
    ...(modality === 'audio'
      ? {
          modelId: typeof payload.model_id === 'string' ? payload.model_id : undefined,
          audioDurationSeconds:
            typeof payload.audio_duration_seconds === 'number'
              ? payload.audio_duration_seconds
              : undefined,
          sampleRate: typeof payload.sample_rate === 'number' ? payload.sample_rate : undefined,
          audioProbabilities: audioProbabilities
            ? {
                fake: Number(audioProbabilities.fake) || 0,
                real: Number(audioProbabilities.real) || 0,
              }
            : undefined,
        }
      : {}),
  };
}
