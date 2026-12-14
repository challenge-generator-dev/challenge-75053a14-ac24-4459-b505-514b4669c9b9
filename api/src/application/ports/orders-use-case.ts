import type { Order } from '../../domain/order';
import type {
  CreateOrderInput,
  DeleteOrderInput,
  GetOrderInput,
  ListOrdersInput,
  UpdateOrderInput,
} from '../models/order-inputs';

/**
 * Puerto de entrada que expone los casos de uso de órdenes.
 * Los adaptadores de entrada dependen de este contrato, no de la implementación.
 */
export interface OrdersUseCase {
  create(input: CreateOrderInput): Promise<Order>;
  get(input: GetOrderInput): Promise<Order>;
  list(input: ListOrdersInput): Promise<Order[]>;
  update(input: UpdateOrderInput): Promise<Order>;
  remove(input: DeleteOrderInput): Promise<void>;
}