const DEFAULT_BASE_URL = 'https://mudasir-iqbal--deepguard-api-create-api.us-east.modal.run';
const DEFAULT_CONTACT_EMAIL = 'contact@deepguard-ai.org';

function readEnv(value) {
  if (!value) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function readEnvUrl(value) {
  const raw = readEnv(value);
  return raw ? raw.replace(/\/+$/, '') : null;
}

export const API_BASE_URL =
  readEnvUrl(import.meta.env.VITE_API_BASE_URL) ?? DEFAULT_BASE_URL;

export const API_KEY_HEADER =
  readEnv(import.meta.env.VITE_API_KEY_HEADER) ?? 'Authorization';

const MASTER_API_KEY = readEnv(import.meta.env.VITE_API_KEY);

export const API_ENDPOINTS = {
  text: readEnvUrl(import.meta.env.VITE_TEXT_API_URL) ?? `${API_BASE_URL}/detect-text`,
  url: readEnvUrl(import.meta.env.VITE_URL_API_URL) ?? `${API_BASE_URL}/detect-url`,
  image: readEnvUrl(import.meta.env.VITE_IMAGE_API_URL) ?? `${API_BASE_URL}/detect-image`,
  audio: readEnvUrl(import.meta.env.VITE_AUDIO_API_URL) ?? `${API_BASE_URL}/detect-audio`,
  video: readEnvUrl(import.meta.env.VITE_VIDEO_API_URL) ?? `${API_BASE_URL}/video-forensics`,
  health: readEnvUrl(import.meta.env.VITE_HEALTH_API_URL) ?? `${API_BASE_URL}/health`,
  login: readEnvUrl(import.meta.env.VITE_LOGIN_API_URL) ?? '',
  signup: readEnvUrl(import.meta.env.VITE_SIGNUP_API_URL) ?? '',
  contact: readEnvUrl(import.meta.env.VITE_CONTACT_API_URL) ?? '',
  chat: readEnvUrl(import.meta.env.VITE_CHAT_API_URL) ?? '',
};

const AUTH_API_KEY = readEnv(import.meta.env.VITE_AUTH_API_KEY) ?? MASTER_API_KEY;

export const API_KEYS = {
  default: MASTER_API_KEY,
  text: readEnv(import.meta.env.VITE_TEXT_API_KEY) ?? MASTER_API_KEY,
  url: readEnv(import.meta.env.VITE_URL_API_KEY) ?? MASTER_API_KEY,
  image: readEnv(import.meta.env.VITE_IMAGE_API_KEY) ?? MASTER_API_KEY,
  audio: readEnv(import.meta.env.VITE_AUDIO_API_KEY) ?? MASTER_API_KEY,
  video: readEnv(import.meta.env.VITE_VIDEO_API_KEY) ?? MASTER_API_KEY,
  health: MASTER_API_KEY,
  login: AUTH_API_KEY,
  signup: AUTH_API_KEY,
  contact: readEnv(import.meta.env.VITE_CONTACT_API_KEY) ?? MASTER_API_KEY,
  chat: readEnv(import.meta.env.VITE_CHAT_API_KEY) ?? MASTER_API_KEY,
};

export const HEALTH_ENDPOINT = API_ENDPOINTS.health;
export const CONTACT_EMAIL = readEnv(import.meta.env.VITE_CONTACT_EMAIL) ?? DEFAULT_CONTACT_EMAIL;

export function getApiKey(service = 'default') {
  return API_KEYS[service] ?? MASTER_API_KEY ?? null;
}

export function hasApiKey(service = 'default') {
  return Boolean(getApiKey(service));
}

export function getAuthHeaders(service = 'default') {
  const key = getApiKey(service);
  if (!key) return {};

  if (API_KEY_HEADER.toLowerCase() === 'authorization') {
    const value = /^bearer\s+/i.test(key) ? key : `Bearer ${key}`;
    return { Authorization: value };
  }

  return { [API_KEY_HEADER]: key };
}

export function isLiveEndpointConfigured(service) {
  return Boolean(API_ENDPOINTS[service]);
}

export const API_CONFIG = {
  baseUrl: API_BASE_URL,
  keyHeader: API_KEY_HEADER,
  endpoints: API_ENDPOINTS,
  contactEmail: CONTACT_EMAIL,
  hasApiKey,
  isLiveEndpointConfigured,
};
