/**
 * Klien HTTP tipis untuk API JSON JogjaLoka ({ success, data, error }).
 */
import { CONFIG } from '../config.js';

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'ERROR', fields = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export async function apiRequest(path, options = {}) {
  const url = `${CONFIG.apiBase}/${String(path).replace(/^\//, '')}`;
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  let body = options.body;
  if (body !== undefined && body !== null && !isFormData && typeof body === 'object') {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, {
      method: options.method || 'GET',
      credentials: 'same-origin',
      headers,
      body,
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server API. Pastikan Apache di XAMPP aktif.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(`Respons server tidak valid (HTTP ${response.status}).`, {
      status: response.status,
      code: 'INVALID_JSON',
    });
  }

  if (!response.ok || !payload || payload.success === false) {
    const err = payload?.error || {};
    throw new ApiError(err.message || `Permintaan gagal (HTTP ${response.status}).`, {
      status: response.status,
      code: err.code || 'API_ERROR',
      fields: err.fields || null,
    });
  }

  return payload.data;
}
