/**
 * Representación mínima de una petición HTTP independiente del framework.
 */
export interface HttpRequest {
  readonly body: unknown;
  readonly params: Readonly<Record<string, string>>;
  readonly query: Readonly<Record<string, unknown>>;
}

/**
 * Representación mínima de la respuesta HTTP usada por los handlers.
 */
export interface HttpResponse {
  status(statusCode: number): HttpResponse;
  json(payload: unknown): HttpResponse;
  send(payload?: unknown): HttpResponse;
}

export type HttpHandler = (
  request: HttpRequest,
  response: HttpResponse,
) => void | Promise<void>;

/**
 * Puerto de enrutamiento que permite registrar las operaciones del API
 * sin acoplar los handlers a Express u otro framework.
 */
export interface HttpRouter {
  get(path: string, handler: HttpHandler): void;
  post(path: string, handler: HttpHandler): void;
  put(path: string, handler: HttpHandler): void;
  delete(path: string, handler: HttpHandler): void;
}