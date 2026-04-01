/**
 * http-client.ts
 * A thin HTTP client wrapping the global fetch API.
 * Provides base URL handling, query parameter building, and JSON parsing.
 * All upstream API calls go through this client.
 */

type QueryValue = string | number | boolean;
type QueryParams = Record<string, QueryValue | QueryValue[] | null | undefined>;
type OptionalHeaderName =
  | "User-Agent"
  | "Cookie"
  | "Accept-Language"
  | "Referer";

function getOptionalRequestHeaders(): Partial<Record<OptionalHeaderName, string>> {
  const headers: Partial<Record<OptionalHeaderName, string>> = {};

  if (process.env.SELLTHENEWS_USER_AGENT !== undefined) {
    headers["User-Agent"] = process.env.SELLTHENEWS_USER_AGENT;
  }

  if (process.env.SELLTHENEWS_COOKIE !== undefined) {
    headers.Cookie = process.env.SELLTHENEWS_COOKIE;
  }

  if (process.env.SELLTHENEWS_ACCEPT_LANGUAGE !== undefined) {
    headers["Accept-Language"] = process.env.SELLTHENEWS_ACCEPT_LANGUAGE;
  }

  if (process.env.SELLTHENEWS_REFERER !== undefined) {
    headers.Referer = process.env.SELLTHENEWS_REFERER;
  }

  return headers;
}

export class HttpClient {
  constructor(
    private readonly baseUrl: string = "https://sellthenews.org",
    private readonly timeoutMs: number = 10_000,
  ) {}

  /**
   * Send a GET request to `baseUrl + path` with optional query parameters.
   * Returns the parsed JSON body, typed as T.
   *
   * @param path    - URL path, e.g. "/api/live/recent"
   * @param params  - optional query string key-value pairs
   * @returns       parsed JSON response
   */
  async get<T>(path: string, params?: QueryParams): Promise<T> {
    const url = new URL(path, this.baseUrl);

    if (params !== undefined) {
      for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) {
          continue;
        }

        if (Array.isArray(value)) {
          for (const item of value) {
            url.searchParams.append(key, String(item));
          }
          continue;
        }

        url.searchParams.set(key, String(value));
      }
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...getOptionalRequestHeaders(),
        },
        signal: controller.signal,
      });

      const rawBody = await response.text();

      if (!response.ok) {
        const details = rawBody.trim();
        const suffix = details.length > 0 ? ` - ${details.slice(0, 300)}` : "";
        throw new Error(
          `GET ${url.pathname}${url.search} failed with ${response.status} ${response.statusText}${suffix}`,
        );
      }

      try {
        return JSON.parse(rawBody) as T;
      } catch {
        throw new Error(`GET ${url.pathname}${url.search} returned invalid JSON`);
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error(`GET ${url.pathname}${url.search} timed out after ${this.timeoutMs}ms`);
      }

      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}
