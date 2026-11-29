import { createContext, useContext, useMemo } from 'react';
import {
  API_BASE_URL,
  API_CONFIG,
  API_ENDPOINTS,
  CONTACT_EMAIL,
  hasApiKey,
  isLiveEndpointConfigured,
} from '../config/api.js';
import {
  apiFetch,
  checkBackendHealth,
  loginViaApi,
  sendContactMessage,
  sendProjectChat,
  signupViaApi,
} from '../services/apiClient.js';
import { analyzeContent, LIMITS, validateInput } from '../services/detectorApi.js';

const ApiContext = createContext(null);

export function ApiProvider({ children }) {
  const value = useMemo(
    () => ({
      config: API_CONFIG,
      baseUrl: API_BASE_URL,
      endpoints: API_ENDPOINTS,
      contactEmail: CONTACT_EMAIL,
      limits: LIMITS,
      hasApiKey,
      isLiveEndpointConfigured,
      apiFetch,
      validateInput,
      analyzeContent,
      checkHealth: checkBackendHealth,
      sendContactMessage,
      sendProjectChat,
      loginViaApi,
      signupViaApi,
    }),
    []
  );

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

export function useApi() {
  const ctx = useContext(ApiContext);
  if (!ctx) {
    throw new Error('useApi must be used within an ApiProvider.');
  }
  return ctx;
}
