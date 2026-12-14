/**
 * Cliente HTTP mínimo basado en fetch para los adaptadores de salida.
 *
 * Es inyectable en tres puntos: URL base, implementación de fetch y cabeceras
 * por defecto. Así el adaptador de órdenes se prueba sin red real y el
 * navegador nunca necesita credenciales: solo la URL pública de la API.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type HttpTransportErrorKind =
  | 'network'
  | 'timeout'
  | 'aborted'
  | 'http'
  | 'invalid-response';

export interface HttpRequestOptions {
  readonly headers?: Readonly<Record<string, string>>;
  readonly query?: Readonly<Record<string, string | number | boolean | null | undefined>>;
  readonly signal?: AbortSignal;
}

export interface HttpClientConfig {
  readonly baseUrl: string;
  readonly fetchImplementation?: typeof fetch;
  readonly defaultHeaders?: Readonly<Record<string, string>>;
  readonly timeoutMs?: number;
}

export interface HttpTransportErrorParams {
  kind: HttpTransportErrorKind;
  method: HttpMethod;
  url: string;
  message: string;
  status?: number | null;
  apiCode?: string | null;
  responseBody?: unknown;
  cause?: unknown;
}

interface ApiErrorPayload {
  code: string;
  message: string;
}

/** Error de transporte con toda la información necesaria para mapearlo. */
export class HttpTransportError extends Error {
  readonly kind: HttpTransportErrorKind;
  readonly method: HttpMethod;
  readonly url: string;
  readonly status: number | null;
  readonly apiCode: string | null;
  readonly responseBody: unknown;
  readonly cause: unknown;

  constructor(params: HttpTransportErrorParams) {
    super(params.message);
    this.name = 'HttpTransportError';
    this.kind = params.kind;
    this.method = params.method;
    this.url = params.url;
    this.status = params.status ?? null;
    this.apiCode = params.apiCode ?? null;
    this.responseBody = params.responseBody;
    this.cause = params.cause;
  }

  get isNetworkFailure(): boolean {
    return this.kind === 'network' || this.kind === 'timeout';
  }
}

/** Alias semántico del error de transporte para los adaptadores que lo capturan. */
export type HttpClientError = HttpTransportError;

export interface HttpClient {
  request<TResponse>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  post<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  put<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  patch<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse>;
  delete(path: string, options?: HttpRequestOptions): Promise<void>;
}

interface AbortContext {
  readonly signal: AbortSignal;
  readonly cancel: () => void;
  readonly didTimeout: () => boolean;
}

const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_API_BASE_URL = 'http://localhost:3000';

export class FetchHttpClient implements HttpClient {
  private readonly baseUrl: string;
  private readonly fetchImplementation: typeof fetch;
  private readonly defaultHeaders: Readonly<Record<string, string>>;
  private readonly timeoutMs: number;

  constructor(config: HttpClientConfig) {
    const baseUrl = config.baseUrl.trim();

    if (baseUrl.length === 0) {
      throw new Error('La URL base del cliente HTTP no puede estar vacía.');
    }

    const fetchCandidate =
      config.fetchImplementation ??
      (typeof globalThis.fetch === 'function'
        ? globalThis.fetch.bind(globalThis)
        : undefined);

    if (fetchCandidate === undefined) {
      throw new Error(
        'No hay una implementación de fetch disponible. Inyecta fetchImplementation en el cliente HTTP.',
      );
    }

    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.fetchImplementation = fetchCandidate;
    this.defaultHeaders = {
      Accept: 'application/json',
      ...config.defaultHeaders,
    };
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  async request<TResponse>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    const url = this.buildUrl(path, options.query);
    const headers: Record<string, string> = {
      ...this.defaultHeaders,
      ...options.headers,
    };
    const init: RequestInit = { method, headers };

    if (body !== undefined && method !== 'GET' && method !== 'DELETE') {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
      init.body = JSON.stringify(body);
    }

    const abortContext = this.createAbortContext(options.signal);
    init.signal = abortContext.signal;

    let response: Response;

    try {
      response = await this.fetchImplementation(url, init);
    } catch (error) {
      throw this.toTransportError(error, method, url, abortContext.didTimeout());
    } finally {
      abortContext.cancel();
    }

    return this.parseResponse<TResponse>(response, method, url);
  }

  post<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('POST', path, body, options);
  }

  put<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PUT', path, body, options);
  }

  patch<TResponse>(
    path: string,
    body: unknown,
    options?: HttpRequestOptions,
  ): Promise<TResponse> {
    return this.request<TResponse>('PATCH', path, body, options);
  }

  async delete(path: string, options?: HttpRequestOptions): Promise<void> {
    await this.request<void>('DELETE', path, undefined, options);
  }

  private buildUrl(
    path: string,
    query?: HttpRequestOptions['query'],
  ): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${normalizedPath}`);

    if (query !== undefined) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    return url.toString();
  }

  private createAbortContext(externalSignal?: AbortSignal): AbortContext {
    const controller = new AbortController();
    let timedOut = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (this.timeoutMs > 0) {
      timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, this.timeoutMs);
    }

    const onExternalAbort = () => controller.abort();

    if (externalSignal !== undefined) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    return {
      signal: controller.signal,
      cancel: () => {
        if (timeoutId !== undefined) {
          clearTimeout(timeoutId);
        }
        externalSignal?.removeEventListener('abort', onExternalAbort);
      },
      didTimeout: () => timedOut,
    };
  }

  private toTransportError(
    error: unknown,
    method: HttpMethod,
    url: string,
    didTimeout: boolean,
  ): HttpTransportError {
    if (error instanceof HttpTransportError) {
      return error;
    }

    if (didTimeout) {
      return new HttpTransportError({
        kind: 'timeout',
        method,
        url,
        message: `La solicitud ${method} ${url} superó el tiempo de espera de ${this.timeoutMs} ms.`,
        cause: error,
      });
    }

    if (error instanceof Error && error.name === 'AbortError') {
      return new HttpTransportError({
        kind: 'aborted',
        method,
        url,
        message: `La solicitud ${method} ${url} fue cancelada antes de completarse.`,
        cause: error,
      });
    }

    const detail = error instanceof Error ? error.message : 'fallo de red desconocido';

    return new HttpTransportError({
      kind: 'network',
      method,
      url,
      message: `No fue posible ejecutar ${method} ${url}: ${detail}.`,
      cause: error,
    });
  }

  private async parseResponse<TResponse>(
    response: Response,
    method: HttpMethod,
    url: string,
  ): Promise<TResponse> {
    if (response.status === 204) {
      return undefined as TResponse;
    }

    let rawBody: string;

    try {
      rawBody = await response.text();
    } catch (error) {
      throw new HttpTransportError({
        kind: 'network',
        method,
        url,
        status: response.status,
        message: `La respuesta de ${method} ${url} se interrumpió mientras se leía.`,
        cause: error,
      });
    }

    const parsedBody = this.parseBody(rawBody, response, method, url);

    if (!response.ok) {
      const apiError = this.extractApiError(parsedBody);

      throw new HttpTransportError({
        kind: 'http',
        method,
        url,
        status: response.status,
        apiCode: apiError?.code ?? null,
        responseBody: parsedBody,
        message:
          apiError?.message ??
          `La API respondió ${response.status} ${response.statusText} para ${method} ${url}.`,
      });
    }

    return parsedBody as TResponse;
  }

  private parseBody(
    rawBody: string,
    response: Response,
    method: HttpMethod,
    url: string,
  ): unknown {
    if (rawBody.trim() === '') {
      return undefined;
    }

    try {
      return JSON.parse(rawBody) as unknown;
    } catch (error) {
      if (response.ok) {
        throw new HttpTransportError({
          kind: 'invalid-response',
          method,
          url,
          status: response.status,
          responseBody: rawBody,
          message: `La API devolvió un cuerpo JSON inválido para ${method} ${url}.`,
          cause: error,
        });
      }

      return rawBody;
    }
  }

  private extractApiError(body: unknown): ApiErrorPayload | null {
    if (typeof body !== 'object' || body === null) {
      return null;
    }

    const candidate = body as Record<string, unknown>;

    if (typeof candidate.message !== 'string') {
      return null;
    }

    return {
      code: typeof candidate.code === 'string' ? candidate.code : 'UNKNOWN_API_ERROR',
      message: candidate.message,
    };
  }
}

/** Lee únicamente la URL pública configurada para el bundle del navegador. */
export function resolveApiBaseUrl(fallback: string = DEFAULT_API_BASE_URL): string {
  const configured = import.meta.env?.VITE_API_BASE_URL as string | undefined;

  if (typeof configured === 'string' && configured.trim() !== '') {
    return configured.trim();
  }

  return fallback;
}

/** Fábrica usada por el composition root del cliente React. */
export function createHttpClient(
  overrides: Partial<HttpClientConfig> = {},
): HttpClient {
  const baseUrl =
    typeof overrides.baseUrl === 'string' && overrides.baseUrl.trim() !== ''
      ? overrides.baseUrl
      : resolveApiBaseUrl();

  return new FetchHttpClient({ ...overrides, baseUrl });
}