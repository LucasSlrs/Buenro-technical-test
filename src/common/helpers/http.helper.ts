export interface HttpOptions {
  method?: 'GET';
  headers?: Record<string, string>;
  body?: unknown;
  timeout?: number;
}

export class HttpHelper {
  /**
   * Effectue une requête HTTP générique
   */
  static async fetch<T>(url: string, options: HttpOptions = {}): Promise<T> {
    const { method = 'GET', headers = {}, body, timeout = 10000 } = options;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(
          `HTTP Error: ${response.status} ${response.statusText}`,
        );
      }

      const data = (await response.json()) as T;
      return data;
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error(`Request timeout after ${timeout}ms`);
        }
        throw error;
      }
      throw new Error('Unknown error occurred');
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * GET request
   */
  static async get<T>(
    url: string,
    options?: Omit<HttpOptions, 'method' | 'body'>,
  ): Promise<T> {
    return this.fetch<T>(url, { ...options, method: 'GET' });
  }
}
