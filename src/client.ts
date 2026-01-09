import { AuthService, AuthConfig } from './auth.js';

const BASE_URL = 'https://api.appstoreconnect.apple.com/v1';

export interface ApiResponse<T = unknown> {
  data: T;
  links?: {
    self: string;
    next?: string;
  };
  meta?: {
    paging?: {
      total: number;
      limit: number;
    };
  };
}

export interface ApiError {
  id: string;
  status: string;
  code: string;
  title: string;
  detail: string;
}

export class AppStoreConnectClient {
  private auth: AuthService;

  constructor(config: AuthConfig) {
    this.auth = new AuthService(config);
  }

  async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<ApiResponse<T>> {
    const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;

    const response = await fetch(url, {
      method,
      headers: this.auth.getHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = (errorData as { errors?: ApiError[] }).errors?.[0];
      throw new Error(
        `ASC API Error: ${response.status} - ${error?.code || 'UNKNOWN'}: ${error?.detail || response.statusText}`
      );
    }

    return response.json() as Promise<ApiResponse<T>>;
  }

  async get<T>(path: string, params?: Record<string, string | number>): Promise<ApiResponse<T>> {
    let url = path;
    if (params) {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        searchParams.set(key, String(value));
      }
      url = `${path}?${searchParams.toString()}`;
    }
    return this.request<T>('GET', url);
  }

  async post<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
    return this.request<T>('POST', path, body);
  }

  async patch<T>(path: string, body: unknown): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', path, body);
  }

  async delete(path: string): Promise<void> {
    await this.request('DELETE', path);
  }

  // Pagination helper
  async getAll<T>(path: string, params?: Record<string, string | number>): Promise<T[]> {
    const results: T[] = [];
    let response = await this.get<T[]>(path, { ...params, limit: 200 });
    results.push(...(Array.isArray(response.data) ? response.data : [response.data]));

    while (response.links?.next) {
      response = await this.get<T[]>(response.links.next);
      results.push(...(Array.isArray(response.data) ? response.data : [response.data]));
    }

    return results;
  }
}
