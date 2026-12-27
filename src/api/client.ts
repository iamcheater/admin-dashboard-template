import { clearSession, getToken } from "../auth/session";
import { format, text } from "../i18n";
import { ACTIVE_LANGUAGE } from "../lib/language";
import {
  ABORT_ERROR_NAME,
  DEFAULT_API_BASE_URL,
  HTTP_STATUS,
  LANGUAGE_HEADER,
} from "./constants";

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;

export class ApiError extends Error {
  readonly status: number;
  readonly endsSession: boolean;

  constructor(status: number, message: string, endsSession = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.endsSession = endsSession;
  }
}

export const isAbortCause = (cause: unknown): boolean =>
  typeof cause === "object" &&
  cause !== null &&
  (cause as { name?: unknown }).name === ABORT_ERROR_NAME;

interface SuccessBody<T> {
  success: true;
  data: T;
}

interface ErrorBody {
  message?: string;
  errors?: { field: string; message: string }[];
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  anonymous?: boolean;
  signal?: AbortSignal;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    anonymous = false,
    signal,
  } = options;

  const headers: Record<string, string> = {
    [LANGUAGE_HEADER]: ACTIVE_LANGUAGE,
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (!anonymous) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new ApiError(HTTP_STATUS.NETWORK_FAILURE, text.api.unreachable);
  }

  if (response.status === HTTP_STATUS.UNAUTHORIZED && !anonymous) {
    const message = (await readErrorMessage(response)) || text.api.sessionEnded;

    clearSession();
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, message, true);
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  if (response.status === HTTP_STATUS.NO_CONTENT) return undefined as T;

  const rawBody = await response.text();
  if (!rawBody) return undefined as T;

  return (JSON.parse(rawBody) as SuccessBody<T>).data;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const { message, errors } = (await response.json()) as ErrorBody;

    if (errors?.length) return errors.map((error) => error.message).join(" ");
    return message ?? response.statusText;
  } catch {
    return (
      response.statusText ||
      format(text.api.requestFailedWithStatus, { status: response.status })
    );
  }
}

export type QueryValue = string | number | boolean | string[] | undefined;

export function toQueryString(query: Record<string, QueryValue>): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;

    if (Array.isArray(value)) {
      for (const entry of value) if (entry) params.append(key, entry);
      continue;
    }

    params.set(key, String(value));
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}
