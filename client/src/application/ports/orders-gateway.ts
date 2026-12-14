import type { Order } from '../../domain/order';
import type { CreateOrderInput, UpdateOrderInput } from '../models/order-inputs';

/**
 * Puerto de salida para la gestión de órdenes.
 *
 * La página de órdenes depende únicamente de esta interfaz: no conoce fetch,
 * URLs, DTO ni códigos HTTP. La implementación concreta vive en el adaptador
 * de infraestructura y traduce estos resultados o lanza OrdersGatewayError.
 */
export interface OrdersGateway {
  /** Devuelve las órdenes disponibles; una lista vacía es un resultado válido. */
  listOrders(): Promise<Order[]>;

  /** Obtiene una orden por su identificador o falla con error "not-found". */
  getOrder(orderId: string): Promise<Order>;

  /** Crea una orden y devuelve la representación persistida por la API. */
  createOrder(input: CreateOrderInput): Promise<Order>;

  /** Actualiza los campos presentes y devuelve la orden actualizada. */
  updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order>;

  /** Elimina la orden. La API responde 204, por eso no hay valor de retorno. */
  deleteOrder(orderId: string): Promise<void>;
}

export class InvalidOrderIdError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidOrderIdError';
  }
}

/**
 * Normaliza y valida un identificador antes de invocar el gateway. Evita
 * peticiones con rutas mal formadas como /orders/ cuando el estado de la
 * página todavía no tiene una orden seleccionada.
 */
export function requireOrderId(orderId: string): string {
  const normalized = orderId.trim();

  if (normalized.length === 0) {
    throw new InvalidOrderIdError(
      'Se requiere un identificador de orden no vacío para completar la operación.',
    );
  }

  return normalized;
}