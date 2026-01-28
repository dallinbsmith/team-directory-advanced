import "server-only";
import { auth0 } from "./auth-wrapper";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8080";

export const getAccessToken = async (): Promise<string> => {
  const result = await auth0.getAccessToken();
  if (!result?.token) {
    throw new Error("Unauthorized - please log in again");
  }
  return result.token;
};

export const extractErrorDetails = async (
  res: Response,
  fallback: string,
): Promise<{ message: string; code?: string }> => {
  try {
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      const message =
        json.error || json.message || json.detail || text || fallback;
      return { message, code: json.code };
    } catch {}
    return { message: text || fallback };
  } catch {
    return { message: fallback };
  }
};

export const extractErrorMessage = async (
  res: Response,
  fallback: string,
): Promise<string> => {
  const { message } = await extractErrorDetails(res, fallback);
  return message;
};

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

type ServerFetchOptions = {
  method?: HttpMethod;
  body?: unknown;
  cache?: RequestCache;
};

export const serverFetch = async <T>(
  path: string,
  options: ServerFetchOptions = {},
): Promise<T> => {
  const { method = "GET", body, cache = "no-store" } = options;
  const token = await getAccessToken();

  const fetchOptions: RequestInit = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache,
  };

  if (body !== undefined) {
    fetchOptions.body = JSON.stringify(body);
  }

  const url = path.startsWith("/api/")
    ? `${BACKEND_URL}${path}`
    : `${BACKEND_URL}/api${path}`;

  const res = await fetch(url, fetchOptions);

  if (!res.ok) {
    throw new Error(await res.text().catch(() => `Failed to fetch ${path}`));
  }

  return res.json();
};

export const authenticatedFetch = async (
  path: string,
  options: { method: HttpMethod; body?: unknown },
): Promise<Response> => {
  const token = await getAccessToken();

  const fetchOptions: RequestInit = {
    method: options.method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  if (options.body !== undefined) {
    fetchOptions.body = JSON.stringify(options.body);
  }

  return fetch(`${BACKEND_URL}${path}`, fetchOptions);
};

export const authPost = (path: string, body?: unknown) =>
  authenticatedFetch(path, { method: "POST", body });

export const authPut = (path: string, body?: unknown) =>
  authenticatedFetch(path, { method: "PUT", body });

export const authDelete = (path: string) =>
  authenticatedFetch(path, { method: "DELETE" });
