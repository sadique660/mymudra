import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

const normalizeApiBaseUrl = (raw: string) => {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return 'https://api.mymudrajharkhand.org/api';
  // Ensure base URL includes /api (our frontend uses endpoints without the /api prefix)
  if (trimmed.endsWith('/api')) return trimmed;
  return `${trimmed}/api`;
};

// Set base URL for the API
const API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL || '');

const ADMIN_AUTH_STORAGE_KEY = 'admin_auth_data';
const STAFF_AUTH_STORAGE_KEY = 'staff_auth_data';
if (typeof window !== 'undefined') {
  // Debug log to verify base URL in browser
  // eslint-disable-next-line no-console
  console.log('[API] Base URL:', API_BASE_URL);
}

class ApiService {
  private static instance: ApiService;
  private api: AxiosInstance;

  // Cached Web Crypto key for mobile encryption (browser only)
  private mobileKeyPromise: Promise<CryptoKey> | null = null;

  private constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  // --- Mobile AES-GCM helpers (mirror backend mobileEncryption.ts) ---

  private getMobileCryptoKey(): Promise<CryptoKey> | null {
    if (typeof window === 'undefined') return null;
    if (!('crypto' in window) || !window.crypto.subtle) return null;

    if (!this.mobileKeyPromise) {
      const hex = process.env.NEXT_PUBLIC_ENCRYPTION_SECRET ||
        '9dd72b2be898956760c38d3b313cb4069594bfdc7fa66cb4dabcd23e83697056';

      const hexToBytes = (value: string): Uint8Array => {
        const clean = value.trim();
        const bytes = new Uint8Array(clean.length / 2);
        for (let i = 0; i < clean.length; i += 2) {
          bytes[i / 2] = parseInt(clean.substr(i, 2), 16);
        }
        return bytes;
      };

      const keyBytes = hexToBytes(hex);
      this.mobileKeyPromise = window.crypto.subtle.importKey(
        'raw',
        keyBytes.buffer as ArrayBuffer,
        { name: 'AES-GCM' },
        false,
        ['encrypt', 'decrypt'],
      );
    }

    return this.mobileKeyPromise;
  }

  private async encryptMobilePayload(payload: any): Promise<{ v: string; iv: string; ciphertext: string }> {
    const keyPromise = this.getMobileCryptoKey();
    if (!keyPromise) {
      // Fallback: send plain payload if Web Crypto is unavailable
      return payload;
    }

    const key = await keyPromise;
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(payload));

    const cipherBuffer = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      data,
    );

    const cipherBytes = new Uint8Array(cipherBuffer);

    const toBase64 = (bytes: Uint8Array) =>
      typeof window === 'undefined'
        ? Buffer.from(bytes).toString('base64')
        : window.btoa(String.fromCharCode(...bytes));

    return {
      v: '1',
      iv: toBase64(iv),
      ciphertext: toBase64(cipherBytes),
    };
  }

  private async decryptMobilePayload<T = any>(envelope: { v?: string; iv?: string; ciphertext?: string } | T): Promise<T> {
    // If it does not look like an encrypted envelope, return as-is
    if (!envelope || typeof envelope !== 'object' || !('ciphertext' in envelope) || !('iv' in envelope)) {
      return envelope as T;
    }

    const keyPromise = this.getMobileCryptoKey();
    if (!keyPromise) {
      // Fallback: return envelope as-is if Web Crypto unavailable
      return envelope as T;
    }

    const key = await keyPromise;
    const { iv, ciphertext } = envelope as { iv: string; ciphertext: string };

    const fromBase64 = (value: string): Uint8Array => {
      if (typeof window === 'undefined') {
        return new Uint8Array(Buffer.from(value, 'base64'));
      }
      const binary = window.atob(value);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    };

    const ivBytes = fromBase64(iv);
    const cipherBytes = fromBase64(ciphertext);

    const plainBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes as unknown as BufferSource },
      key,
      cipherBytes.buffer as ArrayBuffer,
    );

    const decoder = new TextDecoder();
    const json = decoder.decode(new Uint8Array(plainBuffer));
    return JSON.parse(json) as T;
  }

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  private setupInterceptors() {
    // Request interceptor to attach accessToken from localStorage
    this.api.interceptors.request.use(
      async (config) => {
        if (typeof window !== 'undefined') {
          const path = window.location.pathname || '';

          const isStaffPath = (value: string) => {
            const normalized = value || '';
            return /(^|\/)(client-login|assigned-leads|follow-up-leads|create-leads|my-converted-leads|staff-attendance|my-leads)(\/|$)/.test(
              normalized,
            );
          };

          const parseAuth = (raw: string | null) => {
            if (!raw) return null;
            try {
              const parsed = JSON.parse(raw);
              if (parsed?.accessToken && parsed?.expiresAt && parsed.expiresAt > Date.now()) {
                return parsed as { accessToken: string; expiresAt: number };
              }
            } catch (error) {
              console.error('Failed to parse stored auth data:', error);
            }
            return null;
          };

          const adminAuth = parseAuth(localStorage.getItem(ADMIN_AUTH_STORAGE_KEY));
          const staffAuth = parseAuth(localStorage.getItem(STAFF_AUTH_STORAGE_KEY));

          const isStaffContext = isStaffPath(path);

          let authToUse: { accessToken: string; expiresAt: number } | null = null;

          if (isStaffContext) {
            // Prefer staff token on staff pages, but allow admin to access if staff not logged in
            authToUse = staffAuth || adminAuth;
          } else {
            // Admin pages always use admin token
            authToUse = adminAuth;
          }

          if (authToUse?.accessToken) {
            config.headers['Authorization'] = `Bearer ${authToUse.accessToken}`;
          }

          // Apply mobile encryption only for /mobile/* API calls (browser only)
          const url = config.url || '';
          const isMobileApi = url.startsWith('/mobile/');
          if (isMobileApi) {
            config.headers['x-app-enc'] = 'aes-gcm-v1';

            // For non-GET requests with JSON body, encrypt payload
            if (config.method && config.method.toUpperCase() !== 'GET' && config.data && typeof config.data === 'object') {
              try {
                config.data = await this.encryptMobilePayload(config.data);
              } catch (error) {
                // eslint-disable-next-line no-console
                console.error('[API] Failed to encrypt mobile payload, sending plain:', error);
              }
            }
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      async (response) => {
        try {
          const reqUrl = response.config?.url || '';
          const isMobileApi = reqUrl.startsWith('/mobile/');
          const encHeader = (response.headers?.['x-app-enc'] || response.headers?.['X-App-Enc']) as string | undefined;
          const looksEncrypted =
            !!response.data &&
            typeof response.data === 'object' &&
            ('ciphertext' in (response.data as any)) &&
            ('iv' in (response.data as any));
          const shouldAttemptDecrypt = isMobileApi && (encHeader === 'aes-gcm-v1' || looksEncrypted);

          if (typeof window !== 'undefined' && shouldAttemptDecrypt && response.data) {
            const decrypted = await this.decryptMobilePayload(response.data);
            (response as any).data = decrypted;
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error('[API] Failed to decrypt mobile response, returning raw data:', e);
        }

        return response;
      },
      async (error: AxiosError) => {
        // Attempt to decrypt encrypted error payloads for /mobile/* so UI can
        // show backend-provided message/error.
        try {
          const reqUrl = (error.config?.url || '') as string;
          const isMobileApi = reqUrl.startsWith('/mobile/');
          const encHeader = (error.response?.headers?.['x-app-enc'] ||
            (error.response?.headers as any)?.['X-App-Enc']) as string | undefined;
          const data: any = (error.response as any)?.data;
          const looksEncrypted =
            !!data && typeof data === 'object' && 'ciphertext' in data && 'iv' in data;
          const shouldAttemptDecrypt = isMobileApi && (encHeader === 'aes-gcm-v1' || looksEncrypted);

          if (typeof window !== 'undefined' && shouldAttemptDecrypt && error.response && data) {
            const decrypted = await this.decryptMobilePayload(data);
            (error.response as any).data = decrypted;
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error('[API] Failed to decrypt mobile error response, returning raw error:', e);
        }

        // If 401 error, clear auth and (in most cases) redirect to admin login
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            const path = window.location.pathname || '';

            const isStaffPath = (value: string) => {
              const normalized = value || '';
              return /(^|\/)(client-login|assigned-leads|follow-up-leads|create-leads|my-converted-leads|staff-attendance|my-leads)(\/|$)/.test(
                normalized,
              );
            };

            const isStaffContext = isStaffPath(path);

            // Clear only the relevant auth storage based on context
            if (isStaffContext) {
              localStorage.removeItem(STAFF_AUTH_STORAGE_KEY);
            } else {
              localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
            }

            localStorage.removeItem('accessToken');
            delete this.api.defaults.headers.common['Authorization'];

            if (isStaffContext) {
              // For staff pages, always send user to staff login
              if (!path.startsWith('/client-login')) {
                window.location.href = '/client-login';
              }
            } else {
              // For admin pages, send the user to admin login (unless already there)
              if (!path.startsWith('/login')) {
                window.location.href = '/login';
              }
            }
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth methods
  public async login(email: string, password: string) {
    const response = await this.api.post('/auth/login/web', { email, password });
    return response.data;
  }

  public async logout() {
    try {
      await this.api.post('/auth/logout');
    } finally {
      // Clear tokens even if logout fails
      localStorage.removeItem('auth_data');
      localStorage.removeItem('accessToken');
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  // Generic methods
  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.api.get<T>(url, config);
  }

  public async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.api.post<T>(url, data, config);
  }

  public async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.api.put<T>(url, data, config);
  }

  public async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.api.patch<T>(url, data, config);
  }

  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.api.delete<T>(url, config);
  }

  // Expose axios instance for direct access
  public get axios(): AxiosInstance {
    return this.api;
  }

  public get defaults() {
    return this.api.defaults;
  }
}

export const api = ApiService.getInstance();

export const fetchPostponedLeads = async (): Promise<any[]> => {
  try {
    const response = await api.get<any[]>('/leads/filtered/postponed');
    return response.data;
  } catch (error) {
    console.error('Error fetching postponed leads:', error);
    return [];
  }
};
