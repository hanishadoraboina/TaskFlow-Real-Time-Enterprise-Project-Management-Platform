/**
 * TaskFlow Deployment URL Helpers
 * Safely resolves API endpoints, static assets, and Socket.IO server roots
 * for both local development and production deployments.
 */

export const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return 'http://localhost:5000/api';
  return envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl;
};

export const getServerRootUrl = () => {
  const apiBase = getApiBaseUrl();
  return apiBase.replace(/\/api\/?$/, '');
};

export const getFullMediaUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const rootUrl = getServerRootUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${rootUrl}${cleanPath}`;
};
