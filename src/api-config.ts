export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL?.trim() || 'http://192.168.98.6:2500')
  .replace(/\/+$/, '');
