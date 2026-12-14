import { Order, OrderValidationError, isOrderStatus } from '../domain/order';
import type { OrderLine, OrderProps } from '../domain/order';
import {
  ValidationError,
  OrderNotFoundError,
} from './errors/application-errors';
import type {
  CreateOrderInput,
  DeleteOrderInput,
  GetOrderInput,
  ListOrdersInput,
  UpdateOrderInput,
} from './models/order-inputs';
import type { IdGenerator } from './ports/id-generator';
import type { OrderRepository } from './ports/order-repository';
import type { OrdersUseCase } from './ports/orders-use-case';

/**
 * Caso de uso de ordenes: valida las entradas, coordina el generador de ids
 * y delega toda la persistencia en el puerto OrderRepository.
 */
export class OrdersService implements OrdersUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly idGenerator: IdGenerator,
  ) {}

  async create(input: CreateOrderInput): Promise<Order> {
    this.assertCreateInput(input);

    const orderId = this.idGenerator.generate();
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new ValidationError('The generated orderId is not valid.');
    }

    const timestamp = new Date().toISOString();
    const order = this.buildOrder({
      orderId: orderId.trim(),
      name: input.name.trim(),
      description: input.description.trim(),
      price: input.price,
      quantity: input.quantity,
      lines: this.copyInputLines(input.lines),
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    return this.orderRepository.create(order);
  }

  async get(input: GetOrderInput): Promise<Order> {
    const orderId = this.requireOrderId(input.orderId);
    const order = await this.orderRepository.get(orderId);

    if (!order) {
      throw new OrderNotFoundError(orderId);
    }

    return order;
  }

  async list(input: ListOrdersInput): Promise<Order[]> {
    this.assertListInput(input);
    const orders = await this.orderRepository.list();
    return Array.isArray(orders) ? orders : [];
  }

  async update(input: UpdateOrderInput): Promise<Order> {
    const orderId = this.requireOrderId(input.orderId);
    this.assertUpdateInput(input);

    const current = await this.orderRepository.get(orderId);
    if (!current) {
      throw new OrderNotFoundError(orderId);
    }

    const snapshot = current.toPrimitives();
    const updatedOrder = this.buildOrder({
      orderId: snapshot.orderId,
      name: input.name === undefined ? snapshot.name : input.name.trim(),
      description:
        input.description === undefined
          ? snapshot.description
          : input.description.trim(),
      price: input.price === undefined ? snapshot.price : input.price,
      quantity:
        input.quantity === undefined ? snapshot.quantity : input.quantity,
      status: input.status === undefined ? snapshot.status : input.status,
      lines: input.lines === undefined ? snapshot.lines : input.lines,
      createdAt: snapshot.createdAt,
      updatedAt: new Date().toISOString(),
    });

    return this.orderRepository.update(updatedOrder);
  }

  async remove(input: DeleteOrderInput): Promise<void> {
    const orderId = this.requireOrderId(input.orderId);
    const order = await this.orderRepository.get(orderId);

    if (!order) {
      throw new OrderNotFoundError(orderId);
    }

    await this.orderRepository.remove(orderId);
  }

  private buildOrder(props: OrderProps): Order {
    try {
      const order = Order.create(props);
      order.assertValid();
      return order;
    } catch (error) {
      if (error instanceof OrderValidationError) {
        throw new ValidationError(error.message);
      }
      throw error;
    }
  }

  private assertCreateInput(input: CreateOrderInput): void {
    if (!input || typeof input !== 'object') {
      throw new ValidationError('The order payload is required.');
    }

    this.requireText(input.name, 'name');
    this.requireText(input.description, 'description');
    this.requirePrice(input.price);
    this.requireQuantity(input.quantity);
    this.assertInputLines(input.lines);
  }

  private assertUpdateInput(input: UpdateOrderInput): void {
    if (!input || typeof input !== 'object') {
      throw new ValidationError('The order update payload is required.');
    }

    if (input.name !== undefined) {
      this.requireText(input.name, 'name');
    }
    if (input.description !== undefined) {
      this.requireText(input.description, 'description');
    }
    if (input.price !== undefined) {
      this.requirePrice(input.price);
    }
    if (input.quantity !== undefined) {
      this.requireQuantity(input.quantity);
    }
    if (input.status !== undefined && !isOrderStatus(input.status)) {
      throw new ValidationError('The order status is not supported.');
    }
    if (input.lines !== undefined) {
      this.assertInputLines(input.lines);
    }
  }

  private assertListInput(input: ListOrdersInput): void {
    if (!input || typeof input !== 'object') {
      return;
    }

    if (
      input.limit !== undefined &&
      (!Number.isInteger(input.limit) || input.limit <= 0)
    ) {
      throw new ValidationError('The list limit must be a positive integer.');
    }

    if (input.cursor !== undefined && input.cursor.trim().length === 0) {
      throw new ValidationError('The list cursor cannot be empty.');
    }
  }

  private requireOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new ValidationError('orderId is required.');
    }
    return orderId.trim();
  }

  private requireText(value: string, field: string): void {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new ValidationError(`${field} must be a non-empty string.`);
    }
  }

  private requirePrice(price: number): void {
    if (!Number.isFinite(price) || price <= 0) {
      throw new ValidationError('price must be a finite number greater than zero.');
    }
  }

  private requireQuantity(quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ValidationError('quantity must be a positive integer.');
    }
  }

  private assertInputLines(lines: unknown): void {
    if (lines === undefined) {
      return;
    }
    if (!Array.isArray(lines)) {
      throw new ValidationError('lines must be an array.');
    }

    for (const line of lines) {
      if (
        !line ||
        typeof line.lineId !== 'string' ||
        line.lineId.trim().length === 0 ||
        typeof line.description !== 'string' ||
        line.description.trim().length === 0 ||
        !Number.isInteger(line.quantity) ||
        line.quantity <= 0 ||
        !Number.isFinite(line.unitPrice) ||
        line.unitPrice < 0
      ) {
        throw new ValidationError('Every order line must contain valid values.');
      }
    }
  }

  private copyInputLines(
    lines: CreateOrderInput['lines'],
  ): OrderLine[] | undefined {
    return lines?.map((line) => ({
      lineId: line.lineId,
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    }));
  }
}

export default OrdersService;