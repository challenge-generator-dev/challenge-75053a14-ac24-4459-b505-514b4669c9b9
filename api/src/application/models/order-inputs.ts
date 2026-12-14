import { OrderLine, OrderStatus } from '../../domain/order';

export const DEFAULT_LIST_ORDERS_LIMIT = 50;
export const MAX_LIST_ORDERS_LIMIT = 100;

export interface OrderLineInput {
  readonly lineId: string;
  readonly description: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

/** Entrada del caso de uso de creacion; orderId lo genera el nucleo. */
export interface CreateOrderInput {
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly lines?: OrderLineInput[];
}

export interface GetOrderInput {
  readonly orderId: string;
}

/**
 * cursor es opaco para el adaptador HTTP: transporta el LastEvaluatedKey
 * codificado y el nucleo no necesita conocer su representacion en DynamoDB.
 */
export interface ListOrdersInput {
  readonly limit?: number;
  readonly cursor?: string;
}

export interface UpdateOrderInput {
  readonly orderId: string;
  readonly name?: string;
  readonly description?: string;
  readonly price?: number;
  readonly quantity?: number;
  readonly status?: OrderStatus;
  readonly lines?: OrderLine[];
}

export interface DeleteOrderInput {
  readonly orderId: string;
}

export interface NormalizedListOrdersInput {
  readonly limit: number;
  readonly cursor?: string;
}

/**
 * Normaliza la paginacion para que todos los casos de uso apliquen los mismos
 * limites, sin confiar en valores arbitrarios provenientes de query strings.
 */
export function normalizeListOrdersInput(
  input: ListOrdersInput = {},
): NormalizedListOrdersInput {
  const requested = input.limit ?? DEFAULT_LIST_ORDERS_LIMIT;
  const safeLimit = Number.isInteger(requested) && requested > 0
    ? Math.min(requested, MAX_LIST_ORDERS_LIMIT)
    : DEFAULT_LIST_ORDERS_LIMIT;

  return {
    limit: safeLimit,
    cursor: input.cursor?.trim() ? input.cursor.trim() : undefined,
  };
}