export interface ApiClientOptions {
  baseUrl: string;
  getToken?: () => string | null;
  onUnauthorized?: () => void;
}

export interface RequestOptions {
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export class ApiClient {
  constructor(private options: ApiClientOptions) {}

  private async request<T>(method: string, path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...opts?.headers,
    };

    const token = this.options.getToken?.();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${this.options.baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: opts?.signal,
    });

    if (res.status === 401) {
      this.options.onUnauthorized?.();
      throw new ApiError(401, 'Unauthorized', 'Session expired');
    }

    if (!res.ok) {
      const error = await res.json().catch(() => ({ message: res.statusText })) as Record<string, string>;
      throw new ApiError(res.status, error['error'] || 'Error', error['message'] || res.statusText);
    }

    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
  }

  get<T>(path: string, opts?: RequestOptions) { return this.request<T>('GET', path, undefined, opts); }
  post<T>(path: string, body?: unknown, opts?: RequestOptions) { return this.request<T>('POST', path, body, opts); }
  patch<T>(path: string, body?: unknown, opts?: RequestOptions) { return this.request<T>('PATCH', path, body, opts); }
  put<T>(path: string, body?: unknown, opts?: RequestOptions) { return this.request<T>('PUT', path, body, opts); }
  delete<T>(path: string, opts?: RequestOptions) { return this.request<T>('DELETE', path, undefined, opts); }
}

export class ApiError extends Error {
  constructor(public statusCode: number, public error: string, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export function createApiClient(options: ApiClientOptions): ApiClient {
  return new ApiClient(options);
}
