export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Valor y tipo comparten nombre para permitir OrderStatus.PENDING sin perder literales. */
export const OrderStatus = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
} as const;

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export interface OrderLine {
  readonly lineId: string;
  readonly description: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

export interface OrderProps {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly status?: OrderStatus;
  readonly lines?: OrderLine[];
  readonly createdAt?: string;
  readonly updatedAt?: string;
}

export interface OrderSnapshot {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly status: OrderStatus;
  readonly lines: OrderLine[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export class OrderValidationError extends Error {
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.name = 'OrderValidationError';
    this.field = field;
  }
}

/**
 * Entidad del nucleo: no conoce Express, AWS ni el formato de persistencia.
 * Sus reglas de negocio viven aqui; la persistencia la decide el adaptador de salida.
 */
export class Order {
  readonly orderId: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly quantity: number;
  readonly status: OrderStatus;
  readonly lines: OrderLine[];
  readonly createdAt: string;
  readonly updatedAt: string;

  constructor(props: OrderProps) {
    const createdAt = props.createdAt ?? new Date().toISOString();
    this.orderId = props.orderId;
    this.name = props.name;
    this.description = props.description;
    this.price = props.price;
    this.quantity = props.quantity;
    this.status = props.status ?? OrderStatus.PENDING;
    this.lines = props.lines ? props.lines.map((line) => ({ ...line })) : [];
    this.createdAt = createdAt;
    this.updatedAt = props.updatedAt ?? createdAt;
  }

  static create(props: OrderProps): Order {
    const order = new Order(props);
    order.assertValid();
    return order;
  }

  assertValid(): void {
    if (!this.orderId.trim()) {
      throw new OrderValidationError('orderId', 'orderId is required');
    }
    if (!this.name.trim()) {
      throw new OrderValidationError('name', 'name is required');
    }
    if (!Number.isFinite(this.price) || this.price < 0) {
      throw new OrderValidationError('price', 'price must be zero or greater');
    }
    if (!Number.isInteger(this.quantity) || this.quantity < 0) {
      throw new OrderValidationError(
        'quantity',
        'quantity must be a non-negative integer',
      );
    }
    if (!isOrderStatus(this.status)) {
      throw new OrderValidationError('status', 'status is not valid');
    }
    for (const line of this.lines) {
      if (!Number.isInteger(line.quantity) || line.quantity < 0) {
        throw new OrderValidationError(
          'lines',
          'line quantity must be a non-negative integer',
        );
      }
      if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) {
        throw new OrderValidationError(
          'lines',
          'line unitPrice must be zero or greater',
        );
      }
    }
  }

  get total(): number {
    if (this.lines.length === 0) {
      return this.price * this.quantity;
    }
    return this.lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
  }

  toPrimitives(): OrderSnapshot {
    return {
      orderId: this.orderId,
      name: this.name,
      description: this.description,
      price: this.price,
      quantity: this.quantity,
      status: this.status,
      lines: this.lines.map((line) => ({ ...line })),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}