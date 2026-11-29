const DEFAULT_BASE_URL = 'https://mudasir-iqbal--deepguard-api-create-api.us-east.modal.run';

function readEnvUrl(value) {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.replace(/\/+$/, '') : null;
}

export const API_BASE_URL =
  readEnvUrl(import.meta.env.VITE_API_BASE_URL) ?? DEFAULT_BASE_URL;

const configuredUrls = {
  text: readEnvUrl(import.meta.env.VITE_TEXT_API_URL) ?? `${API_BASE_URL}/detect-text`,
  url: readEnvUrl(import.meta.env.VITE_URL_API_URL) ?? `${API_BASE_URL}/detect-url`,
  image: readEnvUrl(import.meta.env.VITE_IMAGE_API_URL) ?? `${API_BASE_URL}/detect-image`,
  audio: readEnvUrl(import.meta.env.VITE_AUDIO_API_URL) ?? `${API_BASE_URL}/detect-audio`,
  video: readEnvUrl(import.meta.env.VITE_VIDEO_API_URL) ?? `${API_BASE_URL}/video-forensics`,
};

export const API_ENDPOINTS = {
  text: configuredUrls.text ?? '',
  url: configuredUrls.url ?? '',
  image: configuredUrls.image ?? '',
  audio: configuredUrls.audio ?? '',
  video: configuredUrls.video ?? '',
};

export const HEALTH_ENDPOINT = `${API_BASE_URL}/health`;

export function isLiveEndpointConfigured(modality) {
  return Boolean(configuredUrls[modality]);
}
