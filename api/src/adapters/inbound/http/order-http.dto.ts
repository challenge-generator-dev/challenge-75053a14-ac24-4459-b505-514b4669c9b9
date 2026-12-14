import { Order } from '../../../domain/order';
import type { OrderSnapshot } from '../../../domain/order';

/**
 * Cuerpo aceptado por POST /orders. El contrato HTTP es deliberadamente
 * pequeno: la identidad, las marcas de tiempo y el estado inicial los asigna
 * el caso de uso, no el cliente.
 */
export interface CreateOrderRequest {
  name: string;
  description: string;
  price: number;
  quantity: number;
}

/**
 * Cuerpo aceptado por PUT /orders/{orderId}. Todos los campos son opcionales
 * para permitir actualizaciones parciales sin exponer atributos internos.
 */
export interface UpdateOrderRequest {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
}

/** Contrato de salida de una orden individual. */
export interface OrderResponse {
  orderId: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

/** Contrato de salida para GET /orders, incluida la coleccion vacia. */
export interface OrderListResponse {
  orders: OrderResponse[];
  count: number;
}

/** Contrato uniforme de error; nunca incluye mensajes internos de AWS. */
export interface ErrorResponse {
  code: string;
  message: string;
}

/** Respuesta de DELETE /orders/{orderId}: 204 sin cuerpo. */
export type NoContentResponse = undefined;

export type CreateOrderRequestDto = CreateOrderRequest;
export type UpdateOrderRequestDto = UpdateOrderRequest;
export type OrderResponseDto = OrderResponse;
export type OrderListResponseDto = OrderListResponse;
export type ErrorResponseDto = ErrorResponse;
export type NoContentResponseDto = NoContentResponse;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function toSnapshot(source: Order | OrderSnapshot): OrderSnapshot {
  return source instanceof Order ? source.toPrimitives() : source;
}

/**
 * Mapea el agregado o su fotografia al contrato publico. Al centralizar la
 * conversion se evita que los handlers expongan accidentalmente atributos
 * internos como el estado o las lineas.
 */
export function toOrderResponse(source: Order | OrderSnapshot): OrderResponse {
  const snapshot = toSnapshot(source);

  return {
    orderId: snapshot.orderId,
    name: snapshot.name,
    description: snapshot.description,
    price: snapshot.price,
    quantity: snapshot.quantity,
    createdAt: snapshot.createdAt,
    updatedAt: snapshot.updatedAt,
  };
}

export function toOrderListResponse(
  sources: readonly (Order | OrderSnapshot)[],
  count?: number,
): OrderListResponse {
  const orders = sources.map((source) => toOrderResponse(source));

  return {
    orders,
    count: count ?? orders.length,
  };
}

export function toErrorResponse(code: string, message: string): ErrorResponse {
  return { code, message };
}

export function toNoContentResponse(): NoContentResponse {
  return undefined;
}

/**
 * Validacion estructural de entrada. La validacion semantica pertenece al
 * dominio y al caso de uso; aqui solo se protege la frontera de transporte.
 */
export function isCreateOrderRequest(value: unknown): value is CreateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.name === 'string' &&
    typeof value.description === 'string' &&
    isFiniteNumber(value.price) &&
    isFiniteNumber(value.quantity)
  );
}

export function isUpdateOrderRequest(value: unknown): value is UpdateOrderRequest {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.name === undefined || typeof value.name === 'string') &&
    (value.description === undefined || typeof value.description === 'string') &&
    (value.price === undefined || isFiniteNumber(value.price)) &&
    (value.quantity === undefined || isFiniteNumber(value.quantity))
  );
}