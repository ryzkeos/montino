import type { FieldErrors } from "../types";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "/api";
const TIMEOUT_MS = 15000;

export const api_url = (path: string): string => `${API_BASE}${path}`;

export class ApiError extends Error {
  status: number;
  code: string;
  fields: FieldErrors;

  constructor(message: string, status = 0, code = "error", fields: FieldErrors = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

export const api_request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  options.signal?.addEventListener("abort", () => controller.abort());
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? "GET",
      credentials: "include",
      headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (!response.ok) {
      const error = (payload as { error?: { message?: string; code?: string; fields?: FieldErrors } } | null)?.error;
      throw new ApiError(
        error?.message ?? "The server could not finish this request. Try again.",
        response.status,
        error?.code ?? "server_error",
        error?.fields ?? {}
      );
    }
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (options.signal?.aborted) throw new DOMException("Request cancelled", "AbortError");
    if (controller.signal.aborted) throw new ApiError("The server took too long to answer. Try again.", 0, "timeout");
    throw new ApiError("The server cannot be reached. Check your connection and try again.", 0, "network");
  } finally {
    window.clearTimeout(timer);
  }
};
