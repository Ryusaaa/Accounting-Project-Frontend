// PenggantianService.js (Full Source Code - Rapih)
import apiClient from '@/axios';
import axios from 'axios';

const PREFIX = import.meta.env.VITE_API_SYSTEM_BASE_URL || '/public/api/v1';
const SYSTEM_API_KEY = import.meta.env.VITE_API_SYSTEM_API_KEY || 'api_finance_key';
const ASSETS_URL = import.meta.env.VITE_API_SYSTEM_ASSETS_URL || 'http://localhost:8001';

const buildUrl = (path) => `${PREFIX}${path.startsWith('/') ? '' : '/'}${path}`;

// Helper function to get CSRF token
const getCsrfToken = () => {
  let token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

  if (!token) {
    token = document.querySelector('input[name="_token"]')?.value;
  }

  if (!token) {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'XSRF-TOKEN') {
        token = decodeURIComponent(value);
        break;
      }
    }
  }

  return token;
};

const makeRequest = async (url, method, payload = {}) => {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  };

  const token = getCsrfToken();
  if (token) {
    headers['X-CSRF-TOKEN'] = token;
  }

  if (SYSTEM_API_KEY) {
    headers['X-API-KEY'] = SYSTEM_API_KEY;
  }

  const userId = localStorage.getItem('user_id') || payload.user_id || 28;
  if (userId) {
    payload.user_id = userId;
  }

  try {
    return await apiClient[method](url, payload, {
      headers,
      withCredentials: true
    });
  } catch (error) {
    if (error.response?.status === 419) {
      const plainAxios = axios.create();
      return await plainAxios[method](url, payload, {
        headers,
        withCredentials: true
      });
    }
    throw error;
  }
};

export const PenggantianService = {
  list(params = {}) {
    const plain = axios.create();
    const headers = { Accept: 'application/json' };
    if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
    return plain.get(buildUrl('/penggantian'), { params, headers, withCredentials: false });
  },

  get(id) {
    const plain = axios.create();
    const headers = { Accept: 'application/json' };
    if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
    return plain.get(buildUrl(`/penggantian/${id}`), { headers, withCredentials: false });
  },

  async approve(id, payload = {}) {
    return makeRequest(buildUrl(`/penggantian/${id}/approve`), 'post', payload);
  },

  async reject(id, payload = {}) {
    return makeRequest(buildUrl(`/penggantian/${id}/reject`), 'post', payload);
  },

  async postpone(id, payload = {}) {
    try {
      return await makeRequest(buildUrl(`/penggantian/${id}/postpone`), 'post', payload);
    } catch (error) {
      if (error.response?.status === 404) {
        return makeRequest(buildUrl(`/penggantian/${id}/update-status`), 'post', {
          ...payload,
          status: 'postponed',
          action: 'postpone'
        });
      }
      throw error;
    }
  },

  async transfer(id, payload = {}) {
    try {
      return await makeRequest(buildUrl(`/penggantian/${id}/transfer`), 'post', payload);
    } catch (error) {
      if (error.response?.status === 404) {
        return makeRequest(buildUrl(`/penggantian/${id}/update-status`), 'post', {
          ...payload,
          status: 'transferred',
          action: 'transfer'
        });
      }
      throw error;
    }
  },

  exportDetailPdf(id) {
    const plain = axios.create();
    const headers = { Accept: 'application/pdf' };
    if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
    return plain.get(buildUrl(`/penggantian/detail/pdf/${id}`), { headers, withCredentials: false, responseType: 'blob' });
  },

  exportDetailExcel(id) {
    const plain = axios.create();
    const headers = { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
    if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;
    return plain.get(buildUrl(`/penggantian/detail/excel/${id}`), { headers, withCredentials: false, responseType: 'blob' });
  },

  // Backwards-compatible aliases
  exportPdf(id) {
    return this.exportDetailPdf(id);
  },
  exportExcel(id) {
    return this.exportDetailExcel(id);
  }
};

/**
 * Helper untuk mendapatkan URL gambar bukti penggantian
 * @param {string} filename - nama file (misalnya: "bukti(1).png")
 * @returns {string|null} - URL penuh untuk image
 */
export const getPenggantianImageUrl = (filename) => {
  if (!filename) return null;

  // Clean filename
  const cleanFilename = String(filename).trim();
  if (!cleanFilename) return null;

  // If already a full URL, return as-is
  if (cleanFilename.startsWith('http://') || cleanFilename.startsWith('https://')) {
    return cleanFilename;
  }

  // If starts with /, remove it since we'll add our base URL
  const normalizedFilename = cleanFilename.startsWith('/') ? cleanFilename.substring(1) : cleanFilename;

  // Build the complete URL
  const baseUrl = ASSETS_URL.endsWith('/') ? ASSETS_URL.slice(0, -1) : ASSETS_URL;

  // Encode the filename to handle special characters
  const encodedFilename = encodeURIComponent(normalizedFilename);

  return `${baseUrl}/v1/penggantian/images/${encodedFilename}`;
};

/**
 * Helper untuk test apakah image URL dapat diakses
 * @param {string} url
 * @returns {Promise<boolean>}
 */
export const testImageUrl = async (url) => {
  if (!url) return false;

  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.warn('Failed to test image URL:', url, error);
    return false;
  }
};

/**
 * Helper untuk mendapatkan URL gambar dengan fallback
 * @param {string} filename
 * @returns {Promise<string|null>}
 */
export const getPenggantianImageUrlWithFallback = async (filename) => {
  if (!filename) return null;

  const primaryUrl = getPenggantianImageUrl(filename);
  if (!primaryUrl) return null;

  // Test primary URL
  if (await testImageUrl(primaryUrl)) {
    return primaryUrl;
  }

  // Try alternative URLs
  const alternatives = [
    `${ASSETS_URL}/penggantian/images/${encodeURIComponent(filename)}`,
    `${ASSETS_URL}/administrator/assets/media/penggantian/${encodeURIComponent(filename)}`,
    `${ASSETS_URL}/assets/media/penggantian/${encodeURIComponent(filename)}`
  ];

  for (const altUrl of alternatives) {
    if (await testImageUrl(altUrl)) {
      return altUrl;
    }
  }

  // If nothing works, return primary URL anyway (let the browser handle the error)
  return primaryUrl;
};