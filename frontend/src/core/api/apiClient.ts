import type { ApiErrorEnvelope, ApiResponse } from "../models/api";
import { tokenService } from "../auth/tokenService";

const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://localhost:8080/api";
let unauthorizedHandler: (() => void) | null = null;

export class ApiError extends Error {
  readonly status: number;
  readonly errorCode?: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    errorCode?: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.fieldErrors = fieldErrors;
  }
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = tokenService.get();
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError("Cannot reach the TaskFlow server", 0, "NETWORK_ERROR");
  }

  if (response.status === 204) return undefined as T;
  const payload = (await response.json().catch(() => null)) as
    ApiResponse<T> | ApiErrorEnvelope | null;

  if (!response.ok || !payload?.success) {
    const errorPayload = payload as ApiErrorEnvelope | null;
    if (response.status === 401 && token) unauthorizedHandler?.();
    throw new ApiError(
      errorPayload?.message ?? "Something went wrong",
      response.status,
      errorPayload?.errorCode,
      errorPayload?.errors,
    );
  }
  return (payload as ApiResponse<T>).data;
}

export const jsonBody = (value: unknown): Pick<RequestInit, "body"> => ({
  body: JSON.stringify(value),
});
