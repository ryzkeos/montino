import { API_BASE, REQUEST_TIMEOUT_MS } from '../config/app_config';

export class ApiError extends Error {
  status: number;
  code: string;
  fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

let unauthorized_handler: (() => void) | null = null;

export function set_unauthorized_handler(handler: (() => void) | null): void {
  unauthorized_handler = handler;
}

export function api_url(path: string): string {
  return `${API_BASE}${path}`;
}

type Params = Record<string, string | number | boolean | null | undefined>;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  params?: Params;
  signal?: AbortSignal;
  skip_unauthorized?: boolean;
}

function build_url(path: string, params?: Params): string {
  const query = new URLSearchParams();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
    }
  }
  const text = query.toString();
  return `${API_BASE}${path}${text ? `?${text}` : ''}`;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  options.signal?.addEventListener('abort', () => controller.abort());
  try {
    const response = await fetch(build_url(path, options.params), {
      method: options.method ?? 'GET',
      credentials: 'include',
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (!response.ok) {
      const error = (payload as { error?: { code?: string; message?: string; fields?: Record<string, string> } } | null)?.error;
      if (response.status === 401 && !options.skip_unauthorized) unauthorized_handler?.();
      throw new ApiError(response.status, error?.code ?? 'error', error?.message ?? 'The Request Failed. Try Again', error?.fields ?? {});
    }
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (options.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if (controller.signal.aborted) throw new ApiError(0, 'timeout', 'The Server Took Too Long To Respond. Check Your Connection And Retry');
    throw new ApiError(0, 'network', 'Cannot Reach The Server. Check Your Connection And Retry');
  } finally {
    window.clearTimeout(timer);
  }
}

export function is_abort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
