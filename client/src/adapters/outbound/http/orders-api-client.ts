import type { Order } from '../../../domain/order';
import { OrdersGatewayError } from '../../../application/errors/orders-gateway-error';
import type { CreateOrderInput, UpdateOrderInput } from '../../../application/models/order-inputs';
import { requireOrderId } from '../../../application/ports/orders-gateway';
import type { OrdersGateway } from '../../../application/ports/orders-gateway';
import type { HttpClient, HttpClientError } from '../../../infrastructure/http/http-client';
import type { OrderDto, OrderListDto } from './order-dto';

interface OrderPayload {
  orderId: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

interface OrderListPayload {
  orders: OrderPayload[];
  count: number;
}

interface ApiErrorPayload {
  code: string | null;
  message: string;
}

interface HttpErrorSnapshot {
  status: number | null;
  apiCode: string | null;
  responseBody: unknown;
  message: string;
}

interface UpdateOrderPayload {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOrderPayload(value: unknown): value is OrderPayload {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.orderId === 'string' &&
    value.orderId.trim().length > 0 &&
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

function isOrderListPayload(value: unknown): value is OrderListPayload {
  if (!isRecord(value) || !Array.isArray(value.orders)) {
    return false;
  }

  return (
    typeof value.count === 'number' &&
    Number.isFinite(value.count) &&
    value.count >= 0
  );
}

function isOrderDto(value: unknown): value is OrderDto {
  return isOrderPayload(value);
}

function isOrderListDto(value: unknown): value is OrderListDto {
  return isOrderListPayload(value);
}

function isHttpClientFailure(value: unknown): value is HttpClientError {
  return isRecord(value) && 'status' in value && 'responseBody' in value;
}

function readHttpErrorSnapshot(error: HttpClientError): HttpErrorSnapshot {
  const candidate = error as unknown as Record<string, unknown>;

  return {
    status: typeof candidate.status === 'number' ? candidate.status : null,
    apiCode: typeof candidate.apiCode === 'string' ? candidate.apiCode : null,
    responseBody: candidate.responseBody,
    message:
      typeof candidate.message === 'string' && candidate.message.trim().length > 0
        ? candidate.message
        : 'Error de comunicación con el servicio de órdenes.',
  };
}

function readApiError(body: unknown): ApiErrorPayload | null {
  if (!isRecord(body)) {
    return null;
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (message.length === 0) {
    return null;
  }

  return {
    code: typeof body.code === 'string' ? body.code : null,
    message,
  };
}

function invalidResponseError(detail: string, cause?: unknown): OrdersGatewayError {
  return new OrdersGatewayError({
    kind: 'invalid-response',
    message: `El servicio de órdenes devolvió una respuesta inválida: ${detail}`,
    code: 'INVALID_RESPONSE',
    status: null,
    cause,
  });
}

function toOrder(payload: OrderPayload): Order {
  return {
    orderId: payload.orderId,
    name: payload.name,
    description: payload.description,
    price: payload.price,
    quantity: payload.quantity,
    createdAt: payload.createdAt,
    updatedAt: payload.updatedAt,
  };
}

function parseOrderResponse(payload: unknown): Order {
  if (!isOrderDto(payload) || !isOrderPayload(payload)) {
    throw invalidResponseError('se esperaba una orden completa.');
  }

  return toOrder(payload);
}

function parseOrderListResponse(payload: unknown): Order[] {
  if (!isOrderListDto(payload) || !isOrderListPayload(payload)) {
    throw invalidResponseError('se esperaba un listado con orders y count.');
  }

  return payload.orders.map((order) => {
    if (!isOrderPayload(order)) {
      throw invalidResponseError('el listado contiene una orden incompleta.');
    }

    return toOrder(order);
  });
}

function buildUpdatePayload(input: UpdateOrderInput): UpdateOrderPayload {
  const payload: UpdateOrderPayload = {};

  if (input.name !== undefined) {
    payload.name = input.name;
  }
  if (input.description !== undefined) {
    payload.description = input.description;
  }
  if (input.price !== undefined) {
    payload.price = input.price;
  }
  if (input.quantity !== undefined) {
    payload.quantity = input.quantity;
  }

  return payload;
}

/**
 * Adaptador HTTP del puerto OrdersGateway.
 *
 * Mantiene el contrato de la API fuera del dominio de la interfaz: valida los
 * DTO recibidos, traduce los errores funcionales y nunca expone excepciones
 * crudas de fetch, AbortController o del cliente HTTP.
 */
export class OrdersApiClient implements OrdersGateway {
  private readonly baseUrl: string;
  private readonly http: HttpClient;

  constructor(baseUrl: string, http: HttpClient) {
    this.baseUrl = baseUrl;
    this.http = http;
  }

  async listOrders(): Promise<Order[]> {
    return this.list();
  }

  async getOrder(orderId: string): Promise<Order> {
    return this.get(orderId);
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    return this.create(input);
  }

  async updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order> {
    return this.update(orderId, input);
  }

  async deleteOrder(orderId: string): Promise<void> {
    return this.remove(orderId);
  }

  async list(): Promise<Order[]> {
    try {
      const payload: unknown = await this.http.get(this.endpoint('/orders'));
      return parseOrderListResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, null, 'No fue posible consultar las órdenes.');
    }
  }

  async get(orderId: string): Promise<Order> {
    const id = requireOrderId(orderId);

    try {
      const payload: unknown = await this.http.get(this.orderEndpoint(id));
      return parseOrderResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, id, 'No fue posible consultar la orden solicitada.');
    }
  }

  async create(input: CreateOrderInput): Promise<Order> {
    const body = {
      name: input.name,
      description: input.description,
      price: input.price,
      quantity: input.quantity,
    };

    try {
      const payload: unknown = await this.http.post(this.endpoint('/orders'), body);
      return parseOrderResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, null, 'No fue posible crear la orden.');
    }
  }

  async update(orderId: string, input: UpdateOrderInput): Promise<Order> {
    const id = requireOrderId(orderId);
    const body = buildUpdatePayload(input);

    try {
      const payload: unknown = await this.http.put(this.orderEndpoint(id), body);
      return parseOrderResponse(payload);
    } catch (error) {
      throw this.normalizeError(error, id, 'No fue posible actualizar la orden.');
    }
  }

  async remove(orderId: string): Promise<void> {
    const id = requireOrderId(orderId);

    try {
      await this.http.delete(this.orderEndpoint(id));
    } catch (error) {
      throw this.normalizeError(error, id, 'No fue posible eliminar la orden.');
    }
  }

  private endpoint(path: string): string {
    const normalizedBase = this.baseUrl.trim().replace(/\/+$/, '');
    return normalizedBase.length === 0 ? path : `${normalizedBase}${path}`;
  }

  private orderEndpoint(orderId: string): string {
    return this.endpoint(`/orders/${encodeURIComponent(orderId)}`);
  }

  private normalizeError(
    error: unknown,
    orderId: string | null,
    fallbackMessage: string,
  ): OrdersGatewayError {
    if (error instanceof OrdersGatewayError) {
      return error;
    }

    if (isHttpClientFailure(error)) {
      const snapshot = readHttpErrorSnapshot(error);
      const apiError = readApiError(snapshot.responseBody);

      if (snapshot.status === 400) {
        return new OrdersGatewayError({
          kind: 'validation',
          message: apiError?.message ?? 'La orden no cumple las reglas de validación.',
          code: apiError?.code ?? snapshot.apiCode,
          status: snapshot.status,
          orderId,
          cause: error,
        });
      }

      if (snapshot.status === 404) {
        return OrdersGatewayError.notFound(
          orderId ?? '',
          apiError?.message ?? 'La orden solicitada no existe.',
        );
      }

      if (snapshot.status === null) {
        return OrdersGatewayError.network(
          'No fue posible conectar con el servicio de órdenes. Verifica tu conexión e inténtalo de nuevo.',
          error,
        );
      }

      return OrdersGatewayError.server(
        apiError?.message ?? `El servicio de órdenes no pudo completar la operación (HTTP ${snapshot.status}).`,
        snapshot.status,
        error,
      );
    }

    if (error instanceof TypeError) {
      return OrdersGatewayError.network(
        'No fue posible conectar con el servicio de órdenes. Verifica tu conexión e inténtalo de nuevo.',
        error,
      );
    }

    return OrdersGatewayError.fromUnknown(error, fallbackMessage);
  }
}