import type { Order } from '../../domain/order';

/**
 * Puerto de salida para persistir órdenes.
 * El núcleo de aplicación desconoce la tecnología que implementa este contrato.
 */
export interface OrderRepository {
  create(order: Order): Promise<Order>;
  get(orderId: string): Promise<Order>;
  list(): Promise<Order[]>;
  update(order: Order): Promise<Order>;
  remove(orderId: string): Promise<void>;
}