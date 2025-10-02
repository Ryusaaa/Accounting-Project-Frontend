import apiClient from '@/axios';
import axios from 'axios';

const PREFIX =
  import.meta.env.VITE_API_SYSTEM_BASE_URL
  || import.meta.env.VITE_API_BASE_URL
  || 'http://localhost:8001/admin/public/api/v1';

const SYSTEM_API_KEY = import.meta.env.VITE_API_SYSTEM_API_KEY || 'api_finance_key';
const ASSETS_URL = import.meta.env.VITE_API_SYSTEM_ASSETS_URL || 'http://localhost:8001';

const buildUrl = (path) => `${PREFIX}${path.startsWith('/') ? '' : '/'}${path}`;

const getCsrfToken = () => {
  let token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  if (!token) token = document.querySelector('input[name="_token"]')?.value;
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
  const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };

  const token = getCsrfToken();
  if (token) headers['X-CSRF-TOKEN'] = token;
  if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

  const userId = localStorage.getItem('user_id') || payload.user_id || 28;
  if (userId) payload.user_id = userId;

  try {
    return await apiClient[method](url, payload, { headers, withCredentials: true });
  } catch (error) {
    if (error.response?.status === 419) {
      const plainAxios = axios.create();
      return await plainAxios[method](url, payload, { headers, withCredentials: true });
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

  exportDetailPdf(id) {
    const plain = axios.create();
    const headers = { Accept: 'application/pdf' };
    if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

    return plain.get(buildUrl(`/penggantian/detail/pdf/${id}`), {
      headers,
      withCredentials: false,
      responseType: 'blob'
    });
  },

  exportDetailExcel(id) {
    const plain = axios.create();
    const headers = { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
    if (SYSTEM_API_KEY) headers['X-API-KEY'] = SYSTEM_API_KEY;

    console.log("DEBUG exportDetailExcel URL:", buildUrl(`/penggantian/detail/excel/${id}`));
    console.log("DEBUG exportDetailExcel Headers:", headers);

    return plain.get(buildUrl(`/penggantian/detail/excel/${id}`), {
      headers,
      withCredentials: false,
      responseType: 'blob'
    });
  },

  exportPdf(id) { return this.exportDetailPdf(id); },
  exportExcel(id) { return this.exportDetailExcel(id); }
};

export const getPenggantianImageUrl = (filename) => {
  if (!filename) return null;
  const cleanFilename = String(filename).trim();
  if (!cleanFilename) return null;
  if (cleanFilename.startsWith('http://') || cleanFilename.startsWith('https://')) return cleanFilename;
  const normalizedFilename = cleanFilename.startsWith('/') ? cleanFilename.substring(1) : cleanFilename;
  const baseUrl = ASSETS_URL.endsWith('/') ? ASSETS_URL.slice(0, -1) : ASSETS_URL;
  const encodedFilename = encodeURIComponent(normalizedFilename);
  return `${baseUrl}/v1/penggantian/images/${encodedFilename}`;
};
